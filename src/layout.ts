export type CalculatorLayout = {
  frameWidth: number;
  padX: number;
  verticalPad: number;
  gap: number;
  button: number;
  displayMin: number;
  displayGap: number;
  themeRow: number;
  displaySize: number;
  keyFont: number;
  signLabel: string;
};

export function computeLayout(width: number, height: number, digits = 1): CalculatorLayout {
  const safeW = Math.max(width, 120);
  const safeH = Math.max(height, 120);
  const watch = safeW < 280 || safeH < 300;
  const mobile = !watch && safeW < 700;
  const tablet = !watch && !mobile && safeW < 1100;

  const padX = watch ? 6 : mobile ? 16 : tablet ? 28 : 36;
  const verticalPad = watch ? 6 : mobile ? 16 : 24;
  const gap = watch ? 4 : mobile ? 10 : tablet ? 14 : 16;

  let frameWidth = safeW;
  if (!watch && !mobile) {
    const cap = tablet ? 680 : 760;
    frameWidth = Math.min(safeW, Math.max(460, Math.min(cap, safeH * 0.8)));
  }

  const innerW = Math.max(48, frameWidth - padX * 2);
  const displayMin = watch
    ? Math.max(24, Math.min(44, safeH * 0.16))
    : Math.max(56, Math.min(mobile ? 120 : 170, safeH * 0.2));
  const displayGap = watch ? 6 : 12;
  const themeRow = watch ? 22 : mobile ? 30 : 34;

  const chrome = verticalPad * 2 + displayMin + displayGap + themeRow;
  let button = (innerW - gap * 3) / 4;
  const maxPad = Math.max(48, safeH - chrome);
  if (button * 5 + gap * 4 > maxPad) {
    button = (maxPad - gap * 4) / 5;
  }
  button = Math.floor(button);
  if (button * 5 + gap * 4 + chrome > safeH) {
    button = Math.floor((safeH - chrome - gap * 4) / 5);
  }
  button = Math.max(14, button);

  const longest = digits > 10 ? 0.5 : digits > 7 ? 0.72 : 1;
  const displaySize = Math.max(12, Math.round(Math.min(frameWidth * 0.16, displayMin * 0.72) * longest));
  const keyFont = Math.max(9, Math.min(Math.round(button * 0.4), button - 6));

  return {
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
    signLabel: button < 56 ? "±" : "+/−",
  };
}
