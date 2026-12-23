function luminance(color: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;

    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

export function hasQrColorContrast({
  foreground,
  background,
}: {
  foreground: string;
  background: string;
}): boolean {
  // Prefer dark modules on a light background for scanner compatibility.
  return (luminance(background) + 0.05) / (luminance(foreground) + 0.05) >= 4.5;
}
