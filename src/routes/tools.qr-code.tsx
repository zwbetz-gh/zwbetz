import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { encode } from "uqr";
import Page from "#/components/Page";
import {
  buttonClass,
  fieldClass,
  panelClass,
  secondaryButtonClass,
} from "#/components/ui";
import type { ToolMetadata } from "#/features/tools/metadata";
import { type WifiSecurity, wifiPayload } from "#/features/tools/qr-code/wifi";
import type { ToolResult } from "#/features/tools/result";
import { pageHead } from "#/site/page-metadata";

const tool = {
  title: "QR Code Generator",
  description:
    "Turn text, a URL, or Wi-Fi details into a QR code and download it as a PNG.",
} satisfies ToolMetadata;

const { title, description } = tool;

export const Route = createFileRoute("/tools/qr-code")({
  staticData: { tool },
  head: () => pageHead({ title, description }),
  component: QrCodeTool,
});

type QrMode = "text" | "wifi";

function QrCodeTool() {
  const [mode, setMode] = useState<QrMode>("text");
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [security, setSecurity] = useState<WifiSecurity>("WPA");
  const [hidden, setHidden] = useState(false);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ToolResult>({ status: "idle" });
  const image = result.status === "success" ? result.output : "";
  const error = result.status === "error" ? result.message : "";
  const inputRef = useRef<HTMLTextAreaElement>(null);

  function resetOutput() {
    setResult({ status: "idle" });
  }

  function generate() {
    const payload =
      mode === "wifi"
        ? wifiPayload({ ssid, password, security, hidden })
        : input;

    if (
      mode === "wifi" &&
      (!ssid.trim() || (security !== "nopass" && !password))
    ) {
      setResult({
        status: "error",
        message:
          "Enter a network name and password, or choose an open network.",
      });
      return;
    }

    if (mode === "text" && !input.trim()) {
      setResult({
        status: "error",
        message: "Enter some text or a URL to generate a QR code.",
      });
      inputRef.current?.focus();
      return;
    }

    if (new TextEncoder().encode(payload).length > 2000) {
      setResult({
        status: "error",
        message:
          "This text is too long. Use 2,000 UTF-8 bytes or fewer; emoji and some characters use more than one byte.",
      });
      return;
    }

    try {
      const { data, size } = encode(payload, { ecc: "M", border: 4 });
      const scale = 8;
      const canvas = document.createElement("canvas");

      canvas.width = canvas.height = size * scale;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas is unavailable");
      }

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#000000";

      for (const [y, row] of data.entries()) {
        for (const [x, dark] of row.entries()) {
          if (dark) {
            context.fillRect(x * scale, y * scale, scale, scale);
          }
        }
      }

      setResult({ status: "success", output: canvas.toDataURL("image/png") });
    } catch {
      setResult({
        status: "error",
        message: "Couldn't generate the QR code. Please try again.",
      });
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
          <label className="grid gap-2 font-semibold">
            QR code type
            <select
              className={`form-select ${fieldClass}`}
              value={mode}
              onChange={(event) => {
                const nextMode = event.target.value;

                if (nextMode === "text" || nextMode === "wifi") {
                  setMode(nextMode);
                  resetOutput();
                }
              }}
            >
              <option value="text">Text or URL</option>
              <option value="wifi">Wi-Fi network</option>
            </select>
          </label>

          {mode === "wifi" ? (
            <>
              <label className="grid gap-2 font-semibold">
                Network name (SSID)
                <input
                  className={`form-input ${fieldClass}`}
                  value={ssid}
                  autoComplete="off"
                  onChange={(event) => {
                    setSsid(event.target.value);
                    resetOutput();
                  }}
                />
              </label>

              <label className="grid gap-2 font-semibold">
                Security
                <select
                  className={`form-select ${fieldClass}`}
                  value={security}
                  onChange={(event) => {
                    const nextSecurity = event.target.value;

                    if (
                      nextSecurity === "WPA" ||
                      nextSecurity === "WEP" ||
                      nextSecurity === "nopass"
                    ) {
                      setSecurity(nextSecurity);
                      resetOutput();
                    }
                  }}
                >
                  <option value="WPA">WPA / WPA2 personal</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open (no password)</option>
                </select>
              </label>

              {security !== "nopass" && (
                <label className="grid gap-2 font-semibold">
                  Password
                  <input
                    type="password"
                    className={`form-input ${fieldClass}`}
                    value={password}
                    autoComplete="off"
                    onChange={(event) => {
                      setPassword(event.target.value);
                      resetOutput();
                    }}
                  />
                </label>
              )}

              <label className="flex items-center gap-3">
                <input
                  className="form-checkbox"
                  type="checkbox"
                  checked={hidden}
                  onChange={(event) => {
                    setHidden(event.target.checked);
                    resetOutput();
                  }}
                />
                Hidden network
              </label>

              <p className="text-sm text-muted">
                Anyone with this QR code can join your network. Wi-Fi details
                stay in your browser.
              </p>
            </>
          ) : (
            <>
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
            </>
          )}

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
                setSsid("");
                setPassword("");
                setSecurity("WPA");
                setHidden(false);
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
                alt={
                  mode === "wifi"
                    ? "QR code to join the Wi-Fi network"
                    : "QR code for the text or URL entered above"
                }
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
