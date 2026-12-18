export interface JsonBodyResult {
  ok: boolean;
  data?: unknown;
  error?: string;
  status?: number;
}

export type BoundedBodyResult =
  | { ok: true; bytes: Uint8Array<ArrayBuffer> }
  | { ok: false; status: 400 | 413; error: string };

const tooLarge = () => ({ ok: false as const, status: 413 as const, error: 'Request payload exceeds maximum allowed size.' });

/** Bound bytes while streaming, rather than after buffering the entire request. */
export async function readBodyWithLimit(req: Request, maxBytes: number): Promise<BoundedBodyResult> {
  const declared = req.headers.get('content-length');
  if (declared !== null) {
    if (!/^\d+$/.test(declared)) return { ok: false, status: 400, error: 'Invalid Content-Length.' };
    if (Number(declared) > maxBytes) return tooLarge();
  }
  if (!req.body) return { ok: true, bytes: new Uint8Array(0) };
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => {});
        return tooLarge();
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { ok: true, bytes };
  } catch {
    return { ok: false, status: 400, error: 'Unable to read request body.' };
  } finally {
    reader.releaseLock();
  }
}

export async function readJsonBodyWithLimit(req: Request, maxBytes = 32 * 1024): Promise<JsonBodyResult> {
  const result = await readBodyWithLimit(req, maxBytes);
  if (!result.ok) return result;
  try {
    const rawText = new TextDecoder('utf-8', { fatal: true }).decode(result.bytes);
    if (!rawText.trim()) return { ok: false, status: 400, error: 'Request body cannot be empty.' };
    return { ok: true, data: JSON.parse(rawText) as unknown };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON request format.' };
  }
}
