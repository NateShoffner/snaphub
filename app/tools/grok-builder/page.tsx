import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import GrokBuilderTool from "@/tools/grok-builder/GrokBuilderTool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Grok Pattern Builder | snaphub",
  description: "Write and test Grok patterns against sample log lines. Named captures are shown as extracted fields. Includes the full built-in pattern reference.",
};

export default function GrokBuilderPage() {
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
          <AccountTreeIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              Grok Pattern Builder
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
              Write and test Grok patterns against sample log lines. Named captures are shown as extracted fields. Includes the full built-in pattern reference.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        <GrokBuilderTool />
      </Box>
    </Box>
  );
}
