import { Link, useRouter } from "@tanstack/react-router";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import {
  type SearchDocument,
  parseSearchIndex,
  searchDocuments,
  searchExcerpt,
} from "#/features/search/search";
import {
  fieldClass,
  toolbarControlClass,
  compactButtonClass,
  secondaryButtonClass,
  listingClass,
  listingRowClass,
  listingTitleClass,
  listingDescriptionClass,
} from "./ui";

const searchIds = {
  dialog: "site-search",
  title: "site-search-title",
  query: "site-search-query",
  results: "site-search-results",
  status: "site-search-status",
  resultPrefix: "site-search-result-",
};

let indexRequest: Promise<SearchDocument[]> | undefined;

function loadIndex(): Promise<SearchDocument[]> {
  indexRequest ??= fetch("/search-index.json")
    .then(async (response) => {
      if (!response.ok) {
        throw new Error("Search index unavailable");
      }
      const index: unknown = await response.json();
      return parseSearchIndex(index);
    })
    .catch((error) => {
      indexRequest = undefined;
      throw error;
    });
  return indexRequest;
}

function HighlightedText({
  text,
  pattern,
}: {
  text: string;
  pattern: RegExp | null;
}): React.ReactNode {
  if (!pattern) {
    return text;
  }

  return text.split(pattern).map((part, index) =>
    index % 2 ? (
      <mark key={index} className="rounded-sm bg-accent/45 text-inherit">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export default function SiteSearch(): React.JSX.Element {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [documents, setDocuments] = useState<SearchDocument[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);
  const [shortcut, setShortcut] = useState<string | null>(null);

  useEffect(() => {
    const applePlatform = /Mac|iPhone|iPad|iPod/i.test(navigator.platform);
    setShortcut(applePlatform ? "⌘ K" : "Ctrl K");
  }, []);

  function showSearch(event: MouseEvent<HTMLButtonElement>): void {
    returnFocusRef.current = event.currentTarget;
    setOpen(true);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        if (!dialogRef.current?.open) {
          returnFocusRef.current =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : triggerRef.current;
          setOpen(true);
        } else {
          inputRef.current?.focus();
        }
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(
    () => router.subscribe("onResolved", () => setOpen(false)),
    [router],
  );

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActiveIndex(0);
      return;
    }

    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    dialog?.showModal();
    inputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      dialog?.close();
      if (returnFocusRef.current?.isConnected) {
        returnFocusRef.current.focus();
      } else {
        trigger?.focus();
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    let active = true;
    setStatus("loading");
    loadIndex().then(
      (index) => {
        if (active) {
          setDocuments(index);
          setStatus("ready");
        }
      },
      () => {
        if (active) {
          setStatus("error");
        }
      },
    );
    return () => {
      active = false;
    };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- Retrying starts a fresh request after a failed download.
  }, [open, attempt]);

  const results = searchDocuments({ documents, query });
  const searching = Boolean(query.trim());
  const visible = status === "ready" ? results.slice(0, 20) : [];
  const selectedIndex = Math.min(activeIndex, visible.length - 1);
  const selectedId = visible.length
    ? `${searchIds.resultPrefix}${selectedIndex}`
    : undefined;
  const terms = query
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  const pattern = terms.length
    ? new RegExp(
        `(${terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
        "gi",
      )
    : null;

  useEffect(() => {
    if (open && selectedId) {
      document.getElementById(selectedId)?.scrollIntoView({ block: "nearest" });
    }
  }, [open, selectedId]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-controls={searchIds.dialog}
        aria-expanded={open}
        aria-keyshortcuts="Meta+K Control+K"
        onClick={showSearch}
        className={`${toolbarControlClass} shrink-0 gap-3`}
      >
        Search
        {shortcut && (
          <kbd className="hidden rounded border border-toolbar-line px-1.5 py-0.5 text-xs font-normal lg:inline">
            {shortcut}
          </kbd>
        )}
      </button>
      {open && (
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Native modal handles backdrop dismissal and keyboard focus.
        <dialog
          ref={dialogRef}
          id={searchIds.dialog}
          aria-labelledby={searchIds.title}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) {
              return;
            }
            if (event.key === "Escape") {
              event.preventDefault();
              setOpen(false);
            }
            if (event.key === "Tab") {
              const controls =
                event.currentTarget.querySelectorAll<HTMLElement>(
                  "button:not([disabled]), input:not([disabled]), a[href]:not([tabindex='-1'])",
                );
              if (controls.length === 0) {
                return;
              }

              const first = controls[0];
              const last = controls[controls.length - 1];
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
              }
            }
          }}
          onCancel={() => setOpen(false)}
          onClose={() => {
            if (!dialogRef.current?.open) {
              setOpen(false);
            }
          }}
          className="fixed inset-x-0 top-[10dvh] bottom-auto mx-auto my-0 h-fit flex-col open:flex max-h-[min(70dvh,calc(100dvh-2rem))] w-[calc(100%_-_2rem)] max-w-[640px] overflow-hidden rounded-xl border border-line bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/55"
        >
          <div className="shrink-0 border-b border-line p-4">
            <h2 id={searchIds.title} className="sr-only">
              Search the site
            </h2>
            <label htmlFor={searchIds.query} className="sr-only">
              Search wikis, tools, and pages
            </label>
            <input
              ref={inputRef}
              id={searchIds.query}
              type="search"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={visible.length > 0}
              aria-controls={searchIds.results}
              aria-activedescendant={selectedId}
              autoComplete="off"
              spellCheck={false}
              placeholder="Search the site…"
              className={`form-input ${fieldClass} text-base`}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
                if (resultsRef.current) {
                  resultsRef.current.scrollTop = 0;
                }
              }}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing || !visible.length) {
                  return;
                }
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  const direction = event.key === "ArrowDown" ? 1 : -1;
                  setActiveIndex(
                    (selectedIndex + direction + visible.length) %
                      visible.length,
                  );
                } else if (event.key === "Enter") {
                  event.preventDefault();
                  void router.navigate({ to: visible[selectedIndex].url });
                  setOpen(false);
                }
              }}
              aria-describedby={searchIds.status}
            />
          </div>
          <div
            ref={resultsRef}
            className="min-h-0 overflow-y-auto overscroll-contain p-4"
          >
            <p
              id={searchIds.status}
              role="status"
              className="mb-3 text-sm text-muted empty:hidden"
            >
              {status === "loading"
                ? "Loading search…"
                : status === "error"
                  ? "Search couldn’t load. Please try again."
                  : searching
                    ? `${results.length} ${results.length === 1 ? "result" : "results"}${results.length > 20 ? ", showing the first 20" : ""}.`
                    : "Search wikis, tools, and pages."}
            </p>
            {status === "error" && (
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => setAttempt((value) => value + 1)}
              >
                Try again
              </button>
            )}
            {status === "ready" && searching && !results.length && (
              <p>
                Try fewer words or a different spelling. You can also browse{" "}
                <Link to="/wiki" onClick={() => setOpen(false)}>
                  the wiki
                </Link>{" "}
                or{" "}
                <Link to="/tools" onClick={() => setOpen(false)}>
                  tools
                </Link>
                .
              </p>
            )}
            <div
              id={searchIds.results}
              role="listbox"
              aria-label="Search results"
              className={listingClass}
              hidden={!visible.length}
            >
              {visible.map((document, index) => (
                <Link
                  key={document.id}
                  to={document.url}
                  id={`${searchIds.resultPrefix}${index}`}
                  role="option"
                  aria-selected={index === selectedIndex}
                  tabIndex={-1}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={(event) => {
                    if (
                      !event.defaultPrevented &&
                      event.button === 0 &&
                      !event.metaKey &&
                      !event.ctrlKey &&
                      !event.shiftKey &&
                      !event.altKey
                    ) {
                      setOpen(false);
                    }
                  }}
                  className={`block ${listingRowClass} aria-selected:bg-surface aria-selected:ring-2 aria-selected:ring-inset aria-selected:ring-link`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={listingTitleClass}>
                      <HighlightedText
                        text={document.title}
                        pattern={pattern}
                      />
                    </span>
                    <span className="shrink-0 rounded border border-line px-2 py-0.5 text-xs capitalize text-muted">
                      {document.kind}
                    </span>
                  </div>
                  <p className={listingDescriptionClass}>
                    <HighlightedText
                      text={searchExcerpt({ document, query })}
                      pattern={pattern}
                    />
                  </p>
                </Link>
              ))}
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t border-line bg-surface/40 px-4 py-2 text-xs text-muted">
            <span>
              <kbd>↑</kbd> <kbd>↓</kbd> Navigate
            </span>
            <span>
              <kbd>↵</kbd> Open
            </span>
            <button
              type="button"
              aria-label="Close search"
              className={`${compactButtonClass} ml-auto gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link`}
              onClick={() => setOpen(false)}
            >
              <kbd>Esc</kbd>
              <span aria-hidden="true" className="text-2xl leading-none">
                ×
              </span>
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
