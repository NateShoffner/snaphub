"use client";

import { Box } from "@mui/material";
import TopBar from "./TopBar";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh", bgcolor: "background.default" }}>
      <TopBar />
      <Box sx={{ display: "flex", flex: 1, mt: "52px" }}>
        <Sidebar />
        <Box
          component="main"
          sx={{ flex: 1, p: 3, ml: "220px", display: "flex", flexDirection: "column", minWidth: 0 }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
