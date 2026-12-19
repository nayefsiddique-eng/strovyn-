import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const REPO_ROOT = path.resolve(import.meta.dirname, '..');

function loadTsModule(relPath, extraMocks = {}) {
  const fullPath = path.join(REPO_ROOT, relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: fullPath,
  }).outputText;

  const mod = { exports: {} };
  const customRequire = (spec) => {
    if (spec === 'server-only') return {};
    if (spec in extraMocks) return extraMocks[spec];
    if (spec.startsWith('@/')) {
      const target = path.join(REPO_ROOT, 'src', spec.slice(2));
      if (fs.existsSync(target + '.ts')) {
        return loadTsModule(path.relative(REPO_ROOT, target + '.ts'), extraMocks);
      }
      if (fs.existsSync(target + '.tsx')) {
        return loadTsModule(path.relative(REPO_ROOT, target + '.tsx'), extraMocks);
      }
    }
    if (spec.startsWith('./') || spec.startsWith('../')) {
      const baseDir = path.dirname(fullPath);
      const resolved = path.resolve(baseDir, spec);
      if (fs.existsSync(resolved + '.ts')) {
        return loadTsModule(path.relative(REPO_ROOT, resolved + '.ts'), extraMocks);
      }
    }
    return require(spec);
  };

  vm.runInNewContext(transpiled, {
    module: mod,
    exports: mod.exports,
    require: customRequire,
    process,
    console,
    Buffer,
    URL,
    Date,
    Math,
    Promise,
    setTimeout,
    clearTimeout,
  });
  return mod.exports;
}

function makeMockSupabase({ targetRow, activeAdmins = [{ id: 'admin-1' }, { id: 'target-1' }] }) {
  const audits = [];
  const state = { ...targetRow };
  return {
    audits,
    state,
    from(table) {
      if (table === 'staff_audit_log') {
        return {
          insert(payload) {
            audits.push(payload);
            return Promise.resolve({ error: null });
          },
        };
      }
      if (table === 'staff_users') {
        return {
          select() {
            const filters = {};
            const chain = {
              eq(col, val) {
                filters[col] = val;
                return chain;
              },
              maybeSingle() {
                if (filters.id === state.id) {
                  return Promise.resolve({ data: { ...state }, error: null });
                }
                return Promise.resolve({ data: null, error: null });
              },
              then(resolve) {
                if (filters.role === 'admin' && filters.is_active === true) {
                  return Promise.resolve({ data: activeAdmins, error: null }).then(resolve);
                }
                return Promise.resolve({ data: [{ ...state }], error: null }).then(resolve);
              },
            };
            return chain;
          },
          update(patch) {
            return {
              eq() {
                return {
                  select() {
                    return {
                      single() {
                        Object.assign(state, patch, { updated_at: '2026-12-19T16:30:00.000Z' });
                        return Promise.resolve({ data: { ...state }, error: null });
                      },
                    };
                  },
                };
              },
            };
          },
        };
      }
      throw new Error(`Unexpected table: ${table}`);
    },
  };
}

async function run() {
  process.env.RESEND_FROM_EMAIL = 'STROVYN <noreply@strovyn.com>';
  process.env.NEXT_PUBLIC_SITE_URL = 'https://strovyn.com';

  const templates = loadTsModule('src/lib/resend/templates.ts');
  const resendClientMod = loadTsModule('src/lib/resend/client.ts');
  const staffService = loadTsModule('src/lib/cms/staffManagementService.ts', {
    '@/lib/resend/templates': templates,
    '@/lib/resend/client': resendClientMod,
    '@/lib/supabase/serviceRole': {
      createServiceRoleClient: () => {
        throw new Error('Must use clientOverride');
      },
      isCmsSupabaseConfigured: () => true,
    },
  });

  // 1. Template XSS escaping & content checks
  const pwTpl = templates.buildStaffPasswordChangedEmail({
    recipientName: '<script>alert(1)</script> Alex',
  });
  assert.ok(!pwTpl.html.includes('<script>alert(1)</script>'));
  assert.ok(pwTpl.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!pwTpl.html.includes('colour-studio'));
  assert.ok(pwTpl.text && pwTpl.text.includes('password was recently changed'));

  const roleTpl = templates.buildStaffRoleChangedEmail({
    recipientName: 'Alex',
    newRole: 'editor',
  });
  assert.ok(roleTpl.html.includes('editor'));
  assert.ok(roleTpl.text && roleTpl.text.includes('editor'));

  const deactTpl = templates.buildStaffAccountDeactivatedEmail({
    recipientName: 'Alex',
  });
  assert.ok(deactTpl.html.includes('deactivated'));
  assert.ok(deactTpl.text && deactTpl.text.includes('deactivated'));

  // 2. Role change triggers branded email with retry on transient 429 & idempotencyKey
  const actor = {
    id: 'admin-1',
    auth_user_id: 'auth-admin-1',
    email: 'strovyn@gmail.com',
    full_name: 'Owner',
    role: 'admin',
    is_active: true,
    created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z',
  };

  let sendCalls = [];
  let attemptCount = 0;
  const retryMockResend = {
    emails: {
      async send(payload, options) {
        attemptCount += 1;
        sendCalls.push({ payload, options });
        if (attemptCount === 1) {
          return { data: null, error: { message: 'rate limit exceeded', statusCode: 429 } };
        }
        return { data: { id: 'msg_role_retry_ok' }, error: null };
      },
    },
  };

  const db1 = makeMockSupabase({
    targetRow: {
      id: 'target-1',
      auth_user_id: 'auth-target-1',
      email: 'staff@strovyn-test.invalid',
      full_name: 'Alex Painter',
      role: 'publisher',
      is_active: true,
      created_at: '2026-12-01T00:00:00Z',
      updated_at: '2026-12-01T00:00:00Z',
    },
  });

  await staffService.updateStaffMember(
    actor,
    'target-1',
    { role: 'editor' },
    db1,
    { resendClient: retryMockResend, retryDelayMs: 1 }
  );
  assert.equal(attemptCount, 2, 'Should retry transient 429 Resend error');
  assert.equal(sendCalls[0].payload.to[0], 'staff@strovyn-test.invalid');
  assert.ok(sendCalls[0].options.idempotencyKey.startsWith('staff-role-target-1-publisher-editor-'));
  assert.equal(db1.audits[0].action, 'role_changed');

  // 3. Deactivation sends deactivated email; reactivation does NOT send deactivated email
  sendCalls = [];
  const okResend = {
    emails: {
      async send(payload, options) {
        sendCalls.push({ payload, options });
        return { data: { id: 'msg_ok' }, error: null };
      },
    },
  };
  await staffService.updateStaffMember(
    actor,
    'target-1',
    { isActive: false },
    db1,
    { resendClient: okResend, retryDelayMs: 1 }
  );
  assert.equal(sendCalls.length, 1);
  assert.ok(sendCalls[0].payload.subject.includes('deactivated'));
  assert.ok(sendCalls[0].options.idempotencyKey.startsWith('staff-deactivated-target-1-'));

  sendCalls = [];
  await staffService.updateStaffMember(
    actor,
    'target-1',
    { isActive: true },
    db1,
    { resendClient: okResend, retryDelayMs: 1 }
  );
  assert.equal(sendCalls.length, 0, 'Reactivation must not send deactivation email');

  // 4. Non-blocking behavior when Resend throws/fails permanently
  const failingResend = {
    emails: {
      async send() {
        return { data: null, error: { message: 'Invalid API key', statusCode: 401 } };
      },
    },
  };
  await staffService.updateStaffMember(
    actor,
    'target-1',
    { role: 'publisher' },
    db1,
    { resendClient: failingResend, retryDelayMs: 1 }
  );
  assert.equal(db1.state.role, 'publisher', 'DB update must succeed even if Resend fails');

  // 5. Password changed trigger & deduplication key
  sendCalls = [];
  await staffService.recordPasswordUpdatedAudit(
    { ...actor, email: 'staff@strovyn-test.invalid', full_name: 'Alex Painter' },
    db1,
    { resendClient: okResend, retryDelayMs: 1 }
  );
  assert.equal(sendCalls.length, 1);
  assert.ok(sendCalls[0].payload.subject.includes('password was updated'));
  assert.ok(sendCalls[0].options.idempotencyKey.startsWith('staff-pw-updated-admin-1-'));
  assert.equal(db1.audits[db1.audits.length - 1].action, 'password_updated');

  // 6. Security check on route handlers
  const pwRoute = fs.readFileSync(
    path.join(REPO_ROOT, 'src/app/api/admin/staff/password/route.ts'),
    'utf8'
  );
  const staffIdRoute = fs.readFileSync(
    path.join(REPO_ROOT, 'src/app/api/admin/staff/[id]/route.ts'),
    'utf8'
  );
  assert.ok(pwRoute.includes('assertSameOriginCsrf(req)'));
  assert.ok(pwRoute.includes('resolveAuthenticatedStaff()'));
  assert.ok(staffIdRoute.includes('assertSameOriginCsrf(req)'));
  assert.ok(staffIdRoute.includes("requireStaffSession({ action: 'staff:manage' })"));

  console.log('ALL_STAFF_LIFECYCLE_EMAIL_TESTS_PASSED');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
