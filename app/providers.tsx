"use client";

import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import theme from "@/lib/theme";
import { DirtyProvider } from "@/lib/dirty-context";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <DirtyProvider>{children}</DirtyProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
