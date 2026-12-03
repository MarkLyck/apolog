"use client";

import { corpusFromSearch, withCorpus } from "@apolog/shared";
import type { ArticleListItem } from "@apolog/shared";
import { cn } from "cnfast";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { FiArrowRight, FiSearch, FiX } from "react-icons/fi";

import { searchPaletteLinks } from "@/lib/public-routes";

type SearchState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; results: ArticleListItem[]; stale: boolean };

export function SearchPalette({
  isOpen,
  onClose,
  onToggle,
}: {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const corpusKey = corpusFromSearch(searchParams.get("text"));
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<SearchState>({ status: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);
  const closeIfOpen = useEffectEvent(() => {
    if (isOpen) {
      onClose();
    }
  });
  const toggleFromKeyboard = useEffectEvent(onToggle);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggleFromKeyboard();
      }
      if (event.key === "Escape") {
        closeIfOpen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || query.trim().length < 2) {
      setSearch({ status: "idle" });
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearch((current) =>
        current.status === "success"
          ? { ...current, stale: true }
          : { status: "loading" }
      );
      try {
        const [response, { parseArticleListResponse }] = await Promise.all([
          fetch(
            `/api/search/articles?text=${corpusKey}&q=${encodeURIComponent(query)}`,
            { signal: controller.signal }
          ),
          import("@apolog/shared/content"),
        ]);
        if (!response.ok) {
          throw new Error(`Search request failed with ${response.status}`);
        }
        const resultsPayload = parseArticleListResponse(await response.json());
        if (!resultsPayload) {
          throw new Error("Search returned an invalid response");
        }
        if (!controller.signal.aborted) {
          setSearch({
            results: resultsPayload,
            stale: false,
            status: "success",
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setSearch({
            message: "Search is temporarily unavailable. Please retry.",
            status: "error",
          });
        }
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [corpusKey, isOpen, query]);

  useEffect(() => closeIfOpen(), [pathname]);

  if (!isOpen) {
    return null;
  }

  return (
    <dialog
      aria-label="Search Apolog"
      className="fixed inset-0 z-50 m-0 flex h-full w-full max-w-none items-start justify-center border-0 bg-black/45 px-4 pt-[12vh] backdrop-blur-sm"
      open
    >
      <button
        aria-label="Close search"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        type="button"
      />
      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[1.5rem] border border-white/15 bg-[var(--paper)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--line)] px-5">
          <FiSearch aria-hidden="true" className="text-[var(--muted)]" />
          <input
            aria-label="Search published analysis"
            className="min-h-16 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--muted)]"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${corpusKey === "bible" ? "Bible" : "Quran"} analysis…`}
            ref={inputRef}
            value={query}
          />
          <button
            aria-label="Close search"
            className="grid size-10 place-items-center rounded-full hover:bg-[var(--surface)]"
            onClick={onClose}
            type="button"
          >
            <FiX aria-hidden="true" />
          </button>
        </div>
        <div
          aria-busy={
            search.status === "loading" ||
            (search.status === "success" && search.stale)
          }
          className="h-[min(60vh,28rem)] overflow-y-auto p-3"
          id="search-results"
        >
          {query.trim().length < 2 ? (
            <div className="p-2">
              <p className="px-3 py-2 text-xs font-bold tracking-[0.18em] text-[var(--muted)] uppercase">
                Go directly
              </p>
              {searchPaletteLinks.map(({ href, label }) => (
                <Link
                  className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold hover:bg-[var(--surface)]"
                  href={withCorpus(href, corpusKey)}
                  key={href}
                >
                  {label} <FiArrowRight aria-hidden="true" />
                </Link>
              ))}
            </div>
          ) : null}
          {search.status === "loading" ? (
            <p className="p-6 text-sm text-[var(--muted)]">
              Searching published analysis…
            </p>
          ) : null}
          {search.status === "error" ? (
            <p
              className="p-6 text-sm font-medium text-red-700 dark:text-red-300"
              role="alert"
            >
              {search.message}
            </p>
          ) : null}
          {search.status === "success" && search.results.length === 0 ? (
            <p
              className={cn(
                "p-6 text-sm text-[var(--muted)] transition-opacity",
                search.stale && "opacity-60"
              )}
            >
              No matches yet. Try a broader term such as “flood,” “dating,” or
              “war.”
            </p>
          ) : null}
          {search.status === "success"
            ? search.results.map((result) => (
                <Link
                  className={cn(
                    "block rounded-xl p-4 transition-opacity hover:bg-[var(--surface)] focus:bg-[var(--surface)] focus:outline-none",
                    search.stale && "opacity-60"
                  )}
                  href={withCorpus(
                    `/articles/${result.slug}?from=${result.collectionKey}`,
                    corpusKey
                  )}
                  key={result.slug}
                >
                  <div className="mb-1 text-[0.65rem] font-bold tracking-[0.18em] text-[var(--accent-strong)] uppercase">
                    {result.collectionKey}
                  </div>
                  <div className="text-lg">{result.title}</div>
                  <p className="mt-1 line-clamp-2 text-sm text-[var(--muted)]">
                    {result.summary}
                  </p>
                </Link>
              ))
            : null}
        </div>
        <div className="border-t border-[var(--line)] px-5 py-3 text-xs text-[var(--muted)]">
          Search is restricted to published{" "}
          {corpusKey === "bible" ? "Bible" : "Quran"} content.
        </div>
      </div>
    </dialog>
  );
}
