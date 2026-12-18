// Hostinger scheduler entrypoint. Run with Node 22 and a private env file.
// No secret values or response bodies are written to logs.
const routes = {
  'publish-scheduled': 'STROVYN_CRON_PUBLISH_ENABLED',
  'cleanup-uploads': 'STROVYN_CRON_CLEANUP_ENABLED',
  'process-email-outbox': 'STROVYN_CRON_EMAIL_OUTBOX_ENABLED',
};
const job = process.argv[2];
if (!Object.hasOwn(routes, job)) {
  console.error('Unknown scheduled job.');
  process.exit(2);
}
if (process.env.PRODUCTION_DEPLOYMENT !== 'true' || process.env.STROVYN_CRON_ENABLED !== 'true' || process.env[routes[job]] === 'false') {
  console.log('Scheduled job disabled.');
  process.exit(0);
}
const secret = process.env.CRON_SECRET?.trim();
if (!secret || secret.length < 24 || process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') !== 'https://strovyn.com') {
  console.error('Scheduled job configuration is invalid.');
  process.exit(2);
}
try {
  const result = await fetch('https://strovyn.com/api/cron/' + job, {
    method: 'POST', redirect: 'error',
    headers: { Authorization: 'Bearer ' + secret, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(20000),
  });
  const body = await result.json().catch(() => null);
  if (!result.ok || body?.ok === false || body?.success !== true) {
    console.error('Scheduled job unsuccessful: HTTP ' + result.status);
    process.exitCode = 1;
  } else {
    console.log('Scheduled job completed: ' + job);
  }
} catch {
  console.error('Scheduled job request failed.');
  process.exitCode = 1;
}
