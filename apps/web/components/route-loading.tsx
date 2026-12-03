import { collectionRegistry } from "@apolog/shared";
import type { CollectionKey } from "@apolog/shared";
import { cn } from "cnfast";

import { AdminListHeading } from "./admin-list-heading";
import { ContradictionAssessmentGuide } from "./contradiction-assessment";
import { DebateEmptyState, DebateStatus } from "./debate-panels";
import { PageIntro } from "./page-intro";

function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} />;
}

export function CollectionLoading({
  collectionKey,
}: {
  collectionKey: CollectionKey;
}) {
  return (
    <div aria-busy="true">
      <PageIntro {...collectionRegistry[collectionKey].page} />
      <section className="page-container" aria-label="Loading collection">
        <div className="collection-search" aria-hidden="true">
          <Skeleton className="collection-query h-[46px]" />
          {collectionKey === "contradictions" ? null : (
            <Skeleton className="collection-sort h-11 w-44" />
          )}
          <Skeleton className="h-11 w-28" />
        </div>
        {collectionKey === "contradictions" ? (
          <ContradictionAssessmentGuide />
        ) : null}
        <div className="collection-results">
          <output>Loading results…</output>
        </div>
        <div
          className={
            collectionKey === "contradictions"
              ? "grid gap-5 md:grid-cols-2"
              : "grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          }
        >
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Skeleton
              className={cn(
                "rounded-2xl",
                // The rendered card height at each breakpoint.
                collectionKey === "contradictions"
                  ? "h-[342px] sm:h-[304px] md:h-[358px] lg:h-[304px]"
                  : "h-[328px] sm:h-[290px] md:h-[344px]"
              )}
              key={item}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export function ArticleLoading() {
  // Mirrors ArticleDetailPage's header. Bars are sized in lines of the real
  // type so they match the typical title and summary at every breakpoint.
  return (
    <div className="article-reader page-container" aria-busy="true">
      <header className="reader-header">
        <div className="reader-heading">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <output className="text-sm font-medium text-[var(--muted)]">
              Loading article…
            </output>
          </div>
          <div className="mt-8 text-xs sm:mt-10">
            <Skeleton className="h-[1lh] w-64" />
          </div>
          <div className="reader-title mt-4">
            <Skeleton className="h-[2lh] sm:h-[1lh] lg:h-[2lh]" />
          </div>
          <div className="reader-summary mt-4 sm:mt-5">
            <Skeleton className="h-[2lh] sm:h-[1lh]" />
          </div>
        </div>
      </header>
      <div className="grid items-start gap-8 pt-8 sm:pt-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-10">
        <Skeleton className="h-96" />
        <Skeleton className="h-60 lg:h-[17rem]" />
      </div>
    </div>
  );
}

export function EditorLoading() {
  return (
    <div className="page-container editor-page" aria-busy="true">
      <output className="sr-only">Loading editor…</output>
      <Skeleton className="h-36" />
      <div className="mt-8 grid gap-7 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <Skeleton className="h-[40rem]" />
        <Skeleton className="h-96" />
      </div>
    </div>
  );
}

export function AdminRowsLoading() {
  return (
    <div
      className="mt-8 overflow-hidden rounded-2xl border border-[var(--line)]"
      aria-busy="true"
    >
      <output className="sr-only">Loading articles…</output>
      {[0, 1, 2, 3, 4].map((item) => (
        <div className="border-b border-[var(--line)] p-5 sm:p-6" key={item}>
          <Skeleton className="h-24" />
        </div>
      ))}
    </div>
  );
}

export function AuthFormLoading({ mode }: { mode: "login" | "signup" }) {
  return (
    <div className="grid gap-5" aria-busy="true">
      <output className="sr-only">Checking your session…</output>
      {(mode === "signup"
        ? ["Email", "Password", "Confirm password"]
        : ["Email", "Password"]
      ).map((label) => (
        <div
          className="grid gap-2 text-sm font-medium"
          key={label}
          aria-hidden="true"
        >
          {label}
          <Skeleton className="h-12 rounded-xl" />
        </div>
      ))}
      <Skeleton className="mt-1 h-11 w-full rounded-full" />
    </div>
  );
}

export function DebateLoading() {
  return (
    <>
      <PageIntro
        description="Bring a claim, follow the arguments, and build a response with sources you can return to."
        eyebrow="Think it through"
        title="Good questions start a conversation."
      />
      <section className="page-container debate-page" aria-busy="true">
        <output className="sr-only">Loading conversation…</output>
        <div className="debate-shell">
          <DebateStatus corpusKey={null} />
          <div className="min-h-[28rem] p-5 sm:p-7">
            <DebateEmptyState />
          </div>
          <Skeleton className="m-5 h-28" />
        </div>
      </section>
    </>
  );
}

export function AdminListLoading() {
  return (
    <div className="page-container editor-page" aria-busy="true">
      <AdminListHeading />
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-11 w-full sm:w-96" />
        <Skeleton className="h-11 w-full sm:w-72" />
      </div>
      <AdminRowsLoading />
    </div>
  );
}

export function AdminAccessLoading() {
  return (
    <section className="page-container status-page" aria-busy="true">
      <Skeleton className="size-14 rounded-2xl" />
      <h1 className="mt-6 text-4xl">Editorial access</h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-[var(--muted)]">
        <output>Checking editorial access…</output>
      </p>
      <Skeleton className="mt-7 h-11 w-28 rounded-full" />
    </section>
  );
}
