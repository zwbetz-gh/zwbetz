import { Moon, QrCode, Trophy, type LucideIcon } from "lucide-react";
import type { FileRoutesByTo } from "#/routeTree.gen";
import type { ToolMetadata } from "./metadata";

export const tools = {
  "playoff-bracket": {
    to: "/tools/playoff-bracket",
    title: "Playoff Bracket Maker",
    description:
      "Make a blank single-elimination bracket to print and fill in by hand.",
    keywords: ["tournament", "seed", "bye", "printable", "template"],
    Icon: Trophy,
  },
  "qr-code": {
    to: "/tools/qr-code",
    title: "QR Code Generator",
    description:
      "Create custom QR codes for links, text, Wi-Fi, and more. Download as PNG or SVG.",
    keywords: ["wifi", "wireless", "barcode", "vcard", "mailto"],
    Icon: QrCode,
  },
  "sound-machine": {
    to: "/tools/sound-machine",
    title: "Sound Machine",
    description:
      "Play looping white noise, pink noise, brown noise, fan sounds, and rain.",
    keywords: [
      "white noise",
      "pink noise",
      "brown noise",
      "rain",
      "fan",
      "sleep",
    ],
    Icon: Moon,
  },
} satisfies Record<
  string,
  ToolMetadata & {
    to: Extract<keyof FileRoutesByTo, `/tools/${string}`>;
    keywords: string[];
    Icon: LucideIcon;
  }
>;
