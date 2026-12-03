import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { encode } from "uqr";
import Page from "../components/Page";
import {
  buttonClass,
  fieldClass,
  panelClass,
  secondaryButtonClass,
} from "../components/ui";
import { pageHead } from "../page-metadata";
import type { ToolMetadata } from "../tools";

const tool = {
  title: "QR Code Generator",
  description: "Turn text or a URL into a QR code and download it as a PNG.",
} satisfies ToolMetadata;

const { title, description } = tool;

export const Route = createFileRoute("/tools/qr-code")({
  staticData: { tool },
  head: () => pageHead({ title, description }),
  component: QrCodeTool,
});

function QrCodeTool() {
  const [input, setInput] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  function resetOutput() {
    setImage("");
    setError("");
  }

  function generate() {
    resetOutput();
    if (!input.trim()) {
      setError("Enter some text or a URL to generate a QR code.");
      inputRef.current?.focus();
      return;
    }
    if (new TextEncoder().encode(input).length > 2000) {
      setError(
        "This text is too long. Use 2,000 UTF-8 bytes or fewer; emoji and some characters use more than one byte.",
      );
      return;
    }

    try {
      const { data, size } = encode(input, { ecc: "M", border: 4 });
      const scale = 8;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size * scale;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#000000";
      for (const [y, row] of data.entries()) {
        for (const [x, dark] of row.entries()) {
          if (dark) context.fillRect(x * scale, y * scale, scale, scale);
        }
      }
      setImage(canvas.toDataURL("image/png"));
    } catch {
      setError("Couldn't generate the QR code. Please try again.");
    }
  }

  return (
    <Page title={title} ancestors={[{ title: "Tools", to: "/tools" }]}>
      <h1>{title}</h1>
      <p>{description}</p>
      <p className="mt-2 text-sm text-muted">
        Your text stays in your browser and isn't saved.
      </p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
        <form
          className={`${panelClass} grid gap-4`}
          onSubmit={(event) => {
            event.preventDefault();
            generate();
          }}
        >
          <label className="font-semibold" htmlFor="qr-input">
            Text or URL
          </label>
          <textarea
            id="qr-input"
            className={`form-textarea ${fieldClass} min-h-28 resize-y font-mono text-base`}
            ref={inputRef}
            value={input}
            placeholder="https://example.com"
            aria-describedby={error ? "qr-help qr-error" : "qr-help"}
            aria-invalid={error ? true : undefined}
            spellCheck={false}
            onChange={(event) => {
              resetOutput();
              setInput(event.target.value);
            }}
          />
          <small id="qr-help" className="text-muted">
            Up to 2,000 UTF-8 bytes. Spaces and line breaks are preserved.
          </small>
          <div className="flex flex-wrap gap-3">
            <button className={buttonClass} type="submit">
              Generate QR code
            </button>
            <button
              className={secondaryButtonClass}
              type="button"
              onClick={() => {
                resetOutput();
                setInput("");
                inputRef.current?.focus();
              }}
            >
              Clear
            </button>
          </div>
          <p id="qr-error" role="alert" className="text-danger empty:hidden">
            {error}
          </p>
        </form>
        <section
          aria-label="Generated QR code"
          className={`${panelClass} flex min-h-80 flex-col items-center justify-center gap-5 text-center`}
        >
          <h2 className="self-start text-lg font-bold">Preview</h2>
          <p role="status" className="text-sm text-muted">
            {image ? "QR code ready." : "Your QR code will appear here."}
          </p>
          {image ? (
            <>
              <img
                className="h-auto w-full max-w-80 rounded-xl bg-white [image-rendering:pixelated]"
                src={image}
                alt="QR code for the text or URL entered above"
              />
              <a className={buttonClass} href={image} download="qr-code.png">
                Download PNG
              </a>
            </>
          ) : (
            <div
              aria-hidden="true"
              className="grid size-40 place-items-center rounded-2xl border-2 border-dashed border-line font-mono text-4xl text-muted"
            >
              QR
            </div>
          )}
        </section>
      </div>
    </Page>
  );
}
