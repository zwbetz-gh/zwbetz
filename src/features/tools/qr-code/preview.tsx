import { useSelector } from "@tanstack/react-form";
import { useRef } from "react";
import {
  buttonClass,
  compactButtonClass,
  panelClass,
  secondaryButtonClass,
} from "#/components/ui";
import { qrDefaults, qrModes, type QrMode } from "./form";
import { maxPngSize, type QrResult } from "./render";
import type { QrForm } from "./use-qr-form";

const previewPrompts: Record<QrMode, string> = {
  link: "Enter a URL to generate a QR code.",
  text: "Enter some text to generate a QR code.",
  wifi: "Enter your Wi-Fi details to generate a QR code.",
  contact: "Enter contact details to generate a QR code.",
  email: "Enter an email address to generate a QR code.",
};

const pngSizeId = "qr-png-size";

export function QrPreview({
  form,
  result,
}: {
  form: QrForm;
  result: QrResult;
}): React.JSX.Element {
  const mode = useSelector(form.store, (state) => state.values.mode);
  const sizeSliderRef = useRef<HTMLInputElement>(null);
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

  return (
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
                      {exportSize ? `${exportSize} × ${exportSize} px` : "—"}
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
                      <button className={buttonClass} type="button" disabled>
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
  );
}
