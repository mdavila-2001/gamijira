export interface ChartThemeTokens {
  textSecondary: string;
  textTertiary: string;
  borderSubtle: string;
  bgElevated: string;
  borderDefault: string;
  accent: string;
  success: string;
  warning: string;
  info: string;
  fontSans: string;
}

function readToken(style: CSSStyleDeclaration | null, name: string, fallback: string): string {
  const val = style?.getPropertyValue(name)?.trim();
  return val || fallback;
}

export function resolveChartTheme(): ChartThemeTokens {
  const style =
    typeof document !== 'undefined' && document.documentElement
      ? getComputedStyle(document.documentElement)
      : null;

  return {
    textSecondary: readToken(style, '--text-secondary', 'rgb(160, 160, 168)'),
    textTertiary: readToken(style, '--text-tertiary', 'rgb(107, 107, 116)'),
    borderSubtle: readToken(style, '--border-subtle', 'rgb(31, 32, 36)'),
    bgElevated: readToken(style, '--bg-elevated', 'rgb(23, 24, 27)'),
    borderDefault: readToken(style, '--border-default', 'rgb(42, 43, 49)'),
    accent: readToken(style, '--accent', 'rgb(110, 121, 214)'),
    success: readToken(style, '--success', 'rgb(63, 185, 127)'),
    warning: readToken(style, '--warning', 'rgb(217, 161, 58)'),
    info: readToken(style, '--info', 'rgb(78, 161, 211)'),
    fontSans: readToken(style, '--font-sans', 'Inter, sans-serif'),
  };
}
