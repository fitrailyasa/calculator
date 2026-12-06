import assert from "node:assert/strict";
import test from "node:test";
import {
  chooseOperator,
  clearAll,
  equals,
  initialState,
  inputDigit,
  inputDot,
  percent,
  toggleSign,
  type CalcState,
  type Operator,
} from "./main.ts";

function pressDigits(state: CalcState, text: string): CalcState {
  return text.split("").reduce((current, character) => {
    return character === "." ? inputDot(current) : inputDigit(current, character);
  }, state);
}

function evaluate(expression: string): string {
  const tokens = expression.match(/\d+\.?\d*|[+−×÷=]/g) ?? [];
  return tokens.reduce((state, token) => {
    if ("+−×÷".includes(token)) return chooseOperator(state, token as Operator);
    if (token === "=") return equals(state);
    return pressDigits(state, token);
  }, initialState).display;
}

test("adds, multiplies, and divides", () => {
  assert.equal(evaluate("1+2="), "3");
  assert.equal(evaluate("7×8="), "56");
  assert.equal(evaluate("9÷3="), "3");
});

test("runs operations from left to right", () => {
  assert.equal(evaluate("2+3×4="), "20");
});

test("shows an error when dividing by zero", () => {
  const failed = equals(pressDigits(chooseOperator(pressDigits(initialState, "1"), "÷"), "0"));
  assert.equal(failed.display, "Error");
  assert.equal(inputDigit(failed, "5").display, "5");
});

test("repeats the last operation", () => {
  assert.equal(equals(evaluateState("2+3=")).display, "8");
});

test("accepts a decimal and avoids floating point noise", () => {
  assert.equal(evaluate("0.1+0.2="), "0.3");
  assert.equal(inputDot(inputDot(pressDigits(initialState, "1"))).display, "1.");
});

test("toggles the sign and applies percent", () => {
  assert.equal(toggleSign(pressDigits(initialState, "12")).display, "-12");
  assert.equal(percent(pressDigits(initialState, "50")).display, "0.5");
});

test("clears the whole state", () => {
  assert.deepEqual(clearAll(), initialState);
});

function evaluateState(expression: string): CalcState {
  const tokens = expression.match(/\d+\.?\d*|[+−×÷=]/g) ?? [];
  return tokens.reduce((state, token) => {
    if ("+−×÷".includes(token)) return chooseOperator(state, token as Operator);
    if (token === "=") return equals(state);
    return pressDigits(state, token);
  }, initialState);
}
