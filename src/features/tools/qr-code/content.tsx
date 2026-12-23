import { useSelector } from "@tanstack/react-form";
import { panelClass } from "#/components/ui";
import { qrModes } from "./form";
import type { QrForm } from "./use-qr-form";
import type { WifiSecurity } from "./wifi";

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

const contentTitleId = "qr-content-title";

export function QrContent({ form }: { form: QrForm }): React.JSX.Element {
  const mode = useSelector(form.store, (state) => state.values.mode);
  const security = useSelector(
    form.store,
    (state) => state.values.wifi.security,
  );

  return (
    <section
      aria-labelledby={contentTitleId}
      className={`${panelClass} grid gap-4`}
    >
      <h2 id={contentTitleId} className="text-lg font-bold">
        Content
      </h2>

      <form.AppField name="mode">
        {(field) => <field.RadioGroup label="QR code type" options={qrModes} />}
      </form.AppField>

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
              <field.SelectField label="Security" options={securityOptions} />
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
            Anyone with this QR code can join your network.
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
              help="HTTPS is added if omitted."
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
              help="Up to 2,000 UTF-8 bytes. Whitespace preserved."
            />
          )}
        </form.AppField>
      )}
    </section>
  );
}
