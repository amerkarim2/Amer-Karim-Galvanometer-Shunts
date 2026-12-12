import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const S = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("the voltage across the coil at full scale", () => {
  close(S.fullScaleVoltage(1e-3, 100), 0.1);
  close(S.fullScaleVoltage(2e-3, 50), 0.1);
});

test("the shunt for a one amp ammeter from a one milliamp meter", () => {
  const r = S.shuntResistance(1e-3, 100, 1);
  close(r, 0.1 / 0.999, 1e-12);
  assert.ok(r > 0.1 && r < 0.101, "a hair over a tenth of an ohm");
});

test("the shunt carries the rest of the current, so the coil still sees full scale", () => {
  close(S.currentThroughCoil(1e-3, 100, 1), 1e-3, 1e-9);
  const rs = S.shuntResistance(1e-3, 100, 1);
  close(S.readingFor(1e-3, 100, rs, 1), 1, 1e-9);
  close(S.readingFor(1e-3, 100, rs, 0.5), 0.5, 1e-9);
  close(S.readingFor(1e-3, 100, rs, 0.25), 0.25, 1e-9);
});

test("the ammeter resistance is the shunt in parallel with the coil", () => {
  close(S.ammeterResistance(1e-3, 100, 1), 0.1, 1e-3);
});

test("the multiplier for a ten volt voltmeter, and its resistance", () => {
  close(S.multiplierResistance(1e-3, 100, 10), 9900, 1e-12);
  close(S.voltmeterResistance(1e-3, 100, 10), 10000, 1e-12);
});

test("the whole conversion as one answer", () => {
  const a = S.ammeter(1e-3, 100, 1);
  assert.equal(a.kind, "ammeter");
  assert.equal(a.range, 1);
  close(a.resistance, 0.1, 1e-3);
  const v = S.voltmeter(1e-3, 100, 10);
  assert.equal(v.kind, "voltmeter");
  assert.equal(v.multiplier, 9900);
  assert.equal(v.resistance, 10000);
  assert.equal(v.fullScaleVoltage.toFixed(2), "0.10");
});

test("what is refused", () => {
  assert.throws(() => S.shuntResistance(1e-3, 100, 1e-3), /أكبر من تيار الانحراف/);
  assert.throws(() => S.shuntResistance(1e-3, 100, 0.5e-3), /أكبر من تيار الانحراف/);
  assert.throws(() => S.multiplierResistance(1e-3, 100, 0.05), /أكبر من جهد الانحراف/);
  assert.throws(() => S.shuntResistance(0, 100, 1), /تيار الانحراف الكامل/);
  assert.throws(() => S.shuntResistance(1e-3, -5, 1), /مقاومة الجلفانومتر/);
  assert.throws(() => S.ammeter(1e-3, 100, 0), /التيار المطلوب/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.GalvanometerShunts, "object");
  assert.ok(Math.abs(context.GalvanometerShunts.multiplierResistance(1e-3, 100, 10) - 9900) < 1e-6);
});