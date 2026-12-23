import { QrCode, type LucideIcon } from "lucide-react";
import type { FileRoutesByTo } from "#/routeTree.gen";
import type { ToolMetadata } from "./metadata";

export const tools = {
  "qr-code": {
    to: "/tools/qr-code",
    title: "QR Code Generator",
    description:
      "Create custom QR codes for links, text, Wi-Fi, and more. Download as PNG or SVG.",
    keywords: ["wifi", "wireless", "barcode", "vcard", "mailto"],
    Icon: QrCode,
  },
} satisfies Record<
  string,
  ToolMetadata & {
    to: Extract<keyof FileRoutesByTo, `/tools/${string}`>;
    keywords: string[];
    Icon: LucideIcon;
  }
>;
