import { corpusLabel } from "@apolog/shared";
import type { CorpusKey } from "@apolog/shared";
import { FiArrowRight, FiBookOpen, FiMessageCircle } from "react-icons/fi";

const prompts = [
  "How should I respond to a global flood claim?",
  "What makes a contradiction more than a translation difference?",
  "How can I discuss morality without attacking believers?",
];

export function DebateStatus({ corpusKey }: { corpusKey: CorpusKey | null }) {
  return (
    <div className="debate-status">
      <FiBookOpen aria-hidden="true" />
      Active library:{" "}
      <strong className="text-[var(--ink)]">
        {corpusKey ? (
          corpusLabel(corpusKey)
        ) : (
          <span
            aria-hidden="true"
            className="skeleton inline-block h-[1lh] w-10 align-bottom"
          />
        )}
      </strong>
      <span className="ml-2">
        · Conversations are not saved. Reloading clears them.
      </span>
    </div>
  );
}

export function DebateEmptyState({
  onPrompt,
}: {
  onPrompt?: (prompt: string) => void;
}) {
  return (
    <div className="debate-empty">
      <span className="grid size-14 place-items-center rounded-2xl bg-[var(--surface-strong)] text-2xl text-[var(--accent-strong)]">
        <FiMessageCircle aria-hidden="true" />
      </span>
      <h2 className="text-3xl">Build a clear, sourced response.</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">
        Ask about a claim or paste an argument. The response starts concise,
        then preserves reasoning and caveats.
      </p>
      <div className="mt-8 grid w-full gap-3 sm:grid-cols-3">
        {prompts.map((prompt) => (
          <button
            className="debate-prompt"
            disabled={!onPrompt}
            key={prompt}
            onClick={onPrompt ? () => onPrompt(prompt) : undefined}
            type="button"
          >
            {prompt} <FiArrowRight aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
