import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import CopyButton from "#/components/CopyButton";
import Page from "#/components/Page";
import {
  buttonClass,
  fieldClass,
  panelClass,
  secondaryButtonClass,
} from "#/components/ui";
import {
  type Base64Action,
  convertBase64,
} from "#/features/tools/base64/base64";
import type { ToolMetadata } from "#/features/tools/metadata";
import type { ToolResult } from "#/features/tools/result";
import { pageHead } from "#/site/page-metadata";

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
  const [action, setAction] = useState<Base64Action>("decode");
  const [result, setResult] = useState<ToolResult>({ status: "idle" });
  const output = result.status === "success" ? result.output : "";
  const error = result.status === "error" ? result.message : "";

  function resetResult() {
    setResult({ status: "idle" });
  }

  return (
    <Page title={title} ancestors={[{ title: "Tools", to: "/tools" }]}>
      <h1>{title}</h1>

      <p>{description}</p>
      <p className="mt-2 text-sm text-muted">
        Your text stays in your browser. Unicode, emoji, and whitespace are
        preserved.
      </p>
      <form
        className="mt-6 grid gap-6 lg:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();

          try {
            setResult({
              status: "success",
              output: convertBase64({ input, action }),
            });
          } catch {
            setResult({
              status: "error",
              message:
                action === "decode"
                  ? "Enter valid Base64 containing UTF-8 text, then try decoding again."
                  : "Couldn’t encode this text. Please try again.",
            });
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
              onChange={(e) => {
                setInput(e.target.value);
                resetResult();
              }}
            />
          </label>

          <label className="grid gap-2 font-semibold">
            Action
            <select
              className={`form-select ${fieldClass} pr-10`}
              value={action}
              onChange={(e) => {
                const nextAction = e.target.value;

                if (nextAction === "encode" || nextAction === "decode") {
                  setAction(nextAction);
                  resetResult();
                }
              }}
            >
              <option value="decode">Decode</option>
              <option value="encode">Encode</option>
            </select>
          </label>

          <button className={`${buttonClass} justify-self-start`} type="submit">
            {action === "decode" ? "Decode" : "Encode"} text
          </button>

          <div className="flex flex-wrap gap-3">
            <button
              className={secondaryButtonClass}
              type="button"
              onClick={() => {
                setInput(
                  action === "encode"
                    ? "Hello, world! 👋\n"
                    : "SGVsbG8sIHdvcmxkISDwn5GLCg==",
                );
                resetResult();
              }}
            >
              Load example
            </button>

            <button
              className={secondaryButtonClass}
              type="button"
              onClick={() => {
                setInput("");
                resetResult();
              }}
            >
              Clear
            </button>
          </div>

          <p
            id="base64-error"
            role="alert"
            className="text-danger empty:hidden"
          >
            {error}
          </p>
        </div>

        <div className={`${panelClass} grid content-start gap-3`}>
          <label className="grid gap-3 font-semibold">
            Output
            <textarea
              className={`form-textarea ${fieldClass} min-h-40 resize-y font-mono text-base font-normal`}
              readOnly
              value={output}
              placeholder="Your result will appear here."
            />
          </label>

          <CopyButton key={output} text={output} />
        </div>
      </form>
    </Page>
  );
}
