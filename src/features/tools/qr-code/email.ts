export const emptyEmail = { to: "", subject: "", body: "" };

// mailto URI: https://www.rfc-editor.org/rfc/rfc6068.html
export function emailPayload({ to, subject, body }: typeof emptyEmail): string {
  const address = encodeURIComponent(to.trim()).replace("%40", "@");
  const fields = [];

  if (subject) {
    fields.push(
      `subject=${encodeURIComponent(subject.replace(/\r\n|\r|\n/g, " "))}`,
    );
  }

  if (body) {
    fields.push(
      `body=${encodeURIComponent(body.replace(/\r\n|\r|\n/g, "\r\n"))}`,
    );
  }

  return `mailto:${address}${fields.length ? `?${fields.join("&")}` : ""}`;
}
