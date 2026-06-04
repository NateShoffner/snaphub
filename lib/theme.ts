import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#00BFB3",
      light: "#33CCBF",
      dark: "#008F8A",
    },
    secondary: {
      main: "#FEC514",
      light: "#FFD147",
      dark: "#C49800",
    },
    background: {
      default: "#0D1117",
      paper: "#161B22",
    },
    divider: "#30363D",
    text: {
      primary: "#E6EDF3",
      secondary: "#8B949E",
    },
  },
  typography: {
    fontFamily:
      '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 600 },
    h3: { fontWeight: 600 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none", border: "1px solid #30363D" },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 500 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 500 },
      },
    },
  },
});

export default theme;
