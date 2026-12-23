import assert from "node:assert/strict";
import { test } from "node:test";
import { contactPayload, emptyContact } from "./contact.ts";

test("Contacts produce a vCard with structured and formatted names", () => {
  assert.equal(
    contactPayload({ ...emptyContact, firstName: " Jane ", lastName: "Doe" }),
    "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Doe;Jane;;;\r\nFN:Jane Doe\r\nEND:VCARD\r\n",
  );
});

test("Contacts escape special characters and include optional details", () => {
  assert.equal(
    contactPayload({
      firstName: "José",
      lastName: "Doe; Jr.,",
      company: "Acme\\Co\nOffice",
      phone: "+1 555 123 4567",
      email: "jose@example.com",
    }),
    "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Doe\\; Jr.\\,;José;;;\r\nFN:José Doe\\; Jr.\\,\r\nORG:Acme\\\\Co\\nOffice\r\nTEL:+1 555 123 4567\r\nEMAIL:jose@example.com\r\nEND:VCARD\r\n",
  );
});
