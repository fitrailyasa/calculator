import Constants from "expo-constants";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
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
} from "./src/main";
import { computeLayout } from "./src/layout";
import { readTheme, withAccent, type ThemeName, webStorage, writeTheme } from "./src/theme";
import { ErrorBoundary } from "./ErrorBoundary";

function accentColor(): string {
  const value = Constants.expoConfig?.extra?.accentColor;
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#0a84ff";
}

const appThemes = withAccent(accentColor());

function themeStorageKey(): string {
  const value = Constants.expoConfig?.extra?.themeStorageKey;
  return typeof value === "string" && value.length > 0 ? value : "app-theme";
}

type Key =
  | { id: string; label: string; action: "digit" | "dot" | "clear" | "sign" | "percent" | "equals"; span?: number }
  | { id: string; label: Operator; action: "operator" };

const rows: Key[][] = [
  [
    { id: "clear", label: "AC", action: "clear" },
    { id: "sign", label: "+/−", action: "sign" },
    { id: "percent", label: "%", action: "percent" },
    { id: "divide", label: "÷", action: "operator" },
  ],
  [
    { id: "7", label: "7", action: "digit" },
    { id: "8", label: "8", action: "digit" },
    { id: "9", label: "9", action: "digit" },
    { id: "multiply", label: "×", action: "operator" },
  ],
  [
    { id: "4", label: "4", action: "digit" },
    { id: "5", label: "5", action: "digit" },
    { id: "6", label: "6", action: "digit" },
    { id: "minus", label: "−", action: "operator" },
  ],
  [
    { id: "1", label: "1", action: "digit" },
    { id: "2", label: "2", action: "digit" },
    { id: "3", label: "3", action: "digit" },
    { id: "plus", label: "+", action: "operator" },
  ],
  [
    { id: "0", label: "0", action: "digit", span: 2 },
    { id: "dot", label: ".", action: "dot" },
    { id: "equals", label: "=", action: "equals" },
  ],
];

function reduceKey(state: CalcState, key: Key): CalcState {
  switch (key.action) {
    case "digit":
      return inputDigit(state, key.label);
    case "dot":
      return inputDot(state);
    case "operator":
      return chooseOperator(state, key.label);
    case "equals":
      return equals(state);
    case "clear":
      return clearAll();
    case "sign":
      return toggleSign(state);
    case "percent":
      return percent(state);
  }
}

function SunIcon({ size, color }: { size: number; color: string }) {
  const core = size * 0.36;
  const rayW = Math.max(1.5, size * 0.08);
  const rayH = size * 0.18;
  const orbit = size * 0.36;
  return (
    <View style={{ width: size, height: size }}>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index * Math.PI) / 4;
        const cx = size / 2 + Math.cos(angle) * orbit;
        const cy = size / 2 + Math.sin(angle) * orbit;
        return (
          <View
            key={index}
            style={{
              position: "absolute",
              width: rayW,
              height: rayH,
              borderRadius: rayW,
              backgroundColor: color,
              left: cx - rayW / 2,
              top: cy - rayH / 2,
              transform: [{ rotate: `${index * 45 + 90}deg` }],
            }}
          />
        );
      })}
      <View
        style={{
          position: "absolute",
          width: core,
          height: core,
          borderRadius: core / 2,
          backgroundColor: color,
          left: (size - core) / 2,
          top: (size - core) / 2,
        }}
      />
    </View>
  );
}

function MoonIcon({ size, color, cut }: { size: number; color: string; cut: string }) {
  const disc = size * 0.7;
  const hole = disc * 0.78;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <View style={{ width: disc, height: disc, borderRadius: disc / 2, backgroundColor: color, overflow: "hidden" }}>
        <View
          style={{
            position: "absolute",
            width: hole,
            height: hole,
            borderRadius: hole / 2,
            backgroundColor: cut,
            left: disc * 0.36,
            top: (disc - hole) / 2,
          }}
        />
      </View>
    </View>
  );
}

function keyColors(theme: ThemeName, key: Key, selected: boolean) {
  const palette = appThemes[theme];
  if (selected) return { backgroundColor: palette.selected, color: palette.selectedText };
  if (key.action === "operator" || key.action === "equals") {
    return { backgroundColor: palette.operator, color: palette.operatorText };
  }
  if (key.action === "digit" || key.action === "dot") {
    return { backgroundColor: palette.digit, color: palette.digitText };
  }
  return { backgroundColor: palette.function, color: palette.functionText };
}

function CalculatorScreen() {
  const [state, setState] = useState<CalcState>(initialState);
  const [theme, setTheme] = useState<ThemeName>(() => readTheme(webStorage(), themeStorageKey()));
  const { width, height } = useWindowDimensions();
  const palette = appThemes[theme];

  const chooseTheme = (next: ThemeName) => {
    setTheme(next);
    writeTheme(webStorage(), next, themeStorageKey());
  };

  useEffect(() => {
    if (Platform.OS !== "web") return;
    document.documentElement.style.background = palette.background;
    document.body.style.background = palette.background;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palette.background);
  }, [palette.background]);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const onKey = (event: Event) => {
      const key = (event as KeyboardEvent).key;
      if (/^[0-9]$/.test(key)) setState((current) => inputDigit(current, key));
      else if (key === "." || key === ",") setState((current) => inputDot(current));
      else if (key === "+") setState((current) => chooseOperator(current, "+"));
      else if (key === "-") setState((current) => chooseOperator(current, "−"));
      else if (key === "*" || key === "x" || key === "X") setState((current) => chooseOperator(current, "×"));
      else if (key === "/") setState((current) => chooseOperator(current, "÷"));
      else if (key === "Enter" || key === "=") {
        event.preventDefault();
        setState((current) => equals(current));
      } else if (key === "Escape") setState(clearAll());
      else if (key === "%") setState((current) => percent(current));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const layout = computeLayout(width, height, state.display.replace("-", "").length);
  const {
    frameWidth,
    padX,
    verticalPad,
    gap,
    button,
    displayMin,
    displayGap,
    themeRow,
    displaySize,
    keyFont,
    signLabel,
  } = layout;
  const padWidth = button * 4 + gap * 3;
  const nextTheme = theme === "dark" ? "light" : "dark";

  return (
    <View style={[styles.page, Platform.OS === "web" ? styles.webPage : null, { backgroundColor: palette.background }]}>
      <View
        style={[
          styles.screen,
          {
            paddingHorizontal: padX,
            paddingTop: verticalPad,
            paddingBottom: verticalPad,
            maxWidth: frameWidth,
            backgroundColor: palette.background,
          },
        ]}
      >
        <StatusBar style={palette.statusBar} />
        <View style={[styles.column, { width: padWidth, gap: displayGap }]}>
        <View style={styles.top}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={theme === "dark" ? "Dark mode" : "Light mode"}
            onPress={() => chooseTheme(nextTheme)}
            style={({ pressed }) => [
              styles.modeKey,
              {
                width: themeRow,
                height: themeRow,
                backgroundColor: theme === "dark" ? palette.toggleTrack : "#ffffff",
                borderWidth: theme === "light" ? 1 : 0,
                borderColor: palette.function,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            {theme === "dark" ? (
              <MoonIcon size={themeRow - 8} color="#f2f2f7" cut={palette.toggleTrack} />
            ) : (
              <SunIcon size={themeRow - 8} color={accentColor()} />
            )}
          </Pressable>
          <View style={[styles.displayWrap, { minHeight: displayMin }]}>
            <Text
              style={[styles.display, { fontSize: displaySize, color: palette.display, width: padWidth }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {state.display}
            </Text>
          </View>
        </View>
        <View style={[styles.pad, { gap, width: padWidth }]}>
          {rows.map((row) => (
            <View key={row.map((key) => key.id).join("-")} style={[styles.row, { gap }]}>
              {row.map((key) => {
                const span = "span" in key && key.span === 2 ? 2 : 1;
                const selected = key.action === "operator" && state.fresh && state.operator === key.label;
                const colors = keyColors(theme, key, selected);
                const keyWidth = button * span + gap * (span - 1);
                return (
                  <Pressable
                    key={key.id}
                    accessibilityRole="button"
                    accessibilityLabel={key.label}
                    onPress={() => setState((current) => reduceKey(current, key))}
                    style={({ pressed }) => [
                      styles.key,
                      {
                        width: keyWidth,
                        height: button,
                        backgroundColor: colors.backgroundColor,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.keyText,
                        {
                          width: keyWidth,
                          height: button,
                          lineHeight: button,
                          fontSize: keyFont,
                          color: colors.color,
                        },
                      ]}
                    >
                      {key.id === "sign" ? signLabel : key.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    width: "100%",
    alignItems: "center",
  },
  webPage: {
    minHeight: "100dvh" as unknown as number,
    height: "100dvh" as unknown as number,
  },
  screen: {
    flex: 1,
    width: "100%",
    justifyContent: "flex-end",
  },
  column: {
    alignSelf: "center",
    flex: 1,
    maxWidth: "100%",
  },
  top: {
    flex: 1,
    width: "100%",
  },
  modeKey: {
    alignSelf: "flex-start",
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  displayWrap: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    width: "100%",
  },
  display: {
    fontWeight: "300",
    textAlign: "right",
  },
  pad: {
    alignSelf: "center",
  },
  row: {
    flexDirection: "row",
  },
  key: {
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  keyText: {
    fontWeight: "400",
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
  },
});

export default function App() {
  return (
    <ErrorBoundary>
      <CalculatorScreen />
    </ErrorBoundary>
  );
}
