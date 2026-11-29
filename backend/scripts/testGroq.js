import 'dotenv/config';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const apiKey = process.env.GROQ_API_KEY;
const model = process.env.GROQ_MODEL || 'openai/gpt-oss-20b';

if (!apiKey) {
  console.error('GROQ_API_KEY is missing from backend/.env.');
  process.exit(1);
}

const startedAt = Date.now();
console.log(`Testing Groq connectivity with Node ${process.version}, model ${model}...`);

try {
  const response = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: 'Reply with exactly: Groq connection ok.' }],
      max_completion_tokens: 64,
    }),
    signal: AbortSignal.timeout(30000),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw Object.assign(new Error(payload?.error?.message || `HTTP ${response.status}`), {
      status: response.status,
      code: payload?.error?.code || null,
      type: payload?.error?.type || null,
    });
  }

  console.log(JSON.stringify({
    ok: true,
    model,
    elapsedMs: Date.now() - startedAt,
    response: payload?.choices?.[0]?.message?.content?.trim() || '<empty response>',
  }, null, 2));
} catch (error) {
  const safeMessage = String(error?.message || error).replaceAll(apiKey, '[redacted]');
  console.error(JSON.stringify({
    ok: false,
    model,
    elapsedMs: Date.now() - startedAt,
    status: error?.status || null,
    code: error?.code || null,
    type: error?.type || null,
    message: safeMessage,
  }, null, 2));
  process.exitCode = 1;
}
