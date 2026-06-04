import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import ScheduleIcon from "@mui/icons-material/Schedule";
import DateMathTool from "@/tools/date-math/DateMathTool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Date Math Calculator | snaphub",
  description: "Evaluate Elasticsearch date math expressions and see resolved timestamps.",
};

export default function DateMathPage() {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Box>
        <Breadcrumbs sx={{ mb: 1, "& .MuiBreadcrumbs-separator": { color: "text.disabled" } }}>
          <Link href="/" underline="hover" sx={{ color: "text.secondary" }}>
            <Typography variant="body2" component="span">snaphub</Typography>
          </Link>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>Utilities</Typography>
        </Breadcrumbs>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <ScheduleIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              Date Math Calculator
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
              Evaluate Elasticsearch date math expressions and see resolved timestamps with step-by-step breakdowns.
            </Typography>
          </Box>
        </Box>
      </Box>

      <DateMathTool />
    </Box>
  );
}
