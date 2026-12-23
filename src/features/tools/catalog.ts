import type { FileRoutesByTo } from "#/routeTree.gen";
import type { ToolMetadata } from "./metadata";

export const tools = {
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
