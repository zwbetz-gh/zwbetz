import assert from "node:assert/strict";
import { test } from "node:test";
import { hasQrColorContrast } from "./colors.ts";
import { qrDefaults } from "./form.ts";

test("QR color contrast prefers dark modules on a light background", () => {
  assert.equal(hasQrColorContrast(qrDefaults), true);
  assert.equal(
    hasQrColorContrast({ foreground: "#123456", background: "#ffeecc" }),
    true,
  );
  assert.equal(
    hasQrColorContrast({ foreground: "#aaaabb", background: "#ffffff" }),
    false,
  );
  assert.equal(
    hasQrColorContrast({ foreground: "#ffffff", background: "#000000" }),
    false,
  );
  assert.equal(
    hasQrColorContrast({ foreground: "#123456", background: "#123456" }),
    false,
  );
});
