import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import TemplatePriorityTool from "@/tools/template-priority/TemplatePriorityTool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Template Priority Resolver | snaphub",
  description: "Paste multiple index templates, enter an index name, and see which template wins based on priority and pattern matching.",
};

export default function TemplatePriorityPage() {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", gap: 2.5 }}>
      <Box>
        <Breadcrumbs sx={{ mb: 1, "& .MuiBreadcrumbs-separator": { color: "text.disabled" } }}>
          <Link href="/" underline="hover" sx={{ color: "text.secondary" }}>
            <Typography variant="body2" component="span">snaphub</Typography>
          </Link>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>Cluster</Typography>
        </Breadcrumbs>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <FilterListIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              Template Priority Resolver
            </Typography>
            <Typography
              variant="body2"
              sx={{
                mt: 0.75,
                fontStyle: "italic",
                background: "linear-gradient(90deg, #e0e0e0 0%, #7ecfcf 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                letterSpacing: "0.01em",
              }}
            >
              Paste multiple index templates, enter an index name, and see which template wins based on priority and pattern matching.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        <TemplatePriorityTool />
      </Box>
    </Box>
  );
}
