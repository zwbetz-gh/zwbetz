import type { FileRoutesByTo } from "#/routeTree.gen";
import type { ToolMetadata } from "./metadata";

export const tools = {
  base64: {
    to: "/tools/base64",
    title: "Base64 Tool",
    description: "Encode and decode text with input and output side by side.",
    keywords: ["encoder", "decoder", "unicode"],
  },
  "config-converter": {
    to: "/tools/config-converter",
    title: "Config Converter",
    description: "Convert config between YAML, TOML, and JSON.",
    keywords: ["configuration", "yml"],
  },
  "qr-code": {
    to: "/tools/qr-code",
    title: "QR Code Generator",
    description:
      "Turn text, a URL, or Wi-Fi details into a QR code and download it as a PNG.",
    keywords: ["wifi", "wireless", "barcode"],
  },
} satisfies Record<
  string,
  ToolMetadata & {
    to: Extract<keyof FileRoutesByTo, `/tools/${string}`>;
    keywords: string[];
  }
>;
