import { encode } from "uqr";
import type { ToolResult } from "../result";
import type { QrFormValues } from "./form";

export const maxPngSize = 2048;

export type QrMatrix = ReturnType<typeof encode>;

type QrImage = {
  output: string;
  svg: string;
  moduleCount: number;
  exportSize: number;
};

export type QrResult =
  | Exclude<ToolResult, { status: "success" }>
  | ({ status: "success" } & QrImage)
  | { status: "updating"; previous?: QrImage };

export function encodeQr({
  payload,
  errorCorrection,
  margin,
}: Pick<QrFormValues, "errorCorrection" | "margin"> & {
  payload: string;
}): QrMatrix {
  return encode(payload, { ecc: errorCorrection, border: Number(margin) });
}

function renderQrSvg({
  qr,
  foreground,
  background,
}: Pick<QrFormValues, "foreground" | "background"> & {
  qr: QrMatrix;
}): string {
  const { data, size } = qr;
  const paths: string[] = [];

  for (const [y, row] of data.entries()) {
    for (const [x, dark] of row.entries()) {
      if (dark) {
        paths.push(`M${x} ${y}h1v1h-1z`);
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="${background}"/><path fill="${foreground}" d="${paths.join("")}"/></svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function renderQrImage({
  qr,
  foreground,
  background,
  pngScale,
  svg,
}: Pick<QrFormValues, "foreground" | "background" | "pngScale"> & {
  qr: QrMatrix;
  svg?: string;
}): QrImage {
  const { data, size } = qr;
  const scale = Math.min(pngScale, Math.floor(maxPngSize / size));
  const canvas = document.createElement("canvas");

  canvas.width = canvas.height = size * scale;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Canvas is unavailable");
  }

  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = foreground;

  for (const [y, row] of data.entries()) {
    for (const [x, dark] of row.entries()) {
      if (dark) {
        context.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }

  return {
    output: canvas.toDataURL("image/png"),
    svg: svg ?? renderQrSvg({ qr, foreground, background }),
    moduleCount: size,
    exportSize: canvas.width,
  };
}
