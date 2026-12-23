import assert from "node:assert/strict";
import { test } from "node:test";
import { emailPayload, emptyEmail } from "./email.ts";

test("Email can contain just a recipient", () => {
  assert.equal(
    emailPayload({ ...emptyEmail, to: "name@example.com" }),
    "mailto:name@example.com",
  );
});

test("Email encodes reserved characters, Unicode and message line breaks", () => {
  assert.equal(
    emailPayload({
      to: "name+qr@example.com",
      subject: "Coffee & tea?",
      body: "Café\nHello #1",
    }),
    "mailto:name%2Bqr@example.com?subject=Coffee%20%26%20tea%3F&body=Caf%C3%A9%0D%0AHello%20%231",
  );
});
