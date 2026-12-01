import { NextResponse } from 'next/server';
import { IS_DESIGN_PREVIEW } from '@/lib/preview';
import { aiAssistantSchema } from '@/lib/security/schemas';
import { readJsonBodyWithLimit } from '@/lib/security/requestLimits';
import {
  checkStroPublicAbuseLimits,
  generateStroConversationalReply,
  type StroHistoryTurn,
} from '@/lib/ai/stroChatService';
import { normalizeStroAssistantText } from '@/lib/ai/stroResponseNormalizer';

import { classifyStroIntent } from '@/lib/ai/stroIntentClassifier';

function buildErrorResponse(errorMessage: string, status: number) {
  return NextResponse.json(
    {
      success: false,
      error: errorMessage,
      reply: {
        role: 'assistant' as const,
        content: errorMessage,
      },
    },
    { status }
  );
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      return buildErrorResponse('Unsupported content type. Expected application/json.', 415);
    }

    // 1. Enforce Raw Request Size Limit (32 KB) & Parse JSON
    const bodyResult = await readJsonBodyWithLimit(req, 32 * 1024);
    if (!bodyResult.ok) {
      return buildErrorResponse(bodyResult.error || 'Invalid request format.', bodyResult.status || 400);
    }

    const parseResult = aiAssistantSchema.safeParse(bodyResult.data);
    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || 'Invalid query format.';
      return buildErrorResponse(firstError, 400);
    }

    const { message, history = [], sessionId, website } = parseResult.data;

    // 2. Bot/Honeypot & Spam Guard
    if (website && website.trim().length > 0) {
      return buildErrorResponse('Invalid submission.', 400);
    }
    if (/(.)\1{24,}/.test(message)) {
      return buildErrorResponse('Please enter a valid question for STRO.', 400);
    }

    // 3. Cross-Instance Rate Limiting & Daily Usage Protection (skipped in design-preview mode)
    if (!IS_DESIGN_PREVIEW) {
      const clientIp =
        req.headers.get('x-nf-client-connection-ip')?.trim() ||
        req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        'local-client';

      const abuseCheck = await checkStroPublicAbuseLimits({ clientIp, sessionId });
      if (!abuseCheck.allowed) {
        return buildErrorResponse(
          abuseCheck.reason ||
            'Too many requests in a short period. Please wait a moment before sending another message.',
          429
        );
      }
    }

    // 4. Sanitize & normalize client history (strips serialized JSON objects if any existed)
    const cleanHistory: StroHistoryTurn[] = history
      .filter((m): m is { role: 'user' | 'assistant'; content: string } =>
        m.role === 'user' || m.role === 'assistant'
      )
      .slice(-10)
      .map((m) => {
        if (m.role === 'assistant') {
          const normalized = normalizeStroAssistantText(m.content);
          return {
            role: 'assistant' as const,
            content: (normalized.ok ? normalized.content : '').slice(0, 900),
          };
        }
        return {
          role: 'user' as const,
          content: m.content.slice(0, 600),
        };
      })
      .filter((m) => m.content.trim().length > 0);

    // 5. Classify intent for contextual fallback & suggested action chips
    const classified = classifyStroIntent(message, cleanHistory);

    // In design-preview mode: skip Gemini, return the local classifier response directly
    if (IS_DESIGN_PREVIEW) {
      return NextResponse.json({
        success: true,
        preview: true,
        reply: { role: 'assistant' as const, content: classified.message },
        message: classified.message,
        intent: classified.intent,
        actions: classified.actions,
      });
    }

    const result = await generateStroConversationalReply({
      message,
      history: cleanHistory,
      fallbackMessage: classified.message,
      fallbackActions: classified.actions,
    });

    if (!result.success) {
      const status =
        result.errorCode === 'CONCURRENCY_LIMIT'
          ? 429
          : result.errorCode === 'PROVIDER_TIMEOUT'
            ? 504
            : 502;
      return buildErrorResponse(result.message, status);
    }

    // Consistent customer-facing contract:
    // - `reply: { role: 'assistant', content }` provides structured role+content envelope
    // - `message: string` maintains compatibility with existing string consumers
    // - Internal provider/model identifiers are omitted from public HTTP output
    return NextResponse.json({
      success: true,
      reply: {
        role: 'assistant' as const,
        content: result.message,
      },
      message: result.message,
      intent: classified.intent,
      actions: result.actions,
    });
  } catch (err: unknown) {
    console.error('AI assistant route internal error:', err instanceof Error ? err.message : 'Unknown error');
    return buildErrorResponse(
      'STRO could not process your question right now. Please try again in a moment or contact our Adelaide team on WhatsApp (+61 406 646 061).',
      500
    );
  }
}
