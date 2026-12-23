export function linkPayload(input: string): string | null {
  const value = input.trim();

  if (!value || /[\s\\]/u.test(value) || value.startsWith("/")) {
    return null;
  }

  const hasProtocol = /^[a-z][a-z\d+.-]*:\/\//i.test(value);
  const candidate = hasProtocol ? value : `https://${value}`;

  try {
    const url = new URL(candidate);

    if (!hasProtocol && (url.username || url.password)) {
      return null;
    }

    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}
