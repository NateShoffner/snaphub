import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import ArticleIcon from "@mui/icons-material/Article";
import SearchTemplateTool from "@/tools/search-template/SearchTemplateTool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Template Builder | snaphub",
  description: "Build and render Elasticsearch Mustache search templates with live parameter substitution.",
};

export default function SearchTemplatePage() {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", gap: 2.5 }}>
      <Box>
        <Breadcrumbs sx={{ mb: 1, "& .MuiBreadcrumbs-separator": { color: "text.disabled" } }}>
          <Link href="/" underline="hover" sx={{ color: "text.secondary" }}>
            <Typography variant="body2" component="span">snaphub</Typography>
          </Link>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>Search</Typography>
        </Breadcrumbs>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <ArticleIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              Search Template Builder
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
              Write a Mustache template, supply params, and preview the rendered query or ready-to-run API calls.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        <SearchTemplateTool />
      </Box>
    </Box>
  );
}
