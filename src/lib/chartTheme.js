/**
 * Shared recharts theming driven by design tokens. Reads the resolved CSS
 * variable values so charts adapt to light/dark automatically.
 */
export function readToken(name, fallback = '') {
  if (typeof window === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name);
  return v ? v.trim() : fallback;
}

export function getChartTheme() {
  return {
    grid: readToken('--border', '#e2e8f0'),
    axis: readToken('--muted-foreground', '#64748b'),
    surface: readToken('--surface', '#ffffff'),
    foreground: readToken('--foreground', '#0f172a'),
    primary: readToken('--primary', '#2563eb'),
    success: readToken('--success', '#059669'),
    warning: readToken('--warning', '#d97706'),
    danger: readToken('--danger', '#e11d48'),
  };
}

/** Series palette: brand + status colors only. */
export function chartSeries() {
  const t = getChartTheme();
  return [t.primary, t.success, t.warning, t.danger];
}

/** Tooltip style object for recharts <Tooltip contentStyle=...>. */
export function tooltipStyle() {
  const t = getChartTheme();
  return {
    background: t.surface,
    border: `1px solid ${t.grid}`,
    borderRadius: '12px',
    color: t.foreground,
    boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
    fontSize: '13px',
  };
}
