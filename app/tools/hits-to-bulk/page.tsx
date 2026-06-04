import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import DataObjectIcon from "@mui/icons-material/DataObject";
import HitsToBulkTool from "@/tools/hits-to-bulk/HitsToBulkTool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hits → Bulk Index | snaphub",
  description: "Convert Elasticsearch search response hits into bulk API commands.",
};

export default function HitsToBulkPage() {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", gap: 2.5 }}>
      <Box>
        <Breadcrumbs sx={{ mb: 1, "& .MuiBreadcrumbs-separator": { color: "text.disabled" } }}>
          <Link href="/" underline="hover" sx={{ color: "text.secondary" }}>
            <Typography variant="body2" component="span">snaphub</Typography>
          </Link>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>Indexing</Typography>
        </Breadcrumbs>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <DataObjectIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              Hits → Bulk Index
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
              Paste a search response and generate ready-to-run{" "}
              <code style={{ fontSize: "0.85em" }}>_bulk</code> commands.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        <HitsToBulkTool />
      </Box>
    </Box>
  );
}
