// Wi-Fi QR payload format: https://github.com/zxing/zxing/wiki/Barcode-Contents#wi-fi-network-config-android-ios-11
export type WifiSecurity = "WPA" | "WEP" | "nopass";

export function wifiPayload({
  ssid,
  password,
  security,
  hidden,
}: {
  ssid: string;
  password: string;
  security: WifiSecurity;
  hidden: boolean;
}): string {
  const escapeField = (value: string): string =>
    value.replace(/[\\;,:"]/g, "\\$&");

  return `WIFI:T:${security};S:${escapeField(ssid)};${security === "nopass" ? "" : `P:${escapeField(password)};`}H:${hidden};;`;
}
