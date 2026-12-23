import { useEffect, useState } from "react";
import { compactButtonClass, secondaryButtonClass } from "./ui";

const feedbackDurationMs = 1000;
const copyError = "Couldn’t copy. Select the text and copy it manually.";

export default function CopyButton({
  text,
  iconOnly = false,
}: {
  text: string;
  iconOnly?: boolean;
}): React.JSX.Element {
  const [feedback, setFeedback] = useState<{ copied: boolean }>();
  const copied = feedback?.copied === true;
  const failed = feedback?.copied === false;

  useEffect(() => {
    if (!feedback?.copied) {
      return;
    }

    const timeout = setTimeout(
      () => setFeedback(undefined),
      feedbackDurationMs,
    );
    return () => clearTimeout(timeout);
  }, [feedback]);

  async function copyText(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({ copied: true });
    } catch {
      setFeedback({ copied: false });
    }
  }

  return (
    <div className="grid justify-items-start gap-1">
      <div className="group relative">
        <button
          className={`${iconOnly ? compactButtonClass : secondaryButtonClass} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link`}
          type="button"
          aria-label={iconOnly ? "Copy code" : undefined}
          disabled={!text}
          onClick={() => {
            void copyText();
          }}
        >
          {iconOnly ? (
            <svg
              aria-hidden="true"
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {copied ? (
                <path d="m5 12 4 4L19 6" />
              ) : (
                <>
                  <rect x="8" y="8" width="12" height="12" rx="2" />
                  <path d="M16 4H6a2 2 0 0 0-2 2v10" />
                </>
              )}
            </svg>
          ) : copied ? (
            "Copied!"
          ) : (
            "Copy output"
          )}
        </button>

        {iconOnly && text && (
          <span
            aria-hidden="true"
            className={`absolute top-full right-0 z-10 pt-1 ${failed ? "w-48" : "invisible w-max group-hover:visible group-focus-within:visible"}`}
          >
            <span className="block rounded-md bg-foreground px-2 py-1 text-xs text-background">
              {failed ? copyError : copied ? "Copied!" : "Copy code"}
            </span>
          </span>
        )}
      </div>

      <span role="status" className="sr-only">
        {copied ? "Copied!" : feedback && copyError}
      </span>
      {!iconOnly && failed && (
        <span aria-hidden="true" className="text-sm text-muted">
          {copyError}
        </span>
      )}
    </div>
  );
}
