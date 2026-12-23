import assert from "node:assert/strict";
import { test } from "node:test";
import { prepareQrPayload, qrDefaults, validateQrForm } from "./form.ts";

test("QR validation reports errors for the selected type only", () => {
  assert.deepEqual(validateQrForm({ value: qrDefaults }), {
    fields: { link: "Enter a valid website URL." },
  });
  assert.deepEqual(
    validateQrForm({ value: { ...qrDefaults, mode: "text", text: "  " } }),
    {
      fields: { text: "Enter some text to generate a QR code." },
    },
  );
  assert.deepEqual(
    validateQrForm({
      value: {
        ...qrDefaults,
        mode: "wifi",
        wifi: { ...qrDefaults.wifi, ssid: "Guest" },
      },
    }),
    {
      fields: {
        "wifi.password": "Enter a network password or choose an open network.",
      },
    },
  );
  assert.deepEqual(
    validateQrForm({ value: { ...qrDefaults, mode: "contact" } }),
    {
      fields: { "contact.firstName": "Enter a first or last name." },
    },
  );
  assert.deepEqual(
    validateQrForm({ value: { ...qrDefaults, mode: "email" } }),
    {
      fields: { "email.to": "Enter a valid recipient email address." },
    },
  );
  assert.equal(
    validateQrForm({
      value: {
        ...qrDefaults,
        link: "example.com",
        email: { ...qrDefaults.email, to: "invalid" },
      },
    }),
    undefined,
  );
});

test("QR validation can defer field errors until the field has blurred", () => {
  assert.equal(
    validateQrForm({ value: qrDefaults, isFieldBlurred: () => false }),
    undefined,
  );
  assert.deepEqual(
    validateQrForm({
      value: qrDefaults,
      isFieldBlurred: (field) => field === "link",
    }),
    { fields: { link: "Enter a valid website URL." } },
  );
});

test("Open Wi-Fi omits the password and contact email is optional", () => {
  assert.deepEqual(
    prepareQrPayload({
      ...qrDefaults,
      mode: "wifi",
      wifi: {
        ...qrDefaults.wifi,
        ssid: "Guest",
        security: "nopass",
        password: "old",
      },
    }),
    {
      status: "success",
      output: "WIFI:T:nopass;S:Guest;H:false;;",
    },
  );
  assert.equal(
    validateQrForm({
      value: {
        ...qrDefaults,
        mode: "contact",
        contact: { ...qrDefaults.contact, lastName: "Doe" },
      },
    }),
    undefined,
  );
  assert.deepEqual(
    validateQrForm({
      value: {
        ...qrDefaults,
        mode: "contact",
        contact: { ...qrDefaults.contact, lastName: "Doe", email: "invalid" },
      },
    }),
    {
      fields: { "contact.email": "Enter a valid email address." },
    },
  );
});

test("QR validation measures the encoded UTF-8 payload", () => {
  assert.deepEqual(
    prepareQrPayload({ ...qrDefaults, mode: "text", text: "  Hello\nworld  " }),
    { status: "success", output: "  Hello\nworld  " },
  );
  assert.equal(
    validateQrForm({
      value: { ...qrDefaults, mode: "text", text: "🌎".repeat(500) },
    }),
    undefined,
  );
  const error = validateQrForm({
    value: { ...qrDefaults, mode: "text", text: "🌎".repeat(501) },
  });
  assert.match(error?.form ?? "", /2,000 UTF-8 bytes/);
});
