import { createGoogle } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';
import { wrapLanguageModel } from 'ai';

/** Change these to swap models. The rest of the chat code doesn't need to know. */
const PRIMARY_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_GROQ_MODEL = 'openai/gpt-oss-20b';

/**
 * Gemini first, Groq if Gemini rejects the request (rate limit, outage, timeout).
 * This only covers failures before a reply starts streaming. A provider that
 * dies mid-reply surfaces as an error, and the user can retry.
 */
export function getChatModel() {
  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if (!geminiKey && !groqKey) {
    throw new Error('Neither GEMINI_API_KEY nor GROQ_API_KEY is set.');
  }

  const groqModel = groqKey ? createGroq({ apiKey: groqKey })(FALLBACK_GROQ_MODEL) : null;
  if (!geminiKey) return groqModel!;

  const geminiModel = createGoogle({ apiKey: geminiKey })(PRIMARY_GEMINI_MODEL);
  if (!groqModel) return geminiModel;

  return wrapLanguageModel({
    model: geminiModel,
    middleware: {
      wrapStream: async ({ doStream, params }) => {
        try {
          return await doStream();
        } catch (error) {
          console.warn('[chat] Gemini failed, falling back to Groq:', errorSummary(error));
          return groqModel.doStream(params);
        }
      },
    },
  });
}

function errorSummary(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}
