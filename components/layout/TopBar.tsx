"use client";

import { AppBar, Box, Button, Toolbar, Typography, Chip } from "@mui/material";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import HomeIcon from "@mui/icons-material/Home";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function TopBar() {
  const pathname = usePathname();
  const isHome = pathname === "/";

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
        {!isHome && (
          <Button
            component={Link}
            href="/"
            size="small"
            startIcon={<HomeIcon sx={{ fontSize: 16 }} />}
            sx={{
              color: "text.secondary",
              fontWeight: 600,
              fontSize: "0.78rem",
              textTransform: "none",
              mr: 1,
              "&:hover": { color: "primary.main", bgcolor: "transparent" },
            }}
          >
            Home
          </Button>
        )}
        <Typography variant="caption" sx={{ color: "text.disabled" }}>
          Elasticsearch Engineer Toolkit
        </Typography>
      </Toolbar>
    </AppBar>
  );
}
