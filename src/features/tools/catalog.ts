import type { FileRoutesByTo } from "#/routeTree.gen";
import type { ToolMetadata } from "./metadata";

export const tools = {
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
