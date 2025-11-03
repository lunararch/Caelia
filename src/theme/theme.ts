import { alpha, createTheme } from "@mui/material"
import { brand, gray, accent } from "./colors.ts"

export const theme = createTheme({
    colorSchemes: {
        dark: {
            palette: {
                mode: 'dark',
                primary: {
                    light: brand[300],
                    main: brand[500],
                    dark: brand[700],
                    contrastText: gray[50],
                },
                secondary: {
                    main: accent[400],
                    contrastText: gray[900],
                },
                success: { main: '#2ecc71' },
                warning: { main: accent[500] },
                info: { main: '#47b1ff' },
                divider: alpha(gray[700], 0.6),
                background: {
                    default: gray[900],
                    paper: gray[800]
                },
                text: {
                    primary: gray[50],
                    secondary: gray[300],
                },
            },
        },
        light: {
            palette: {
                mode: 'light',
                primary: {
                    light: brand[200],
                    main: brand[500],
                    dark: brand[700],
                    contrastText: gray[50],
                },
                secondary: {
                    main: accent[500],
                    contrastText: gray[900],
                },
                success: { main: '#22c55e' },
                warning: { main: accent[500] },
                info: { main: '#0284c7' },
                divider: alpha(gray[200], 0.6),
                background: {
                    default: gray[50],
                    paper: '#ffffff'
                },
                text: {
                    primary: gray[900],
                    secondary: gray[600],
                },
            },
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", sans-serif',
        button: {
            textTransform: 'none',
            fontWeight: 600,
        }
    },
    components: {
        MuiButton: {
            defaultProps: {
                disableElevation: true,
            },
            styleOverrides: {
                root: {
                    borderRadius: 10,
                }
            }
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                }
            }
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    backgroundImage: 'none',
                }
            }
        }
    }
})
