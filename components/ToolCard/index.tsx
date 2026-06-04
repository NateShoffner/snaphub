"use client";

import { Box, Card, CardActionArea, CardContent, Chip, Stack, Typography } from "@mui/material";
import Link from "next/link";
import type { ToolDefinition } from "@/lib/tools-registry";
import { getToolIcon } from "@/lib/tool-icons";

export default function ToolCard({ tool }: { tool: ToolDefinition }) {
  const Icon = getToolIcon(tool.icon);
  return (
    <Link href={tool.href} style={{ textDecoration: "none", display: "block", height: "100%" }}>
      <Card
        sx={{
          height: "100%",
          transition: "border-color 0.15s, box-shadow 0.15s",
          cursor: "pointer",
          "&:hover": {
            borderColor: "primary.main",
            boxShadow: "0 0 0 1px #00BFB3",
          },
        }}
      >
        <CardActionArea sx={{ height: "100%", alignItems: "flex-start", p: 0 }}>
          <CardContent
            sx={{
              p: 2.5,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
            }}
          >
            <Stack direction="row" sx={{ alignItems: "flex-start", justifyContent: "space-between" }}>
              <Icon sx={{ color: "primary.main", fontSize: 28 }} />
              {tool.badge && (
                <Chip
                  label={tool.badge}
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: "0.6rem",
                    fontWeight: 700,
                    bgcolor: "primary.main",
                    color: "#000",
                  }}
                />
              )}
            </Stack>

            <Box>
              <Typography
                variant="subtitle1"
                gutterBottom
                sx={{ fontWeight: 600, lineHeight: 1.3 }}
              >
                {tool.name}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.5 }}>
                {tool.description}
              </Typography>
            </Box>

            <Stack direction="row" spacing={0.5} sx={{ mt: "auto", flexWrap: "wrap" }}>
              {tool.tags.slice(0, 3).map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  size="small"
                  variant="outlined"
                  sx={{
                    height: 20,
                    fontSize: "0.65rem",
                    color: "text.secondary",
                    borderColor: "divider",
                  }}
                />
              ))}
            </Stack>
          </CardContent>
        </CardActionArea>
      </Card>
    </Link>
  );
}
