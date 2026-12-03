"use client";

import type { CorpusKey } from "@apolog/shared";
import { Button } from "@apolog/ui";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import type { SyntheticEvent } from "react";
import { useRef, useState } from "react";
import { FiArrowUp, FiCopy, FiUser } from "react-icons/fi";

import { AssistantMessage } from "./assistant-message";
import { DebateEmptyState, DebateStatus } from "./debate-panels";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  error?: string;
}

const errorResponseSchema = Schema.Struct({ error: Schema.String });

async function responseError(response: Response): Promise<string> {
  const payload = await response.json().catch(() => null);
  const parsed = Schema.decodeUnknownResult(errorResponseSchema)(payload);
  return Result.isSuccess(parsed)
    ? parsed.success.error
    : "Debate request failed.";
}

export function DebateClient({ corpusKey }: { corpusKey: CorpusKey }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const submit = async () => {
    const content = input.trim();
    if (!content || loading) {
      return;
    }
    const history = messages.at(-1)?.error ? messages.slice(0, -2) : messages;
    const nextMessages: Message[] = [
      ...history,
      { content, id: crypto.randomUUID(), role: "user" },
    ];
    const assistantId = crypto.randomUUID();
    setMessages([
      ...nextMessages,
      { content: "", id: assistantId, role: "assistant" },
    ]);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        body: JSON.stringify({
          corpusKey,
          messages: nextMessages.map(({ content: text, role }) => ({
            content: text,
            role,
          })),
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      if (!response.ok || !response.body) {
        throw new Error(await responseError(response));
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        answer += decoder.decode(value, { stream: true });
        setMessages([
          ...nextMessages,
          { content: answer, id: assistantId, role: "assistant" },
        ]);
      }
    } catch (requestError) {
      setMessages([
        ...nextMessages,
        {
          content: "",
          error:
            requestError instanceof Error
              ? requestError.message
              : "Debate request failed.",
          id: assistantId,
          role: "assistant",
        },
      ]);
      setInput(content);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  return (
    <div className="debate-shell">
      <DebateStatus corpusKey={corpusKey} />
      <div className="min-h-[28rem] p-5 sm:p-7">
        {messages.length === 0 ? (
          <DebateEmptyState
            onPrompt={(prompt) => {
              setInput(prompt);
              composerRef.current?.focus();
            }}
          />
        ) : (
          <ol className="mx-auto grid max-w-3xl gap-6">
            {messages.map((message) => (
              <li className="flex gap-3" key={message.id}>
                <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-[var(--surface-strong)]">
                  {message.role === "user" ? (
                    <FiUser aria-hidden="true" />
                  ) : (
                    "A"
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 text-xs font-bold tracking-wide text-[var(--muted)] uppercase">
                    {message.role === "user" ? "You" : "Apolog"}
                  </div>
                  {message.error ? (
                    <p
                      className="text-sm leading-7 font-medium text-red-700 dark:text-red-300"
                      role="alert"
                    >
                      {message.error}
                    </p>
                  ) : message.role === "assistant" && message.content ? (
                    <AssistantMessage content={message.content} />
                  ) : (
                    <div className="text-sm leading-7 whitespace-pre-wrap">
                      {message.content || "Thinking through the evidence…"}
                    </div>
                  )}
                  {message.role === "assistant" &&
                  message.content &&
                  !message.error ? (
                    <button
                      className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)]"
                      onClick={() =>
                        navigator.clipboard.writeText(message.content)
                      }
                      type="button"
                    >
                      <FiCopy aria-hidden="true" /> Copy response
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
      <form
        className="border-t border-[var(--line)] p-4 sm:p-5"
        onSubmit={handleSubmit}
      >
        <div className="debate-composer">
          <label className="sr-only" htmlFor="debate-message">
            Debate message
          </label>
          <textarea
            id="debate-message"
            ref={composerRef}
            className="max-h-40 min-h-11 flex-1 resize-none bg-transparent py-3 text-sm outline-none placeholder:text-[var(--muted)]"
            maxLength={4000}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void submit();
              }
            }}
            placeholder="Paste a claim or ask a question…"
            rows={1}
            value={input}
          />
          <Button
            aria-label="Send message"
            className="size-11 p-0"
            disabled={!input.trim() || loading}
            type="submit"
          >
            <FiArrowUp aria-hidden="true" />
          </Button>
        </div>
        <p className="mt-3 text-xs text-[var(--muted)]">
          AI can be wrong. Follow the visible sources and verify important
          claims.
        </p>
      </form>
    </div>
  );
}
