import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import Page from "#/components/Page";
import { secondaryButtonClass } from "#/components/ui";
import { tools } from "#/features/tools/catalog";
import { QrContent } from "#/features/tools/qr-code/content";
import { QrPreview } from "#/features/tools/qr-code/preview";
import { QrSettings } from "#/features/tools/qr-code/settings";
import { useQrForm } from "#/features/tools/qr-code/use-qr-form";
import { pageHead } from "#/site/page-metadata";

const tool = tools["qr-code"];

const { title, description } = tool;

export const Route = createFileRoute("/tools/qr-code")({
  staticData: { tool },
  head: () => pageHead({ title, description }),
  component: QrCodeTool,
});

function QrCodeTool(): React.JSX.Element {
  const { form, result, clear } = useQrForm();
  const formRef = useRef<HTMLFormElement>(null);
  const error = result.status === "error" ? result.message : "";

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
          <QrContent form={form} />
          <QrSettings form={form} formRef={formRef} />

          <div className="flex flex-wrap gap-3">
            <button
              className={secondaryButtonClass}
              type="button"
              onClick={() => {
                clear();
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

        <QrPreview form={form} result={result} />
      </div>
    </Page>
  );
}
