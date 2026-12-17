const NON_CHAT_MODEL_RE = /(prompt-guard|safeguard|whisper|orpheus)/i;

export function resolveGroqModelId(rawValue, fallbackId = 'openai/gpt-oss-120b') {
  const cleanFallback = String(fallbackId || 'openai/gpt-oss-120b')
    .trim()
    .replace(/^groq\//i, '');
  const trimmed = String(rawValue || '').trim();
  if (!trimmed) return cleanFallback;

  const bare = trimmed.replace(/^groq\//i, '').trim();
  if (!bare || NON_CHAT_MODEL_RE.test(bare)) {
    return cleanFallback;
  }
  return bare;
}

export const GROQ_CHAT_MODEL_ID = resolveGroqModelId(
  process.env.GROQ_REASONING_MODEL,
  'openai/gpt-oss-120b',
);

export const GROQ_FAST_MODEL_ID = resolveGroqModelId(
  process.env.GROQ_FAST_MODEL,
  'openai/gpt-oss-20b',
);

export const FAST_MODEL = `groq/${GROQ_FAST_MODEL_ID}`;
export const REASONING_MODEL = `groq/${GROQ_CHAT_MODEL_ID}`;
