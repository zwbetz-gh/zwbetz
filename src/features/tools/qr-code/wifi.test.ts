import assert from "node:assert/strict";
import { test } from "node:test";
import { wifiPayload } from "./wifi.ts";

test("Wi-Fi credentials escape delimiters and preserve Unicode and spaces", () => {
  assert.equal(
    wifiPayload({
      ssid: 'Home;,:"\\ 🌎',
      password: ' secret;,:"\\ ',
      security: "WPA",
      hidden: true,
    }),
    'WIFI:T:WPA;S:Home\\;\\,\\:\\"\\\\ 🌎;P: secret\\;\\,\\:\\"\\\\ ;H:true;;',
  );
});

test("Open Wi-Fi omits any previous password", () => {
  assert.equal(
    wifiPayload({
      ssid: "Guests",
      password: "old secret",
      security: "nopass",
      hidden: false,
    }),
    "WIFI:T:nopass;S:Guests;H:false;;",
  );
});

test("WEP uses its own security type", () => {
  assert.equal(
    wifiPayload({
      ssid: "Legacy",
      password: "12345",
      security: "WEP",
      hidden: false,
    }),
    "WIFI:T:WEP;S:Legacy;P:12345;H:false;;",
  );
});
