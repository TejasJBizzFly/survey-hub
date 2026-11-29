import 'dotenv/config';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { GoogleGenAI } from '@google/genai';

const require = createRequire(import.meta.url);
const sdkPackagePath = resolve(dirname(require.resolve('@google/genai')), '../../package.json');
const sdkVersion = JSON.parse(readFileSync(sdkPackagePath, 'utf8')).version;
const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';

if (!apiKey) {
  console.error('GEMINI_API_KEY is missing from backend/.env.');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });
const startedAt = Date.now();
console.log(`Testing Gemini connectivity with @google/genai ${sdkVersion}, Node ${process.version}, model ${model}...`);

try {
  const response = await ai.models.generateContent({
    model,
    contents: 'Reply with exactly: Gemini connection ok.',
    config: {
      maxOutputTokens: 64,
      thinkingConfig: { thinkingLevel: 'low' },
      httpOptions: { timeout: 30000, retryOptions: { attempts: 1 } },
    },
  });

  console.log(JSON.stringify({
    ok: true,
    model,
    elapsedMs: Date.now() - startedAt,
    response: response.text?.trim() || '<empty response>',
  }, null, 2));
} catch (error) {
  const rawMessage = String(error?.message || error);
  let providerError = {};
  try {
    const jsonStart = rawMessage.indexOf('{');
    providerError = JSON.parse(jsonStart >= 0 ? rawMessage.slice(jsonStart) : rawMessage).error || {};
  } catch {
    providerError = {};
  }
  const safeMessage = String(providerError.message || rawMessage).replaceAll(apiKey, '[redacted]');
  console.error(JSON.stringify({
    ok: false,
    model,
    elapsedMs: Date.now() - startedAt,
    status: error?.status || error?.httpStatusCode || providerError.code || null,
    code: providerError.status || error?.code || error?.statusText || null,
    message: safeMessage,
  }, null, 2));
  process.exitCode = 1;
}
