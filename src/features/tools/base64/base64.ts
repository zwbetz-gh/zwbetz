export type Base64Action = "encode" | "decode";

export function convertBase64({
  input,
  action,
}: {
  input: string;
  action: Base64Action;
}): string {
  if (action === "encode") {
    const bytes = new TextEncoder().encode(input);
    let binary = "";

    for (const byte of bytes) {
      binary += String.fromCharCode(byte);
    }

    return btoa(binary);
  }

  const binary = atob(input.trim());

  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
    Uint8Array.from(binary, (character) => character.charCodeAt(0)),
  );
}
