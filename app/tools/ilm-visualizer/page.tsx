import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import TimelineIcon from "@mui/icons-material/Timeline";
import IlmVisualizerTool from "@/tools/ilm-visualizer/IlmVisualizerTool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ILM Policy Visualizer | snaphub",
  description: "Paste an Elasticsearch ILM policy and see its phases, transitions, and actions as a visual lifecycle flow.",
};

export default function IlmVisualizerPage() {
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
          <TimelineIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              ILM Policy Visualizer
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
              Paste an ILM policy and visualize its phases, transition ages, and actions at a glance.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        <IlmVisualizerTool />
      </Box>
    </Box>
  );
}
