import { useSelector } from "@tanstack/react-form";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { encode } from "uqr";
import { useAppForm } from "#/components/form";
import Page from "#/components/Page";
import {
  buttonClass,
  compactButtonClass,
  panelClass,
  secondaryButtonClass,
} from "#/components/ui";
import { tools } from "#/features/tools/catalog";
import { hasQrColorContrast } from "#/features/tools/qr-code/colors";
import {
  prepareQrPayload,
  qrDefaults,
  type QrErrorCorrection,
  type QrFormValues,
  type QrMode,
  validateQrForm,
} from "#/features/tools/qr-code/form";
import type { WifiSecurity } from "#/features/tools/qr-code/wifi";
import type { ToolResult } from "#/features/tools/result";
import { pageHead } from "#/site/page-metadata";

const tool = tools["qr-code"];

const { title, description } = tool;

export const Route = createFileRoute("/tools/qr-code")({
  staticData: { tool },
  head: () => pageHead({ title, description }),
  component: QrCodeTool,
});

const qrModes = [
  { value: "link", label: "Link" },
  { value: "text", label: "Text" },
  { value: "wifi", label: "Wi-Fi" },
  { value: "contact", label: "Contact" },
  { value: "email", label: "Email" },
] as const satisfies readonly { value: QrMode; label: string }[];

const previewPrompts: Record<QrMode, string> = {
  link: "Enter a URL to generate a QR code.",
  text: "Enter some text to generate a QR code.",
  wifi: "Enter your Wi-Fi details to generate a QR code.",
  contact: "Enter contact details to generate a QR code.",
  email: "Enter an email address to generate a QR code.",
};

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

const securityOptions = [
  { value: "WPA", label: "WPA / WPA2 personal" },
  { value: "WEP", label: "WEP" },
  { value: "nopass", label: "Open (no password)" },
] as const satisfies readonly { value: WifiSecurity; label: string }[];

const errorCorrectionOptions = [
  { value: "L", label: "Low (7%)" },
  { value: "M", label: "Medium (15%)" },
  { value: "Q", label: "Quartile (25%)" },
  { value: "H", label: "High (30%)" },
] as const satisfies readonly { value: QrErrorCorrection; label: string }[];

type QrResult = ToolResult | { status: "updating"; output: string };

function QrCodeTool(): React.JSX.Element {
  const [result, setResult] = useState<QrResult>({ status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const qrRef = useRef<ReturnType<typeof encode> | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isUpdating = result.status === "updating";
  const image = result.status === "success" || isUpdating ? result.output : "";
  const error = result.status === "error" ? result.message : "";

  const form = useAppForm({
    defaultValues: qrDefaults,
    validators: {
      onBlur: ({ value, formApi }) =>
        validateQrForm({
          value,
          isFieldBlurred: (field) =>
            formApi.getFieldMeta(field)?.isBlurred ?? false,
        }),
    },
    listeners: {
      onChange: ({ formApi, fieldApi }) => {
        if (fieldApi.name === "foreground" || fieldApi.name === "background") {
          if (qrRef.current) {
            renderQr({ qr: qrRef.current, ...formApi.state.values });
          }
          return;
        }

        clearTimeout(timerRef.current);
        qrRef.current = null;
        void formApi.validate("blur");

        if (prepareQrPayload(formApi.state.values).status === "error") {
          setResult({ status: "idle" });
          return;
        }

        if (fieldApi.name === "errorCorrection") {
          generate(formApi.state.values);
          return;
        }

        setResult((previous) => ({
          status: "updating",
          output:
            previous.status === "success" || previous.status === "updating"
              ? previous.output
              : "",
        }));
        timerRef.current = setTimeout(
          () => generate(formApi.state.values),
          250,
        );
      },
    },
  });
  useEffect(() => () => clearTimeout(timerRef.current), []);
  const mode = useSelector(form.store, (state) => state.values.mode);
  const security = useSelector(
    form.store,
    (state) => state.values.wifi.security,
  );
  const foreground = useSelector(
    form.store,
    (state) => state.values.foreground,
  );
  const background = useSelector(
    form.store,
    (state) => state.values.background,
  );

  function generate(values: QrFormValues): void {
    qrRef.current = null;

    try {
      const prepared = prepareQrPayload(values);

      if (prepared.status === "error") {
        setResult({ status: "idle" });
        return;
      }

      const qr = encode(prepared.output, {
        ecc: values.errorCorrection,
        border: 4,
      });
      qrRef.current = qr;
      renderQr({ qr, ...values });
    } catch (error) {
      setResult({
        status: "error",
        message:
          error instanceof RangeError && error.message === "Data too long"
            ? "This content is too long for the selected error correction level. Shorten it or choose a lower level."
            : "Couldn't generate the QR code. Please try again.",
      });
    }
  }

  function renderQr({
    qr,
    foreground,
    background,
  }: Pick<QrFormValues, "foreground" | "background"> & {
    qr: ReturnType<typeof encode>;
  }): void {
    try {
      const { data, size } = qr;
      const scale = 8;
      const canvas = document.createElement("canvas");

      canvas.width = canvas.height = size * scale;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas is unavailable");
      }

      context.fillStyle = background;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = foreground;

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
          ref={formRef}
          className={`${panelClass} grid gap-4`}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <form.AppField name="mode">
            {(field) => (
              <field.RadioGroup label="QR code type" options={qrModes} />
            )}
          </form.AppField>

          <hr className="border-line" />

          {mode === "wifi" ? (
            <>
              <form.AppField name="wifi.ssid">
                {(field) => (
                  <field.TextField
                    label="Network name (SSID)"
                    placeholder="Guest Wi-Fi"
                    autoComplete="off"
                    required
                  />
                )}
              </form.AppField>
              <form.AppField name="wifi.security">
                {(field) => (
                  <field.SelectField
                    label="Security"
                    options={securityOptions}
                  />
                )}
              </form.AppField>
              {security !== "nopass" && (
                <form.AppField name="wifi.password">
                  {(field) => (
                    <field.TextField
                      label="Password"
                      type="password"
                      placeholder="Enter network password"
                      autoComplete="off"
                      required
                    />
                  )}
                </form.AppField>
              )}
              <form.AppField name="wifi.hidden">
                {(field) => <field.CheckboxField label="Hidden network" />}
              </form.AppField>
              <p className="text-sm text-muted">
                Anyone with this QR code can join your network. Wi-Fi details
                stay in your browser.
              </p>
            </>
          ) : mode === "link" ? (
            <form.AppField name="link">
              {(field) => (
                <field.TextField
                  label="URL"
                  className="font-mono text-base"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  placeholder="https://example.com"
                  help="HTTPS is added automatically if you omit the protocol."
                />
              )}
            </form.AppField>
          ) : mode === "contact" ? (
            <>
              {contactFields.map(({ name, label, type, placeholder }) => (
                <form.AppField key={name} name={`contact.${name}`}>
                  {(field) => (
                    <field.TextField
                      label={label}
                      type={type}
                      placeholder={placeholder}
                    />
                  )}
                </form.AppField>
              ))}
            </>
          ) : mode === "email" ? (
            <>
              <form.AppField name="email.to">
                {(field) => (
                  <field.TextField
                    label="Recipient"
                    type="email"
                    required
                    placeholder="name@example.com"
                  />
                )}
              </form.AppField>
              <form.AppField name="email.subject">
                {(field) => (
                  <field.TextField
                    label="Subject (optional)"
                    placeholder="Hello!"
                  />
                )}
              </form.AppField>
              <form.AppField name="email.body">
                {(field) => (
                  <field.TextareaField
                    label="Message (optional)"
                    className="min-h-28 resize-y font-normal"
                    placeholder="I'd love to get in touch."
                  />
                )}
              </form.AppField>
            </>
          ) : (
            <form.AppField name="text">
              {(field) => (
                <field.TextareaField
                  label="Text"
                  className="min-h-28 resize-y font-mono text-base"
                  required
                  placeholder="The quick brown fox jumps over the lazy dog"
                  spellCheck={false}
                  help="Up to 2,000 UTF-8 bytes. Spaces and line breaks are preserved."
                />
              )}
            </form.AppField>
          )}

          <hr className="border-line" />

          <fieldset className="grid min-w-0 gap-3">
            <legend className="sr-only">Colors</legend>
            <div className="flex flex-wrap gap-4">
              <form.AppField name="foreground">
                {(field) => <field.ColorField label="QR color" />}
              </form.AppField>
              <form.AppField name="background">
                {(field) => <field.ColorField label="Background color" />}
              </form.AppField>
              {(foreground !== qrDefaults.foreground ||
                background !== qrDefaults.background) && (
                <button
                  className={`${compactButtonClass} mb-2 self-end pointer-coarse:mb-0`}
                  type="button"
                  onClick={() => {
                    form.setFieldValue("foreground", qrDefaults.foreground, {
                      dontRunListeners: true,
                    });
                    form.setFieldValue("background", qrDefaults.background);
                    const field =
                      formRef.current?.elements.namedItem("foreground");

                    if (field instanceof HTMLElement) {
                      field.focus();
                    }
                  }}
                >
                  Reset colors
                </button>
              )}
            </div>
            <p role="status" className="text-sm text-danger empty:hidden">
              {!hasQrColorContrast({ foreground, background }) &&
                "These colors may be hard to scan. Choose a darker foreground and a lighter background."}
            </p>
          </fieldset>

          <hr className="border-line" />

          <form.AppField name="errorCorrection">
            {(field) => (
              <field.SelectField
                label="Error correction"
                options={errorCorrectionOptions}
                help="Higher levels tolerate more damage but can produce denser QR codes."
              />
            )}
          </form.AppField>

          <hr className="border-line" />

          <div className="flex flex-wrap gap-3">
            <button
              className={secondaryButtonClass}
              type="button"
              onClick={() => {
                clearTimeout(timerRef.current);
                qrRef.current = null;
                form.reset(
                  { ...qrDefaults, mode },
                  { keepDefaultValues: true },
                );
                setResult({ status: "idle" });
                formRef.current
                  ?.querySelector<HTMLElement>(
                    'input:not([type="radio"]), textarea',
                  )
                  ?.focus();
              }}
            >
              Clear
            </button>
          </div>

          <form.Subscribe selector={(state) => state.errors}>
            {(errors) => (
              <p role="alert" className="text-danger empty:hidden">
                {errors
                  .filter((message) => typeof message === "string")
                  .join(" ") || error}
              </p>
            )}
          </form.Subscribe>
        </form>

        <section
          aria-label="Generated QR code"
          className={`${panelClass} flex flex-col gap-5 lg:sticky lg:top-4`}
        >
          <h2 className="self-start text-lg font-bold">Preview</h2>

          <div className="flex flex-col items-center gap-5 text-center">
            <div
              className={`relative grid aspect-square w-full max-w-80 place-items-center overflow-hidden rounded-xl ${image ? "" : "border-2 border-dashed border-line"}`}
            >
              {image && (
                <img
                  className={`size-full bg-white [image-rendering:pixelated] ${isUpdating ? "opacity-25 blur-[2px]" : ""}`}
                  src={image}
                  alt={
                    isUpdating
                      ? ""
                      : `${qrModes.find(({ value }) => value === mode)?.label} QR code`
                  }
                />
              )}
              <p
                role="status"
                className={
                  result.status === "success"
                    ? "sr-only"
                    : "absolute inset-0 grid place-content-center p-4 text-sm text-muted"
                }
              >
                {result.status === "success"
                  ? "QR code ready."
                  : isUpdating
                    ? "Updating QR code…"
                    : error
                      ? "Adjust your input to generate a QR code."
                      : previewPrompts[mode]}
              </p>
            </div>

            {result.status === "success" ? (
              <a className={buttonClass} href={image} download="qr-code.png">
                Download PNG
              </a>
            ) : (
              <button className={buttonClass} type="button" disabled>
                Download PNG
              </button>
            )}
          </div>
        </section>
      </div>
    </Page>
  );
}
