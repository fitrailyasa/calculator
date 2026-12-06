import assert from "node:assert/strict";
import test from "node:test";
import { computeLayout } from "./layout.ts";

const screens = [
  ["watch", 200, 200],
  ["watch-tall", 184, 224],
  ["mobile", 390, 844],
  ["mobile-landscape", 844, 390],
  ["tablet", 820, 1180],
  ["tablet-landscape", 1180, 820],
  ["desktop", 1440, 900],
  ["desktop-large", 1920, 1080],
] as const;

for (const [name, width, height] of screens) {
  test(`${name} layout fits the screen`, () => {
    const layout = computeLayout(width, height, 1);
    const padWidth = layout.button * 4 + layout.gap * 3;
    const padHeight = layout.button * 5 + layout.gap * 4;
    const usedHeight =
      padHeight + layout.displayMin + layout.displayGap + layout.verticalPad * 2 + layout.themeRow;
    assert.ok(layout.frameWidth <= width + 1, `frame ${layout.frameWidth} wider than ${width}`);
    assert.ok(padWidth + layout.padX * 2 <= layout.frameWidth + 1, "buttons wider than the frame");
    assert.ok(usedHeight <= height + 1, `height ${usedHeight} exceeds ${height}`);
    assert.ok(layout.button >= 14);
    assert.ok(layout.keyFont < layout.button);
  });
}

test("desktop buttons are larger than a phone", () => {
  const phone = computeLayout(390, 844);
  const desktop = computeLayout(1440, 900);
  assert.ok(desktop.button > phone.button);
});

test("watch uses the short sign label", () => {
  assert.equal(computeLayout(200, 200).signLabel, "±");
  assert.equal(computeLayout(390, 844).signLabel, "+/−");
});
