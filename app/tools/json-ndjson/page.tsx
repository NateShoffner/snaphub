import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import JsonNdjsonTool from "@/tools/json-ndjson/JsonNdjsonTool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "JSON / NDJSON Converter | snaphub",
  description: "Convert between JSON arrays and NDJSON (newline-delimited JSON).",
};

export default function JsonNdjsonPage() {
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
          <SwapHorizIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              JSON / NDJSON Converter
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
              Convert between JSON arrays and newline-delimited JSON.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        <JsonNdjsonTool />
      </Box>
    </Box>
  );
}
