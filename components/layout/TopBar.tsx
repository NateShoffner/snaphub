"use client";

import { AppBar, Box, Toolbar, Typography, Chip } from "@mui/material";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import Link from "next/link";

export default function TopBar() {
  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: "background.default",
        borderBottom: "1px solid",
        borderColor: "divider",
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar variant="dense" sx={{ minHeight: 52 }}>
        <Link
          href="/"
          style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 8 }}
        >
          <ElectricBoltIcon sx={{ color: "primary.main", fontSize: 22 }} />
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: "1rem",
              color: "text.primary",
              letterSpacing: "-0.02em",
            }}
          >
            snaphub
          </Typography>
          <Chip
            label="beta"
            size="small"
            sx={{
              height: 18,
              fontSize: "0.6rem",
              fontWeight: 700,
              bgcolor: "primary.dark",
              color: "primary.contrastText",
              letterSpacing: 0.5,
            }}
          />
        </Link>
        <Box sx={{ flex: 1 }} />
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          Elasticsearch Engineer Toolkit
        </Typography>
      </Toolbar>
    </AppBar>
  );
}
