import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateId,
} from "ai";

function chunkText(text: string, size = 28): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}

/** Stream KaiRis-composed text in the format expected by useChat / DefaultChatTransport. */
export function streamKairisText(
  text: string,
  extraHeaders?: Record<string, string>,
): Response {
  const messageId = generateId();
  const textId = generateId();

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      writer.write({ type: "start", messageId });
      writer.write({ type: "start-step" });
      writer.write({ type: "text-start", id: textId });

      for (const delta of chunkText(text)) {
        writer.write({ type: "text-delta", id: textId, delta });
      }

      writer.write({ type: "text-end", id: textId });
      writer.write({ type: "finish-step" });
      writer.write({ type: "finish" });
    },
  });

  return createUIMessageStreamResponse({
    stream,
    headers: extraHeaders,
  });
}
