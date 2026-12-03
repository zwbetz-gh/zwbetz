import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import Page from "../components/Page";
import { buttonClass, fieldClass, panelClass } from "../components/ui";
import { pageHead } from "../page-metadata";
import type { ToolMetadata } from "../tools";

const tool = {
  title: "Base64 Tool",
  description: "Encode and decode text with input and output side by side.",
} satisfies ToolMetadata;

const { title, description } = tool;

export const Route = createFileRoute("/tools/base64")({
  staticData: { tool },
  head: () => pageHead({ title, description }),
  component: Base64,
});

function Base64() {
  const [input, setInput] = useState("");
  const [action, setAction] = useState("decode");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  return (
    <Page title={title} ancestors={[{ title: "Tools", to: "/tools" }]}>
      <h1>{title}</h1>
      <p>{description}</p>
      <p className="mt-2 text-sm text-muted">
        Your text stays in your browser.
      </p>
      <form
        className="mt-6 grid gap-6 lg:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          try {
            setOutput(
              action === "decode" ? atob(input.trim()) : btoa(input.trim()),
            );
          } catch {
            setError(
              action === "decode"
                ? "Enter valid Base64 text, then try decoding again."
                : "This encoder supports Latin-1 characters. Remove unsupported characters and try again.",
            );
            setOutput("");
          }
        }}
      >
        <div className={`${panelClass} grid content-start gap-4`}>
          <label className="grid gap-3 font-semibold">
            Input
            <textarea
              className={`form-textarea ${fieldClass} min-h-40 resize-y font-mono text-base font-normal`}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "base64-error" : undefined}
              spellCheck={false}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </label>
          <label className="grid gap-2 font-semibold">
            Action
            <select
              className={`form-select ${fieldClass} pr-10`}
              value={action}
              onChange={(e) => setAction(e.target.value)}
            >
              <option value="decode">Decode</option>
              <option value="encode">Encode</option>
            </select>
          </label>
          <button className={`${buttonClass} justify-self-start`} type="submit">
            {action === "decode" ? "Decode" : "Encode"} text
          </button>
          <p
            id="base64-error"
            role="alert"
            className="text-danger empty:hidden"
          >
            {error}
          </p>
        </div>
        <label
          className={`${panelClass} grid content-start gap-3 font-semibold`}
        >
          Output
          <textarea
            className={`form-textarea ${fieldClass} min-h-40 resize-y font-mono text-base font-normal`}
            readOnly
            value={output}
            placeholder="Your result will appear here."
          />
        </label>
      </form>
    </Page>
  );
}
