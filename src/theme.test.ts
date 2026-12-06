import assert from "node:assert/strict";
import test from "node:test";
import { parseTheme, readTheme, THEME_STORAGE_KEY, writeTheme } from "./theme.ts";

test("missing and unknown values stay on dark", () => {
  assert.equal(parseTheme(null), "dark");
  assert.equal(parseTheme(""), "dark");
  assert.equal(parseTheme("blue"), "dark");
  assert.equal(parseTheme("light"), "light");
});

test("theme is written to and read from storage", () => {
  const saved = new Map<string, string>();
  const storage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => {
      saved.set(key, value);
    },
  };
  assert.equal(readTheme(storage), "dark");
  writeTheme(storage, "light");
  assert.equal(saved.get(THEME_STORAGE_KEY), "light");
  assert.equal(readTheme(storage), "light");
  writeTheme(storage, "dark");
  assert.equal(readTheme(storage), "dark");
});

test("storage failures fall back to dark and do not throw", () => {
  const storage = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
  };
  assert.equal(readTheme(storage), "dark");
  assert.doesNotThrow(() => writeTheme(storage, "light"));
  assert.equal(readTheme(null), "dark");
});
