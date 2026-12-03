import { useState } from "react";
import { compactButtonClass, secondaryButtonClass } from "./ui";

export default function CopyButton({
  text,
  label = "Copy output",
  compact = false,
}: {
  text: string;
  label?: string;
  compact?: boolean;
}) {
  const [status, setStatus] = useState("");

  return (
    <div className="grid justify-items-start gap-1">
      <button
        className={compact ? compactButtonClass : secondaryButtonClass}
        type="button"
        disabled={!text}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setStatus("Copied!");
          } catch {
            setStatus("Couldn’t copy. Select the text and copy it manually.");
          }
        }}
      >
        {label}
      </button>
      <span role="status" className="text-sm text-muted empty:hidden">
        {status}
      </span>
    </div>
  );
}
