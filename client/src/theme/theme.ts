import { createTheme, alpha } from '@mui/material/styles';

// The same look as Compass: Tailwind orange as the main colour, off-white neutrals in light
// mode and the exact swap in dark mode, never pure #fff or #000, and near-black text on orange.

/** Tailwind's orange scale, for hover states and charts. */
export const orange = {
  50: '#fff7ed',
  100: '#ffedd5',
  200: '#fed7aa',
  300: '#fdba74',
  400: '#fb923c',
  500: '#f97316',
  600: '#ea580c',
  700: '#c2410c',
  800: '#9a3412',
  900: '#7c2d12',
  950: '#431407',
} as const;

/** Tailwind's neutral scale. */
export const neutral = {
  50: '#fafafa',
  100: '#f5f5f5',
  200: '#e5e5e5',
  300: '#d4d4d4',
  400: '#a3a3a3',
  500: '#737373',
  600: '#525252',
  700: '#404040',
  800: '#262626',
  900: '#171717',
  950: '#0a0a0a',
} as const;

const primary = {
  main: orange[500],
  light: orange[400],
  dark: orange[600],
  contrastText: neutral[950],
};

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: {
    light: {
      palette: {
        primary,
        secondary: { main: neutral[900], contrastText: neutral[50] },
        error: { main: '#dc2626', contrastText: neutral[50] },
        warning: { main: '#f59e0b', contrastText: neutral[950] },
        success: { main: '#16a34a', contrastText: neutral[50] },
        info: { main: '#0284c7', contrastText: neutral[50] },
        common: { black: neutral[950], white: neutral[50] },
        background: { default: neutral[100], paper: neutral[50] },
        text: { primary: neutral[950], secondary: neutral[600], disabled: neutral[400] },
        divider: neutral[200],
        grey: neutral,
      },
    },
    dark: {
      palette: {
        primary,
        secondary: { main: neutral[100], contrastText: neutral[950] },
        error: { main: '#f87171', contrastText: neutral[950] },
        warning: { main: '#fbbf24', contrastText: neutral[950] },
        success: { main: '#4ade80', contrastText: neutral[950] },
        info: { main: '#38bdf8', contrastText: neutral[950] },
        common: { black: neutral[950], white: neutral[50] },
        background: { default: neutral[950], paper: neutral[900] },
        text: { primary: neutral[100], secondary: neutral[400], disabled: neutral[600] },
        divider: neutral[800],
        grey: neutral,
      },
    },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: '"Geist", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.03em' },
    h2: { fontWeight: 700, letterSpacing: '-0.03em' },
    h3: { fontWeight: 700, letterSpacing: '-0.02em' },
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 600, letterSpacing: '-0.01em' },
    h6: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
    overline: { fontWeight: 600, letterSpacing: '0.08em' },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10 },
        sizeLarge: { paddingBlock: 10 },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundColor: alpha(theme.palette.background.default, 0.85),
          backdropFilter: 'blur(10px)',
          // theme.vars holds the CSS variables, which follow the light/dark scheme.
          borderBottom: `1px solid ${theme.vars.palette.divider}`,
          ...theme.applyStyles('dark', {
            backgroundColor: alpha(neutral[950], 0.85),
          }),
        }),
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 500 } },
    },
    MuiTableCell: {
      styleOverrides: {
        head: ({ theme }) => ({ fontWeight: 600, color: theme.vars.palette.text.secondary }),
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 14 } },
    },
    MuiLink: {
      defaultProps: { underline: 'hover' },
    },
  },
});
