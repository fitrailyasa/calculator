export type Operator = "+" | "−" | "×" | "÷";

export type CalcState = {
  display: string;
  stored: number | null;
  operator: Operator | null;
  fresh: boolean;
  error: boolean;
  repeatOperand: number | null;
};

export const initialState: CalcState = {
  display: "0",
  stored: null,
  operator: null,
  fresh: true,
  error: false,
  repeatOperand: null,
};

const MAX_DIGITS = 12;

function compute(left: number, operator: Operator, right: number): number {
  switch (operator) {
    case "+":
      return left + right;
    case "−":
      return left - right;
    case "×":
      return left * right;
    case "÷":
      return right === 0 ? Number.NaN : left / right;
  }
}

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "Error";
  const absolute = Math.abs(value);
  if (absolute !== 0 && (absolute >= 1e12 || absolute < 1e-8)) {
    return value.toExponential(6).replace(/\.?0+e/, "e");
  }
  const text = String(Number(value.toPrecision(12)));
  if (text.replace("-", "").replace(".", "").length > MAX_DIGITS) {
    return value.toExponential(6).replace(/\.?0+e/, "e");
  }
  return text;
}

function resetIfError(state: CalcState): CalcState {
  return state.error ? initialState : state;
}

export function inputDigit(state: CalcState, digit: string): CalcState {
  const current = resetIfError(state);
  if (current.fresh || current.display === "0" || current.display === "-0") {
    return {
      ...current,
      display: current.display.startsWith("-") && current.display !== "-0" ? `-${digit}` : digit,
      fresh: false,
      error: false,
      repeatOperand: null,
    };
  }
  const digits = current.display.replace("-", "").replace(".", "");
  if (digits.length >= MAX_DIGITS) return current;
  return { ...current, display: current.display + digit };
}

export function inputDot(state: CalcState): CalcState {
  const current = resetIfError(state);
  if (current.fresh) {
    return { ...current, display: "0.", fresh: false, error: false, repeatOperand: null };
  }
  if (current.display.includes(".")) return current;
  return { ...current, display: `${current.display}.` };
}

export function chooseOperator(state: CalcState, operator: Operator): CalcState {
  if (state.error) {
    return { ...initialState, operator, fresh: true };
  }
  const current = Number(state.display);
  if (state.operator && state.stored !== null && !state.fresh) {
    const result = compute(state.stored, state.operator, current);
    if (!Number.isFinite(result)) {
      return { ...initialState, display: "Error", error: true };
    }
    return {
      display: formatNumber(result),
      stored: result,
      operator,
      fresh: true,
      error: false,
      repeatOperand: null,
    };
  }
  return {
    ...state,
    stored: current,
    operator,
    fresh: true,
    repeatOperand: null,
  };
}

export function equals(state: CalcState): CalcState {
  if (state.error || state.operator === null || state.stored === null) return state;
  const current =
    state.fresh && state.repeatOperand !== null ? state.repeatOperand : Number(state.display);
  const result = compute(state.stored, state.operator, current);
  if (!Number.isFinite(result)) {
    return { ...initialState, display: "Error", error: true };
  }
  return {
    display: formatNumber(result),
    stored: result,
    operator: state.operator,
    fresh: true,
    error: false,
    repeatOperand: current,
  };
}

export function toggleSign(state: CalcState): CalcState {
  if (state.error) return initialState;
  if (state.display === "0") return state;
  if (state.display.startsWith("-")) {
    return { ...state, display: state.display.slice(1), fresh: false };
  }
  return { ...state, display: `-${state.display}`, fresh: false };
}

export function percent(state: CalcState): CalcState {
  if (state.error) return initialState;
  const value = Number(state.display) / 100;
  return { ...state, display: formatNumber(value), fresh: false, repeatOperand: null };
}

export function clearAll(): CalcState {
  return initialState;
}
