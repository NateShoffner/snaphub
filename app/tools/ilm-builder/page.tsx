import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import ConstructionIcon from "@mui/icons-material/Construction";
import IlmBuilderTool from "@/tools/ilm-builder/IlmBuilderTool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ILM Policy Builder | snaphub",
  description: "Drag and drop phases to compose an Elasticsearch ILM policy and generate the ready-to-run PUT request.",
};

export default function IlmBuilderPage() {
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
          <ConstructionIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              ILM Policy Builder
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
              Drag phases onto the timeline, configure their actions, and get the ready-to-run{" "}
              <code style={{ fontSize: "0.85em" }}>PUT _ilm/policy</code> request.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        <IlmBuilderTool />
      </Box>
    </Box>
  );
}
