import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import CloudSyncIcon from "@mui/icons-material/CloudSync";
import SsMigrationTool from "@/tools/ss-migration/SsMigrationTool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Searchable Snapshot Migration Planner | snaphub",
  description:
    "Generate a step-by-step runbook to move a data stream backing index to another cluster by mounting its searchable snapshot.",
};

export default function SsMigrationPage() {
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
          <CloudSyncIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              Searchable Snapshot Migration Planner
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
              Generate a step-by-step runbook to move a data stream backing index to another cluster by mounting its searchable snapshot.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        <SsMigrationTool />
      </Box>
    </Box>
  );
}
