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
import { tools } from "#/features/tools/catalog";
import { contactPayload, emptyContact } from "#/features/tools/qr-code/contact";
import { emailPayload, emptyEmail } from "#/features/tools/qr-code/email";
import { linkPayload } from "#/features/tools/qr-code/link";
import { type WifiSecurity, wifiPayload } from "#/features/tools/qr-code/wifi";
import type { ToolResult } from "#/features/tools/result";
import { pageHead } from "#/site/page-metadata";

const tool = tools["qr-code"];

const { title, description } = tool;

export const Route = createFileRoute("/tools/qr-code")({
  staticData: { tool },
  head: () => pageHead({ title, description }),
  component: QrCodeTool,
});

type QrMode = "link" | "text" | "wifi" | "contact" | "email";

const qrModes = [
  { value: "link", label: "Link" },
  { value: "text", label: "Text" },
  { value: "wifi", label: "Wi-Fi" },
  { value: "contact", label: "Contact" },
  { value: "email", label: "Email" },
] as const satisfies readonly { value: QrMode; label: string }[];

const contactFields = [
  { name: "firstName", label: "First name", type: "text", placeholder: "Jane" },
  { name: "lastName", label: "Last name", type: "text", placeholder: "Doe" },
  {
    name: "company",
    label: "Company (optional)",
    type: "text",
    placeholder: "Example Company",
  },
  {
    name: "phone",
    label: "Phone (optional)",
    type: "tel",
    placeholder: "+1 202-555-0142",
  },
  {
    name: "email",
    label: "Email (optional)",
    type: "email",
    placeholder: "jane@example.com",
  },
] as const;

function QrCodeTool(): React.JSX.Element {
  const [mode, setMode] = useState<QrMode>("link");
  const [ssid, setSsid] = useState("");
  const [password, setPassword] = useState("");
  const [security, setSecurity] = useState<WifiSecurity>("WPA");
  const [hidden, setHidden] = useState(false);
  const [input, setInput] = useState("");
  const [link, setLink] = useState("");
  const [contact, setContact] = useState(emptyContact);
  const [email, setEmail] = useState(emptyEmail);
  const [result, setResult] = useState<ToolResult>({ status: "idle" });
  const [invalidField, setInvalidField] = useState("");
  const image = result.status === "success" ? result.output : "";
  const error = result.status === "error" ? result.message : "";
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);
  const contactNameRef = useRef<HTMLInputElement>(null);
  const recipientRef = useRef<HTMLInputElement>(null);

  function resetOutput(): void {
    setResult({ status: "idle" });
    setInvalidField("");
  }

  function fieldProps({ name, help }: { name: string; help?: string }): {
    name: string;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  } {
    const invalid = invalidField === name;

    return {
      name,
      "aria-invalid": invalid || undefined,
      "aria-describedby":
        [help, invalid ? "qr-error" : undefined].filter(Boolean).join(" ") ||
        undefined,
    };
  }

  function generate(form: HTMLFormElement): void {
    function fieldError({
      name,
      message,
    }: {
      name: string;
      message: string;
    }): void {
      setInvalidField(name);
      setResult({ status: "error", message });

      const field = form.elements.namedItem(name);

      if (field instanceof HTMLElement) {
        field.focus();
      }
    }

    setInvalidField("");

    try {
      let payload: string;

      switch (mode) {
        case "wifi":
          if (!ssid.trim()) {
            return fieldError({
              name: "ssid",
              message: "Enter a network name.",
            });
          }

          if (security !== "nopass" && !password) {
            return fieldError({
              name: "password",
              message: "Enter a network password or choose an open network.",
            });
          }

          payload = wifiPayload({ ssid, password, security, hidden });
          break;
        case "link": {
          const url = linkPayload(link);

          if (url === null) {
            return fieldError({
              name: "link",
              message: "Enter a valid website URL.",
            });
          }

          payload = url;
          break;
        }
        case "contact": {
          if (!contact.firstName.trim() && !contact.lastName.trim()) {
            return fieldError({
              name: "contact-firstName",
              message: "Enter a first or last name.",
            });
          }

          const contactEmail = form.elements.namedItem("contact-email");

          if (
            contactEmail instanceof HTMLInputElement &&
            !contactEmail.validity.valid
          ) {
            return fieldError({
              name: "contact-email",
              message: "Enter a valid email address.",
            });
          }

          payload = contactPayload(contact);
          break;
        }
        case "email": {
          const recipient = form.elements.namedItem("recipient");

          if (
            recipient instanceof HTMLInputElement &&
            !recipient.validity.valid
          ) {
            return fieldError({
              name: "recipient",
              message: "Enter a valid recipient email address.",
            });
          }

          payload = emailPayload(email);
          break;
        }
        case "text":
          if (!input.trim()) {
            return fieldError({
              name: "text",
              message: "Enter some text to generate a QR code.",
            });
          }

          payload = input;
          break;
      }

      if (new TextEncoder().encode(payload).length > 2000) {
        setResult({
          status: "error",
          message:
            "This content is too long. Use 2,000 UTF-8 bytes or fewer; emoji and some characters use more than one byte.",
        });
        return;
      }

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
        Your input stays in your browser and isn't saved.
      </p>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
        <form
          className={`${panelClass} grid gap-4`}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            generate(event.currentTarget);
          }}
        >
          <fieldset className="min-w-0">
            <legend className="mb-2 font-semibold">QR code type</legend>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {qrModes.map(({ value, label }) => (
                <label
                  key={value}
                  className="flex cursor-pointer items-center gap-2 pointer-coarse:min-h-11"
                >
                  <input
                    className="form-radio focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link"
                    type="radio"
                    name="qr-type"
                    value={value}
                    checked={mode === value}
                    onChange={() => {
                      setMode(value);
                      resetOutput();
                    }}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          {mode === "wifi" ? (
            <>
              <label className="grid gap-2 font-semibold">
                Network name (SSID)
                <input
                  {...fieldProps({ name: "ssid" })}
                  className={`form-input ${fieldClass}`}
                  value={ssid}
                  required
                  placeholder="Guest Wi-Fi"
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
                    {...fieldProps({ name: "password" })}
                    type="password"
                    className={`form-input ${fieldClass}`}
                    value={password}
                    required
                    placeholder="Enter network password"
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
                  className="form-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link"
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
          ) : mode === "link" ? (
            <>
              <label className="font-semibold" htmlFor="qr-link">
                URL
              </label>
              <input
                {...fieldProps({ name: "link", help: "qr-help" })}
                id="qr-link"
                className={`form-input ${fieldClass} font-mono text-base`}
                ref={linkRef}
                inputMode="url"
                autoComplete="url"
                autoCapitalize="none"
                spellCheck={false}
                value={link}
                required
                placeholder="https://example.com"
                onChange={(event) => {
                  resetOutput();
                  setLink(event.target.value);
                }}
              />
              <small id="qr-help" className="text-muted">
                HTTPS is added automatically if you omit the protocol.
              </small>
            </>
          ) : mode === "contact" ? (
            <>
              {contactFields.map(({ name, label, type, placeholder }) => (
                <label key={name} className="grid gap-2 font-semibold">
                  {label}
                  <input
                    {...fieldProps({ name: `contact-${name}` })}
                    className={`form-input ${fieldClass}`}
                    ref={name === "firstName" ? contactNameRef : undefined}
                    type={type}
                    placeholder={placeholder}
                    value={contact[name]}
                    onChange={(event) => {
                      setContact({ ...contact, [name]: event.target.value });
                      resetOutput();
                    }}
                  />
                </label>
              ))}
            </>
          ) : mode === "email" ? (
            <>
              <label className="grid gap-2 font-semibold">
                Recipient
                <input
                  {...fieldProps({ name: "recipient" })}
                  className={`form-input ${fieldClass}`}
                  ref={recipientRef}
                  type="email"
                  required
                  value={email.to}
                  placeholder="name@example.com"
                  onChange={(event) => {
                    setEmail({ ...email, to: event.target.value });
                    resetOutput();
                  }}
                />
              </label>
              <label className="grid gap-2 font-semibold">
                Subject (optional)
                <input
                  className={`form-input ${fieldClass}`}
                  value={email.subject}
                  placeholder="Hello!"
                  onChange={(event) => {
                    setEmail({ ...email, subject: event.target.value });
                    resetOutput();
                  }}
                />
              </label>
              <label className="grid gap-2 font-semibold">
                Message (optional)
                <textarea
                  className={`form-textarea ${fieldClass} min-h-28 resize-y font-normal`}
                  value={email.body}
                  placeholder="I'd love to get in touch."
                  onChange={(event) => {
                    setEmail({ ...email, body: event.target.value });
                    resetOutput();
                  }}
                />
              </label>
            </>
          ) : (
            <>
              <label className="font-semibold" htmlFor="qr-input">
                Text
              </label>
              <textarea
                {...fieldProps({ name: "text", help: "qr-help" })}
                id="qr-input"
                className={`form-textarea ${fieldClass} min-h-28 resize-y font-mono text-base`}
                ref={inputRef}
                value={input}
                required
                placeholder="The quick brown fox jumps over the lazy dog"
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
                setLink("");
                setContact(emptyContact);
                setEmail(emptyEmail);
                setSsid("");
                setPassword("");
                setSecurity("WPA");
                setHidden(false);
                inputRef.current?.focus();
                linkRef.current?.focus();
                contactNameRef.current?.focus();
                recipientRef.current?.focus();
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
                alt={`${qrModes.find(({ value }) => value === mode)?.label} QR code`}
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
