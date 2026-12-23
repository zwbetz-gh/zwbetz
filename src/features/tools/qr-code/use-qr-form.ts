import { useEffect, useRef, useState } from "react";
import { useAppForm } from "#/components/form";
import {
  prepareQrPayload,
  qrDefaults,
  type QrFormValues,
  validateQrForm,
} from "./form";
import {
  encodeQr,
  renderQrImage,
  type QrMatrix,
  type QrResult,
} from "./render";

// oxlint-disable-next-line typescript/explicit-function-return-type -- Preserve TanStack Form's inferred field and validator types.
export function useQrForm() {
  const [result, setResult] = useState<QrResult>({ status: "idle" });
  const qrRef = useRef<{ qr: QrMatrix; svg?: string } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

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
        const values = formApi.state.values;

        if (
          fieldApi.name === "foreground" ||
          fieldApi.name === "background" ||
          fieldApi.name === "pngScale"
        ) {
          if (qrRef.current) {
            render({
              qr: qrRef.current.qr,
              values,
              svg: fieldApi.name === "pngScale" ? qrRef.current.svg : undefined,
            });
          }
          return;
        }

        clearTimeout(timerRef.current);
        qrRef.current = null;
        void formApi.validate("blur");

        const prepared = prepareQrPayload(values);

        if (prepared.status === "error") {
          setResult({ status: "idle" });
          return;
        }

        if (fieldApi.name === "errorCorrection" || fieldApi.name === "margin") {
          generate({ payload: prepared.output, values });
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
          () =>
            generate({
              payload: prepared.output,
              values: formApi.state.values,
            }),
          250,
        );
      },
    },
  });

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function generate({
    payload,
    values,
  }: {
    payload: string;
    values: QrFormValues;
  }): void {
    try {
      const qr = encodeQr({ payload, ...values });
      render({ qr, values });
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

  function render({
    qr,
    values,
    svg,
  }: {
    qr: QrMatrix;
    values: QrFormValues;
    svg?: string;
  }): void {
    qrRef.current = { qr, svg };

    try {
      const image = renderQrImage({ qr, ...values, svg });

      qrRef.current = { qr, svg: image.svg };
      setResult({ status: "success", ...image });
    } catch {
      setResult({
        status: "error",
        message: "Couldn't generate the QR code. Please try again.",
      });
    }
  }

  function clear(): void {
    clearTimeout(timerRef.current);
    qrRef.current = null;
    form.reset(
      { ...qrDefaults, mode: form.state.values.mode },
      { keepDefaultValues: true },
    );
    setResult({ status: "idle" });
  }

  return { form, result, clear };
}

export type QrForm = ReturnType<typeof useQrForm>["form"];
