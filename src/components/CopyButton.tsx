import { useState } from "react";
import { secondaryButtonClass } from "./ui";

export default function CopyButton({
  text,
  label = "Copy output",
}: {
  text: string;
  label?: string;
}) {
  const [status, setStatus] = useState("");

  return (
    <div className="grid justify-items-start gap-2">
      <button
        className={secondaryButtonClass}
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
      <span role="status" className="text-sm text-muted">
        {status}
      </span>
    </div>
  );
}
