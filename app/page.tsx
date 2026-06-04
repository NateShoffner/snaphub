import { Box, Typography } from "@mui/material";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import ToolIndex from "@/components/ToolIndex";

export default function HomePage() {
  return (
    <Box>
      <Box sx={{ mb: 4, pb: 3, borderBottom: "1px solid", borderColor: "divider" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
          <ElectricBoltIcon sx={{ color: "primary.main", fontSize: 32 }} />
          <Typography variant="h3" sx={{ fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1 }}>
            snaphub
          </Typography>
        </Box>
        <Typography
          variant="body1"
          sx={{
            lineHeight: 1.6,
            fontStyle: "italic",
            background: "linear-gradient(90deg, #e0e0e0 0%, #7ecfcf 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            fontWeight: 400,
            letterSpacing: "0.01em",
            whiteSpace: "nowrap",
          }}
        >
          A practical toolkit for Elasticsearch engineers. Browse and run tools directly in the browser, no setup required.
        </Typography>
      </Box>

      <ToolIndex />
    </Box>
  );
}
