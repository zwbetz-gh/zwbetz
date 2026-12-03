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
  type ConfigFormat,
  convertConfig,
  examples,
  formats,
} from "#/features/tools/config-converter/config-converter";
import { downloadText } from "#/features/tools/config-converter/download";
import type { ToolMetadata } from "#/features/tools/metadata";
import type { ToolResult } from "#/features/tools/result";
import { pageHead } from "#/site/page-metadata";

const tool = {
  title: "Config Converter",
  description: "Convert config between YAML, TOML, and JSON.",
} satisfies ToolMetadata;

const { title, description } = tool;

export const Route = createFileRoute("/tools/config-converter")({
  staticData: { tool },
  head: () => pageHead({ title, description }),
  component: ConfigConverter,
});

function ConfigConverter() {
  const [input, setInput] = useState("");
  const [from, setFrom] = useState<ConfigFormat>("yaml");
  const [to, setTo] = useState<ConfigFormat>("json");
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
        Your config stays in your browser. Comments and original formatting
        aren’t preserved.
      </p>

      <p id="config-help" className="mt-2 text-sm text-muted">
        Use one document with plain data. Quote dates and large integers. YAML
        aliases, merge keys, and custom tags aren’t supported.
      </p>

      <form
        className="mt-6 grid gap-6 lg:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();

          try {
            setResult({
              status: "success",
              output: convertConfig({ input, from, to }),
            });
          } catch (cause) {
            setResult({
              status: "error",
              message:
                cause instanceof Error
                  ? cause.message
                  : "Could not convert this config. Check the input and try again.",
            });
          }
        }}
      >
        <div className={`${panelClass} grid content-start gap-4`}>
          <label className="grid gap-2 font-semibold">
            From
            <select
              className={`form-select ${fieldClass} pr-10`}
              value={from}
              onChange={(event) => {
                const format = formats.find(
                  (format) => format === event.target.value,
                );

                if (format) {
                  setFrom(format);
                  resetResult();
                }
              }}
            >
              {formats.map((format) => (
                <option key={format} value={format}>
                  {format.toUpperCase()}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-3 font-semibold">
            Input
            <textarea
              className={`form-textarea ${fieldClass} min-h-72 resize-y font-mono text-base font-normal`}
              spellCheck={false}
              value={input}
              aria-invalid={error ? true : undefined}
              aria-describedby={
                error ? "config-help config-error" : "config-help"
              }
              onChange={(event) => {
                setInput(event.target.value);
                resetResult();
              }}
            />
          </label>

          <div className="flex flex-wrap gap-3">
            <button className={buttonClass} type="submit">
              Convert
            </button>

            <button
              className={secondaryButtonClass}
              type="button"
              onClick={() => {
                setInput(examples[from]);
                resetResult();
              }}
            >
              Load example
            </button>

            <button
              className={secondaryButtonClass}
              type="button"
              disabled={!output}
              onClick={() => {
                setInput(output);
                setFrom(to);
                setTo(from);
                resetResult();
              }}
            >
              Swap
            </button>
          </div>

          <button
            className={`${secondaryButtonClass} justify-self-start`}
            type="button"
            onClick={() => {
              setInput("");
              resetResult();
            }}
          >
            Clear
          </button>

          <p
            id="config-error"
            role="alert"
            className="whitespace-pre-wrap break-words text-danger empty:hidden"
          >
            {error}
          </p>
        </div>

        <div className={`${panelClass} grid content-start gap-4`}>
          <label className="grid gap-2 font-semibold">
            To
            <select
              className={`form-select ${fieldClass} pr-10`}
              value={to}
              onChange={(event) => {
                const format = formats.find(
                  (format) => format === event.target.value,
                );

                if (format) {
                  setTo(format);
                  resetResult();
                }
              }}
            >
              {formats.map((format) => (
                <option key={format} value={format}>
                  {format.toUpperCase()}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-3 font-semibold">
            Output
            <textarea
              className={`form-textarea ${fieldClass} min-h-72 resize-y font-mono text-base font-normal`}
              spellCheck={false}
              readOnly
              value={output}
              placeholder="Your result will appear here."
            />
          </label>

          <div className="flex flex-wrap items-start gap-3">
            <CopyButton key={output} text={output} />
            <button
              className={secondaryButtonClass}
              type="button"
              disabled={!output}
              onClick={() =>
                downloadText({
                  text: output,
                  filename: `config.${to}`,
                  type:
                    to === "json"
                      ? "application/json"
                      : "text/plain;charset=utf-8",
                })
              }
            >
              Download .{to}
            </button>
          </div>

          <p role="status" className="text-sm text-muted">
            {result.status === "success" ? "Conversion complete." : ""}
          </p>
        </div>
      </form>
    </Page>
  );
}
