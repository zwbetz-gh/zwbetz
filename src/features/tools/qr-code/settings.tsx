import { useSelector } from "@tanstack/react-form";
import type { RefObject } from "react";
import { compactButtonClass, panelClass } from "#/components/ui";
import { hasQrColorContrast } from "./colors";
import { qrDefaults, type QrErrorCorrection } from "./form";
import type { QrForm } from "./use-qr-form";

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

const settingsTitleId = "qr-settings-title";

export function QrSettings({
  form,
  formRef,
}: {
  form: QrForm;
  formRef: RefObject<HTMLFormElement | null>;
}): React.JSX.Element {
  const foreground = useSelector(
    form.store,
    (state) => state.values.foreground,
  );
  const background = useSelector(
    form.store,
    (state) => state.values.background,
  );

  return (
    <section
      aria-labelledby={settingsTitleId}
      className={`${panelClass} grid gap-4`}
    >
      <h2 id={settingsTitleId} className="text-lg font-bold">
        Settings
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
                const field = formRef.current?.elements.namedItem("foreground");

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

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] items-start gap-4">
        <form.AppField name="errorCorrection">
          {(field) => (
            <field.SelectField
              label="Error correction"
              options={errorCorrectionOptions}
              help="Higher levels tolerate more damage but may produce denser codes."
            />
          )}
        </form.AppField>

        <form.AppField name="margin">
          {(field) => (
            <field.SelectField
              label="Margin"
              options={marginOptions}
              help="Space around the QR code."
            />
          )}
        </form.AppField>
      </div>
    </section>
  );
}
