"use client";

import {
  Box,
  Chip,
  Collapse,
  Divider,
  Drawer,
  Link as MuiLink,
  List,
  ListItemButton,
  ListItemText,
  Typography,
} from "@mui/material";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import HomeIcon from "@mui/icons-material/Home";
import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORY_LABELS, getToolsByCategory, type ToolCategory } from "@/lib/tools-registry";
import { getToolIcon } from "@/lib/tool-icons";
import { useDirtyContext } from "@/lib/dirty-context";

function SidebarToolIcon({ name, active }: { name: string; active: boolean }) {
  const Icon = getToolIcon(name);
  return <Icon sx={{ fontSize: 16, color: active ? "primary.main" : "text.secondary", flexShrink: 0 }} />;
}

const DRAWER_WIDTH = 220;
const COMMIT_HASH = process.env.NEXT_PUBLIC_COMMIT_HASH ?? null;
const GITHUB_REPO = "https://github.com/nateshoffner/snaphub";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isDirty } = useDirtyContext();
  const toolsByCategory = getToolsByCategory();
  const [resourcesOpen, setResourcesOpen] = useState(true);
  const [externalToolsOpen, setExternalToolsOpen] = useState(true);

  const navigate = (href: string) => {
    if (isDirty && pathname !== href) {
      if (!window.confirm("Leave this tool? Your work has been saved automatically and will be here when you return.")) return;
    }
    router.push(href);
  };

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
        <Box
          component={Link}
          href="/"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.75,
            py: 1.25,
            mx: 1,
            mb: 0.5,
            borderRadius: 1,
            textDecoration: "none",
            color: pathname === "/" ? "primary.main" : "text.secondary",
            bgcolor: pathname === "/" ? "rgba(0,191,179,0.08)" : "transparent",
            "&:hover": { bgcolor: "rgba(0,191,179,0.08)", color: "primary.main" },
            transition: "background-color 0.15s, color 0.15s",
          }}
        >
          <HomeIcon sx={{ fontSize: 18 }} />
          <Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.85rem", letterSpacing: 0.2 }}>
            Home
          </Typography>
        </Box>
        <Divider sx={{ mb: 1 }} />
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
                    onClick={() => navigate(tool.href)}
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
                    <SidebarToolIcon name={tool.icon} active={isActive} />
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

      {/* Resources submenu */}
      <Box>
        <Box
          onClick={() => setResourcesOpen((o) => !o)}
          sx={{
            display: "flex",
            alignItems: "center",
            px: 2,
            py: 0.75,
            cursor: "pointer",
            userSelect: "none",
            "&:hover": { bgcolor: "rgba(255,255,255,0.03)" },
          }}
        >
          <Typography
            variant="caption"
            sx={{
              flex: 1,
              fontWeight: 700,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              fontSize: "0.6rem",
              color: "text.secondary",
            }}
          >
            Resources
          </Typography>
          {resourcesOpen
            ? <ExpandLessIcon sx={{ fontSize: 14, color: "text.disabled" }} />
            : <ExpandMoreIcon sx={{ fontSize: 14, color: "text.disabled" }} />}
        </Box>
        <Collapse in={resourcesOpen}>
          <Box sx={{ px: 2, pb: 1 }}>
            {[
              { label: "Elastic Docs", href: "https://www.elastic.co/docs" },
              { label: "Elastic Status", href: "https://status.elastic.co" },
              { label: "Elastic Discuss", href: "https://discuss.elastic.co" },
              { label: "Elasticsearch GitHub", href: "https://github.com/elastic/elasticsearch" },
            ].map(({ label, href }) => (
              <MuiLink
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                underline="hover"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  color: "text.secondary",
                  fontSize: "0.75rem",
                  lineHeight: 1.8,
                  "&:hover": { color: "primary.main" },
                }}
              >
                {label}
                <OpenInNewIcon sx={{ fontSize: 10 }} />
              </MuiLink>
            ))}
          </Box>
        </Collapse>
      </Box>

      <Divider />

      {/* External Tools submenu */}
      <Box>
        <Box
          onClick={() => setExternalToolsOpen((o) => !o)}
          sx={{
            display: "flex",
            alignItems: "center",
            px: 2,
            py: 0.75,
            cursor: "pointer",
            userSelect: "none",
            "&:hover": { bgcolor: "rgba(255,255,255,0.03)" },
          }}
        >
          <Typography
            variant="caption"
            sx={{
              flex: 1,
              fontWeight: 700,
              letterSpacing: 0.8,
              textTransform: "uppercase",
              fontSize: "0.6rem",
              color: "text.secondary",
            }}
          >
            External Tools
          </Typography>
          {externalToolsOpen
            ? <ExpandLessIcon sx={{ fontSize: 14, color: "text.disabled" }} />
            : <ExpandMoreIcon sx={{ fontSize: 14, color: "text.disabled" }} />}
        </Box>
        <Collapse in={externalToolsOpen}>
          <Box sx={{ px: 2, pb: 1 }}>
            {[
              { label: "esdiag", href: "https://github.com/elastic/esdiag" },
              { label: "support-diagnostics", href: "https://github.com/elastic/support-diagnostics" },
              { label: "Elastic Cloud Pricing", href: "https://cloud.elastic.co/pricing" },
              { label: "GovCloud Pricing", href: "https://console.us-gov-east-1.aws.elastic-cloud.com/pricing" },
            ].map(({ label, href }) => (
              <MuiLink
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                underline="hover"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  color: "text.secondary",
                  fontSize: "0.75rem",
                  lineHeight: 1.8,
                  "&:hover": { color: "primary.main" },
                }}
              >
                {label}
                <OpenInNewIcon sx={{ fontSize: 10 }} />
              </MuiLink>
            ))}
          </Box>
        </Collapse>
      </Box>

      <Divider />
      <Box sx={{ px: 2, py: 1, bgcolor: "rgba(255,255,255,0.02)" }}>
        <Typography variant="caption" sx={{ color: "text.disabled", fontSize: "0.6rem", lineHeight: 1.6, display: "block" }}>
          For informational use only. Not affiliated with Elastic. Use output at your own discretion.
        </Typography>
      </Box>

      <Divider />
      <Box sx={{ px: 2, py: 1.5, textAlign: "center" }}>
        <Typography variant="caption" sx={{ color: "text.disabled", display: "block", lineHeight: 1.8 }}>
          &copy;{" "}
          <MuiLink
            href="https://nateshoffner.com"
            target="_blank"
            rel="noopener noreferrer"
            underline="hover"
            sx={{ color: "text.secondary" }}
          >
            Nate Shoffner
          </MuiLink>
          {`, ${new Date().getFullYear()}.`}
        </Typography>
        <Typography variant="caption" sx={{ color: "text.disabled", display: "block", lineHeight: 1.8 }}>
          All rights reserved.
        </Typography>
        {COMMIT_HASH && (
          <Typography variant="caption" sx={{ color: "text.disabled", fontFamily: "monospace", display: "block", lineHeight: 1.8 }}>
            Build:{" "}
            <MuiLink
              href={`${GITHUB_REPO}/commit/${COMMIT_HASH}`}
              target="_blank"
              rel="noopener noreferrer"
              underline="hover"
              sx={{ color: "text.secondary", fontFamily: "monospace" }}
            >
              {COMMIT_HASH.slice(0, 7)}
            </MuiLink>
          </Typography>
        )}
      </Box>
    </Drawer>
  );
}
