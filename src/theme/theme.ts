'use client'
import { createTheme, ThemeOptions } from '@mui/material/styles'
import { Roboto, Playfair_Display } from 'next/font/google'

const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
})

const playfairDisplay = Playfair_Display({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
})

// Library-themed color palette
const colors = {
  deepBlue: {
    50: '#e3f2fd',
    100: '#bbdefb',
    200: '#90caf9',
    300: '#64b5f6',
    400: '#42a5f5',
    500: '#1976d2', // Primary deep blue
    600: '#1565c0',
    700: '#0d47a1',
    800: '#0a3d91',
    900: '#063281',
  },
  warmBeige: {
    50: '#fdf8f3',
    100: '#f9ede0',
    200: '#f4dcc6',
    300: '#efc49e',
    400: '#e8a870',
    500: '#d4956b', // Primary warm beige
    600: '#c17d4f',
    700: '#a66640',
    800: '#8b5536',
    900: '#74472e',
  },
  forestGreen: {
    50: '#e8f5e8',
    100: '#c8e6c8',
    200: '#a5d6a5',
    300: '#81c784',
    400: '#66bb6a',
    500: '#4caf50', // Primary forest green
    600: '#43a047',
    700: '#388e3c',
    800: '#2e7d32',
    900: '#1b5e20',
  },
}

const getDesignTokens = (mode: 'light' | 'dark'): ThemeOptions => ({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
          // Light mode colors
          primary: {
            main: colors.deepBlue[500],
            light: colors.deepBlue[300],
            dark: colors.deepBlue[700],
            contrastText: '#ffffff',
          },
          secondary: {
            main: colors.forestGreen[500],
            light: colors.forestGreen[300],
            dark: colors.forestGreen[700],
            contrastText: '#ffffff',
          },
          background: {
            default: '#fafafa',
            paper: '#ffffff',
          },
          text: {
            primary: '#1a1a1a',
            secondary: '#666666',
          },
          info: {
            main: colors.warmBeige[500],
            light: colors.warmBeige[300],
            dark: colors.warmBeige[700],
          },
        }
      : {
          // Dark mode colors
          primary: {
            main: colors.deepBlue[400],
            light: colors.deepBlue[200],
            dark: colors.deepBlue[600],
            contrastText: '#ffffff',
          },
          secondary: {
            main: colors.forestGreen[400],
            light: colors.forestGreen[200],
            dark: colors.forestGreen[600],
            contrastText: '#ffffff',
          },
          background: {
            default: '#121212',
            paper: '#1e1e1e',
          },
          text: {
            primary: '#ffffff',
            secondary: '#b3b3b3',
          },
          info: {
            main: colors.warmBeige[400],
            light: colors.warmBeige[200],
            dark: colors.warmBeige[600],
          },
        }),
  },
  typography: {
    fontFamily: roboto.style.fontFamily,
    h1: {
      fontFamily: playfairDisplay.style.fontFamily,
      fontWeight: 700,
      fontSize: '2.5rem',
      lineHeight: 1.2,
      letterSpacing: '-0.01562em',
    },
    h2: {
      fontFamily: playfairDisplay.style.fontFamily,
      fontWeight: 600,
      fontSize: '2rem',
      lineHeight: 1.3,
      letterSpacing: '-0.00833em',
    },
    h3: {
      fontFamily: playfairDisplay.style.fontFamily,
      fontWeight: 600,
      fontSize: '1.75rem',
      lineHeight: 1.4,
      letterSpacing: '0em',
    },
    h4: {
      fontFamily: playfairDisplay.style.fontFamily,
      fontWeight: 500,
      fontSize: '1.5rem',
      lineHeight: 1.4,
      letterSpacing: '0.00735em',
    },
    h5: {
      fontFamily: playfairDisplay.style.fontFamily,
      fontWeight: 500,
      fontSize: '1.25rem',
      lineHeight: 1.5,
      letterSpacing: '0em',
    },
    h6: {
      fontFamily: playfairDisplay.style.fontFamily,
      fontWeight: 500,
      fontSize: '1.125rem',
      lineHeight: 1.5,
      letterSpacing: '0.0075em',
    },
    body1: {
      fontFamily: roboto.style.fontFamily,
      fontWeight: 400,
      fontSize: '1rem',
      lineHeight: 1.6,
      letterSpacing: '0.00938em',
    },
    body2: {
      fontFamily: roboto.style.fontFamily,
      fontWeight: 400,
      fontSize: '0.875rem',
      lineHeight: 1.6,
      letterSpacing: '0.01071em',
    },
    button: {
      fontFamily: roboto.style.fontFamily,
      fontWeight: 500,
      fontSize: '0.875rem',
      lineHeight: 1.75,
      letterSpacing: '0.02857em',
      textTransform: 'none' as const,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 500,
          padding: '10px 24px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          },
        },
        contained: {
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          '&:hover': {
            boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        },
      },
    },
  },
})

export const lightTheme = createTheme(getDesignTokens('light'))
export const darkTheme = createTheme(getDesignTokens('dark'))

export { colors }