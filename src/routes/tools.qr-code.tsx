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

const marginOptions = [4, 6, 8, 10, 12].map((margin) => ({
  value: String(margin),
  label: `${margin} modules`,
}));

const maxPngSize = 2048;
const contentTitleId = "qr-content-title";
const settingsTitleId = "qr-settings-title";
const pngSizeId = "qr-png-size";

type QrImage = {
  output: string;
  svg: string;
  moduleCount: number;
  exportSize: number;
};

type QrResult =
  | Exclude<ToolResult, { status: "success" }>
  | ({ status: "success" } & QrImage)
  | { status: "updating"; previous?: QrImage };

function QrCodeTool(): React.JSX.Element {
  const [result, setResult] = useState<QrResult>({ status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const sizeSliderRef = useRef<HTMLInputElement>(null);
  const qrRef = useRef<ReturnType<typeof encode> | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isUpdating = result.status === "updating";
  const preview =
    result.status === "success"
      ? result
      : isUpdating
        ? result.previous
        : undefined;
  const image = preview?.output ?? "";
  const error = result.status === "error" ? result.message : "";
  const moduleCount = preview?.moduleCount ?? 1;
  const exportSize = preview?.exportSize ?? 0;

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
        if (
          fieldApi.name === "foreground" ||
          fieldApi.name === "background" ||
          fieldApi.name === "pngScale"
        ) {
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

        if (fieldApi.name === "errorCorrection" || fieldApi.name === "margin") {
          generate(formApi.state.values);
          return;
        }

        setResult((current) => ({
          status: "updating",
          previous:
            current.status === "success"
              ? current
              : current.status === "updating"
                ? current.previous
                : undefined,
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
        border: Number(values.margin),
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
    pngScale,
  }: Pick<QrFormValues, "foreground" | "background" | "pngScale"> & {
    qr: ReturnType<typeof encode>;
  }): void {
    try {
      const { data, size } = qr;
      const scale = Math.min(pngScale, Math.floor(maxPngSize / size));
      const canvas = document.createElement("canvas");

      canvas.width = canvas.height = size * scale;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas is unavailable");
      }

      context.fillStyle = background;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = foreground;

      const paths: string[] = [];

      for (const [y, row] of data.entries()) {
        for (const [x, dark] of row.entries()) {
          if (dark) {
            context.fillRect(x * scale, y * scale, scale, scale);
            paths.push(`M${x} ${y}h1v1h-1z`);
          }
        }
      }

      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="${background}"/><path fill="${foreground}" d="${paths.join("")}"/></svg>`;

      setResult({
        status: "success",
        output: canvas.toDataURL("image/png"),
        svg: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
        moduleCount: size,
        exportSize: canvas.width,
      });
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
          className="grid min-w-0 gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <section
            aria-labelledby={contentTitleId}
            className={`${panelClass} grid gap-4`}
          >
            <h2 id={contentTitleId} className="text-lg font-bold">
              QR content
            </h2>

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
          </section>

          <section
            aria-labelledby={settingsTitleId}
            className={`${panelClass} grid gap-4`}
          >
            <h2 id={settingsTitleId} className="text-lg font-bold">
              QR settings
            </h2>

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

            <form.AppField name="margin">
              {(field) => (
                <field.SelectField
                  label="Margin"
                  options={marginOptions}
                  help="Empty space around the QR code, measured in modules."
                />
              )}
            </form.AppField>
          </section>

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

            <form.Field name="pngScale">
              {(field) => {
                const showReset =
                  exportSize > 0 && field.state.value !== qrDefaults.pngScale;

                return (
                  <>
                    <div className="grid w-full max-w-80 gap-2 text-left">
                      <div className="flex items-baseline justify-between gap-2">
                        <label className="font-semibold" htmlFor={pngSizeId}>
                          PNG size
                        </label>
                        <output
                          htmlFor={pngSizeId}
                          className="font-mono text-sm text-muted"
                        >
                          {exportSize
                            ? `${exportSize} × ${exportSize} px`
                            : "—"}
                        </output>
                      </div>
                      <input
                        ref={sizeSliderRef}
                        id={pngSizeId}
                        name={field.name}
                        className="min-h-9 w-full cursor-pointer accent-link focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:min-h-11"
                        type="range"
                        min={exportSize ? 2 * moduleCount : 0}
                        max={
                          exportSize
                            ? Math.floor(maxPngSize / moduleCount) * moduleCount
                            : 1
                        }
                        step={moduleCount}
                        value={exportSize}
                        aria-valuetext={
                          exportSize
                            ? `${exportSize} by ${exportSize} pixels`
                            : undefined
                        }
                        disabled={result.status !== "success"}
                        onBlur={field.handleBlur}
                        onChange={(event) =>
                          field.handleChange(
                            event.target.valueAsNumber / moduleCount,
                          )
                        }
                      />
                    </div>
                    <div className="flex w-full max-w-80 flex-wrap items-center gap-2">
                      {result.status === "success" ? (
                        <>
                          <a
                            className={buttonClass}
                            href={image}
                            download="qr-code.png"
                          >
                            Download PNG
                          </a>
                          <a
                            className={secondaryButtonClass}
                            href={result.svg}
                            download="qr-code.svg"
                          >
                            Download SVG
                          </a>
                        </>
                      ) : (
                        <>
                          <button
                            className={buttonClass}
                            type="button"
                            disabled
                          >
                            Download PNG
                          </button>
                          <button
                            className={secondaryButtonClass}
                            type="button"
                            disabled
                          >
                            Download SVG
                          </button>
                        </>
                      )}
                      {showReset && (
                        <button
                          className={compactButtonClass}
                          disabled={isUpdating}
                          type="button"
                          onClick={() => {
                            field.handleChange(qrDefaults.pngScale);
                            sizeSliderRef.current?.focus();
                          }}
                        >
                          Reset size
                        </button>
                      )}
                    </div>
                  </>
                );
              }}
            </form.Field>
          </div>
        </section>
      </div>
    </Page>
  );
}
