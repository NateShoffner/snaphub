"use client";

import {
  Box,
  Chip,
  Divider,
  Drawer,
  Link,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import DataObjectIcon from "@mui/icons-material/DataObject";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORY_LABELS, getToolsByCategory, type ToolCategory } from "@/lib/tools-registry";

const DRAWER_WIDTH = 220;
const COMMIT_HASH = process.env.NEXT_PUBLIC_COMMIT_HASH ?? null;
const GITHUB_REPO = "https://github.com/nateshoffner/snaphub";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const toolsByCategory = getToolsByCategory();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 0,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: DRAWER_WIDTH,
          boxSizing: "border-box",
          bgcolor: "background.paper",
          borderRight: "1px solid",
          borderColor: "divider",
          top: 52,
          height: "calc(100% - 52px)",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      <Box sx={{ flex: 1, overflow: "auto", py: 1 }}>
        {Array.from(toolsByCategory.entries()).map(([category, tools], idx) => (
          <Box key={category}>
            {idx > 0 && <Divider sx={{ my: 1 }} />}
            <Typography
              variant="caption"
              sx={{
                px: 2,
                py: 0.5,
                display: "block",
                color: "text.secondary",
                fontWeight: 700,
                letterSpacing: 0.8,
                textTransform: "uppercase",
                fontSize: "0.6rem",
              }}
            >
              {CATEGORY_LABELS[category as ToolCategory]}
            </Typography>
            <List dense disablePadding>
              {tools.map((tool) => {
                const isActive = pathname === tool.href;
                return (
                  <ListItemButton
                    key={tool.id}
                    selected={isActive}
                    onClick={() => router.push(tool.href)}
                    sx={{
                      px: 2,
                      py: 0.75,
                      borderRadius: 1,
                      mx: 0.5,
                      gap: 1,
                      "&.Mui-selected": {
                        bgcolor: "rgba(0,191,179,0.12)",
                        color: "primary.main",
                        "&:hover": { bgcolor: "rgba(0,191,179,0.18)" },
                      },
                    }}
                  >
                    <DataObjectIcon
                      sx={{
                        fontSize: 16,
                        color: isActive ? "primary.main" : "text.secondary",
                        flexShrink: 0,
                      }}
                    />
                    <ListItemText
                      primary={tool.name}
                      slotProps={{
                        primary: {
                          variant: "body2",
                          noWrap: true,
                          sx: { fontWeight: isActive ? 600 : 400, fontSize: "0.8rem" },
                        },
                      }}
                    />
                    {tool.badge && (
                      <Chip
                        label={tool.badge}
                        size="small"
                        sx={{
                          height: 16,
                          fontSize: "0.55rem",
                          fontWeight: 700,
                          bgcolor: "primary.main",
                          color: "#000",
                          flexShrink: 0,
                        }}
                      />
                    )}
                  </ListItemButton>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      <Divider />
      <Box sx={{ px: 2, py: 1.5, textAlign: "center" }}>
        <Typography variant="caption" sx={{ color: "text.disabled", display: "block", lineHeight: 1.8 }}>
          &copy;{" "}
          <Link
            href="https://nateshoffner.com"
            target="_blank"
            rel="noopener noreferrer"
            underline="hover"
            sx={{ color: "text.secondary" }}
          >
            Nate Shoffner
          </Link>
          {`, ${new Date().getFullYear()}.`}
        </Typography>
        <Typography variant="caption" sx={{ color: "text.disabled", display: "block", lineHeight: 1.8 }}>
          All rights reserved.
        </Typography>
        {COMMIT_HASH && (
          <Typography variant="caption" sx={{ color: "text.disabled", fontFamily: "monospace", display: "block", lineHeight: 1.8 }}>
            Build:{" "}
            <Link
              href={`${GITHUB_REPO}/commit/${COMMIT_HASH}`}
              target="_blank"
              rel="noopener noreferrer"
              underline="hover"
              sx={{ color: "text.secondary", fontFamily: "monospace" }}
            >
              {COMMIT_HASH.slice(0, 7)}
            </Link>
          </Typography>
        )}
      </Box>
    </Drawer>
  );
}
