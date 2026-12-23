import type { DeepKeys } from "@tanstack/react-form";
import { contactPayload, emptyContact } from "./contact.ts";
import { emailPayload, emptyEmail } from "./email.ts";
import { linkPayload } from "./link.ts";
import { wifiPayload } from "./wifi.ts";

export type QrMode = "link" | "text" | "wifi" | "contact" | "email";
export type QrErrorCorrection = "L" | "M" | "Q" | "H";

export const qrModes = [
  { value: "link", label: "Link" },
  { value: "text", label: "Text" },
  { value: "wifi", label: "Wi-Fi" },
  { value: "contact", label: "Contact" },
  { value: "email", label: "Email" },
] as const satisfies readonly { value: QrMode; label: string }[];

export type QrFormValues = {
  mode: QrMode;
  link: string;
  text: string;
  wifi: Parameters<typeof wifiPayload>[0];
  contact: typeof emptyContact;
  email: typeof emptyEmail;
  foreground: string;
  background: string;
  errorCorrection: QrErrorCorrection;
  margin: string;
  pngScale: number;
};

export const qrDefaults: QrFormValues = {
  mode: "link",
  link: "",
  text: "",
  wifi: {
    ssid: "",
    password: "",
    security: "WPA",
    hidden: false,
  },
  contact: emptyContact,
  email: emptyEmail,
  foreground: "#000000",
  background: "#ffffff",
  errorCorrection: "M",
  margin: "4",
  pngScale: 8,
};

type QrField = DeepKeys<QrFormValues>;

type QrPayloadResult =
  | { status: "success"; output: string }
  | { status: "error"; message: string; field?: QrField };

// Match the HTML email input's single-address validation.
const emailPattern =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

export function prepareQrPayload(values: QrFormValues): QrPayloadResult {
  let payload: string;

  switch (values.mode) {
    case "wifi":
      if (!values.wifi.ssid.trim()) {
        return {
          status: "error",
          field: "wifi.ssid",
          message: "Enter a network name.",
        };
      }

      if (values.wifi.security !== "nopass" && !values.wifi.password) {
        return {
          status: "error",
          field: "wifi.password",
          message: "Enter a network password or choose an open network.",
        };
      }

      payload = wifiPayload(values.wifi);
      break;
    case "link": {
      const url = linkPayload(values.link);

      if (url === null) {
        return {
          status: "error",
          field: "link",
          message: "Enter a valid website URL.",
        };
      }

      payload = url;
      break;
    }
    case "contact":
      if (!values.contact.firstName.trim() && !values.contact.lastName.trim()) {
        return {
          status: "error",
          field: "contact.firstName",
          message: "Enter a first or last name.",
        };
      }

      if (values.contact.email && !emailPattern.test(values.contact.email)) {
        return {
          status: "error",
          field: "contact.email",
          message: "Enter a valid email address.",
        };
      }

      payload = contactPayload(values.contact);
      break;
    case "email":
      if (!emailPattern.test(values.email.to)) {
        return {
          status: "error",
          field: "email.to",
          message: "Enter a valid recipient email address.",
        };
      }

      payload = emailPayload(values.email);
      break;
    case "text":
      if (!values.text.trim()) {
        return {
          status: "error",
          field: "text",
          message: "Enter some text to generate a QR code.",
        };
      }

      payload = values.text;
      break;
  }

  if (new TextEncoder().encode(payload).length > 2000) {
    return {
      status: "error",
      message:
        "This content is too long. Use 2,000 UTF-8 bytes or fewer; emoji and some characters use more than one byte.",
    };
  }

  return { status: "success", output: payload };
}

export function validateQrForm({
  value,
  isFieldBlurred = () => true,
}: {
  value: QrFormValues;
  isFieldBlurred?: (field: QrField) => boolean;
}): { form?: string; fields: Partial<Record<QrField, string>> } | undefined {
  const result = prepareQrPayload(value);

  if (result.status === "error") {
    if (result.field) {
      if (isFieldBlurred(result.field)) {
        return { fields: { [result.field]: result.message } };
      }
      return;
    }

    return { form: result.message, fields: {} };
  }
}
