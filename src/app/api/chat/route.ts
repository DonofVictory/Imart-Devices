import { createUIMessageStreamResponse, isStepCount, streamText, toUIMessageStream } from 'ai';
import { z } from 'zod';
import { getChatModel } from '@/lib/chat/models';
import { isRateLimited } from '@/lib/chat/rateLimit';
import { buildSystemPrompt } from '@/lib/chat/systemPrompt';
import { createChatTools } from '@/lib/chat/tools';
import { swapLeadSchema } from '@/utils/validationSchemas';

const MAX_BODY_BYTES = 200_000;
const MAX_MESSAGE_CHARS = 1_000;
const MAX_HISTORY_MESSAGES = 12;
const MAX_REPLY_TOKENS = 800;

const FRIENDLY_ERROR = 'The assistant is busy right now. Please try again in a moment.';

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.string(),
        parts: z.array(z.looseObject({ type: z.string() })).max(50),
      })
    )
    .min(1)
    .max(200),
  context: z
    .object({
      pathname: z.string().max(200).optional(),
      recentlyViewedIds: z.array(z.string().max(120)).max(8).optional(),
      // The visitor's saved swap email. Used by the swap tool only; it is
      // never put in the prompt, so the AI provider doesn't receive it.
      lead: z.unknown().optional(),
    })
    .optional(),
});

type IncomingMessage = z.infer<typeof requestSchema>['messages'][number];

function textOf(message: IncomingMessage): string {
  return message.parts
    .flatMap((part) => (part.type === 'text' && typeof part.text === 'string' ? [part.text] : []))
    .join('');
}

/**
 * Keeps only the recent user and assistant text. Client-sent tool results and
 * other roles are dropped, so a tampered request can't forge store data or
 * system instructions, and the model has to look up prices again.
 */
function toModelMessages(messages: IncomingMessage[]) {
  const conversation = messages
    .filter((message) => message.role === 'user' || message.role === 'assistant')
    .map((message) => ({
      role: message.role as 'user' | 'assistant',
      content: textOf(message).trim(),
    }))
    .filter((message) => message.content.length > 0)
    .slice(-MAX_HISTORY_MESSAGES);

  const firstUserIndex = conversation.findIndex((message) => message.role === 'user');
  return firstUserIndex === -1 ? [] : conversation.slice(firstUserIndex);
}

function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get('host');
  } catch {
    return false;
  }
}

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return jsonError(403, 'Not allowed.');

  const clientId = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (isRateLimited(clientId)) {
    return jsonError(429, "You're sending messages quickly. Please wait a minute and try again.");
  }

  const rawBody = await req.text();
  if (rawBody.length > MAX_BODY_BYTES) return jsonError(413, 'That conversation is too long.');

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return jsonError(400, 'Invalid request.');
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return jsonError(400, 'Invalid request.');

  const messages = toModelMessages(parsed.data.messages);
  const latest = messages.at(-1);
  if (!latest || latest.role !== 'user') return jsonError(400, 'Invalid request.');
  if (latest.content.length > MAX_MESSAGE_CHARS) {
    return jsonError(400, `Please keep messages under ${MAX_MESSAGE_CHARS} characters.`);
  }

  const leadResult = swapLeadSchema.safeParse(parsed.data.context?.lead);
  const lead = leadResult.success ? leadResult.data : null;

  try {
    const result = streamText({
      model: getChatModel(),
      system: await buildSystemPrompt({
        pathname: parsed.data.context?.pathname,
        recentlyViewedIds: parsed.data.context?.recentlyViewedIds,
      }),
      messages: messages.map((message) => ({
        ...message,
        content: message.content.slice(0, MAX_MESSAGE_CHARS * 2),
      })),
      tools: createChatTools({ lead }),
      // Models occasionally send a tool name with stray whitespace
      // (" estimateSwap"), which fails the whole reply. Trim it and retry.
      repairToolCall: async ({ toolCall, tools }) => {
        const trimmed = toolCall.toolName.trim();
        return trimmed !== toolCall.toolName && trimmed in tools ? { ...toolCall, toolName: trimmed } : null;
      },
      stopWhen: isStepCount(4),
      maxOutputTokens: MAX_REPLY_TOKENS,
      temperature: 0.4,
      // Fail over to the backup straight away instead of retrying a limit.
      maxRetries: 0,
      abortSignal: AbortSignal.any([req.signal, AbortSignal.timeout(30_000)]),
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        onError: (error) => {
          console.error('[chat] Stream failed:', error instanceof Error ? error.message : error);
          return FRIENDLY_ERROR;
        },
      }),
    });
  } catch (error) {
    console.error('[chat] Request failed:', error instanceof Error ? error.message : error);
    return jsonError(503, FRIENDLY_ERROR);
  }
}
