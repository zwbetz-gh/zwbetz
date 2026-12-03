import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { encode } from "uqr";

export const Route = createFileRoute("/tools/qr-code")({
  head: () => ({
    meta: [
      { title: "QR Code Generator | Zachary Betz" },
      {
        name: "description",
        content: "Turn text or a URL into a QR code and download it as a PNG.",
      },
    ],
  }),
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
    <main>
      <Link to="/tools">Back to Tools</Link>
      <h1 className="qr-heading">QR Code Generator</h1>
      <p>Turn text or a URL into a QR code you can scan or save.</p>
      <p>Your text stays in your browser and isn't saved.</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          generate();
        }}
      >
        <label htmlFor="qr-input">Text or URL</label>
        <textarea
          id="qr-input"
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
        <small id="qr-help">
          Up to 2,000 UTF-8 bytes. Spaces and line breaks are preserved.
        </small>
        <div className="qr-actions">
          <button type="submit">Generate QR code</button>
          <button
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
        <p id="qr-error" role="alert">
          {error}
        </p>
      </form>
      <p role="status">{image ? "QR code ready." : ""}</p>
      {image && (
        <section aria-label="Generated QR code">
          <img
            className="qr-preview"
            src={image}
            alt="QR code for the text or URL entered above"
          />
          <p>
            <a href={image} download="qr-code.png">
              Download PNG
            </a>
          </p>
        </section>
      )}
    </main>
  );
}
