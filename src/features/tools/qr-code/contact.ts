export const emptyContact = {
  firstName: "",
  lastName: "",
  company: "",
  phone: "",
  email: "",
};

// vCard 3.0: https://www.rfc-editor.org/rfc/rfc2426.html
export function contactPayload(contact: typeof emptyContact): string {
  const escapeField = (value: string): string =>
    value
      .trim()
      .replace(/[,;\\]/g, "\\$&")
      .replace(/\r\n|\r|\n/g, "\\n");

  const { firstName, lastName, company, phone, email } = contact;
  const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");

  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeField(lastName)};${escapeField(firstName)};;;`,
    `FN:${escapeField(name)}`,
    ...(company.trim() ? [`ORG:${escapeField(company)}`] : []),
    ...(phone.trim() ? [`TEL:${escapeField(phone)}`] : []),
    ...(email.trim() ? [`EMAIL:${escapeField(email)}`] : []),
    "END:VCARD",
    "",
  ].join("\r\n");
}
