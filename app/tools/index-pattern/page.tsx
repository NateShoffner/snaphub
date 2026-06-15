import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import IndexPatternTool from "@/tools/index-pattern/IndexPatternTool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Index Name Pattern Tester | snaphub",
  description: "Test whether index names match Elasticsearch wildcard patterns and multi-index expressions. Supports *, ?, exclusions, and comma-separated lists.",
};

export default function IndexPatternPage() {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", gap: 2.5 }}>
      <Box>
        <Breadcrumbs sx={{ mb: 1, "& .MuiBreadcrumbs-separator": { color: "text.disabled" } }}>
          <Link href="/" underline="hover" sx={{ color: "text.secondary" }}>
            <Typography variant="body2" component="span">snaphub</Typography>
          </Link>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>Utilities</Typography>
        </Breadcrumbs>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <FilterAltIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              Index Name Pattern Tester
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
              Test whether index names match Elasticsearch wildcard patterns and multi-index expressions. Supports <code style={{ fontSize: "0.85em" }}>*</code>, <code style={{ fontSize: "0.85em" }}>?</code>, exclusions, and comma-separated lists.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        <IndexPatternTool />
      </Box>
    </Box>
  );
}
