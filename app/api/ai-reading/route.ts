import { convertToModelMessages, type UIMessage } from "ai";
import { composeChatReply } from "@/lib/kairis-ai/engine";
import { streamKairisText } from "@/lib/kairis-ai/stream-response";
import { buildReadingTrace } from "@/lib/kairis-ai/trace";
import {
  isProfileMember,
  MEMBERSHIP_REQUIRED_MESSAGE,
} from "@/lib/membership-server";
import { createClient } from "@/lib/supabase/server";

export const maxDuration = 60;

function lastUserText(messages: { role: string; content: unknown }[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "user") {
      const c = messages[i].content;
      if (typeof c === "string") return c;
      if (Array.isArray(c)) {
        return c
          .map((p) => (typeof p === "object" && p && "text" in p ? String(p.text) : ""))
          .join("");
      }
    }
  }
  return "";
}

function devTraceRequested(req: Request): boolean {
  if (process.env.NODE_ENV !== "development") return false;
  const url = new URL(req.url);
  return url.searchParams.get("trace") === "1";
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    if (!supabase) {
      return Response.json(
        { error: "Authentication is not configured." },
        { status: 503 },
      );
    }
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return Response.json(
        { error: "Sign in required to use AI readings." },
        { status: 401 },
      );
    }

    const isMember = await isProfileMember(supabase, user.id);
    if (!isMember) {
      return Response.json({ error: MEMBERSHIP_REQUIRED_MESSAGE }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const rawMessages = body?.messages as UIMessage[] | undefined;
    const modelId = body?.modelId as string | undefined;
    const readingContext = body?.readingContext as string | undefined;
    const localBibleContext = body?.localBibleContext as string | undefined;

    if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
      return Response.json(
        { error: "Invalid prompt: messages must not be empty." },
        { status: 400 },
      );
    }

    const mergedReadingContext = [readingContext, localBibleContext]
      .filter((s) => typeof s === "string" && s.trim())
      .join("\n\n");

    const isSpreadBuilder =
      readingContext?.includes("SPREAD_BUILDER_MODE") ?? false;

    const modelMessages = await convertToModelMessages(rawMessages);
    if (modelMessages.length === 0) {
      return Response.json(
        { error: "Invalid prompt: could not convert messages." },
        { status: 400 },
      );
    }

    const priorUserMessages = modelMessages
      .filter((m) => m.role === "user")
      .map((m) =>
        typeof m.content === "string"
          ? m.content
          : Array.isArray(m.content)
            ? m.content
                .map((p) => ("text" in p ? String(p.text) : ""))
                .join("")
            : "",
      );

    const userMessage = lastUserText(modelMessages) || priorUserMessages.at(-1) || "";

    const text = composeChatReply(
      userMessage,
      mergedReadingContext || undefined,
      isSpreadBuilder,
      modelId,
      priorUserMessages,
    );

    const headers: Record<string, string> | undefined = devTraceRequested(req)
      ? {
          "X-Kairis-Trace-Dev": JSON.stringify(
            buildReadingTrace(mergedReadingContext) ?? {
              note: "no parsed reading",
            },
          ),
        }
      : undefined;

    return streamKairisText(text, headers);
  } catch (error) {
    console.error("AI Reading Error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to process request";
    return Response.json({ error: message }, { status: 500 });
  }
}
