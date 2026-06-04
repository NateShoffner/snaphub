import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import CodeIcon from "@mui/icons-material/Code";
import Base64Tool from "@/tools/base64/Base64Tool";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Base64 Encoder / Decoder | snaphub",
  description: "Encode and decode base64 strings with Unicode and URL-safe variant support.",
};

export default function Base64Page() {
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
          <CodeIcon sx={{ color: "primary.main", fontSize: 28 }} />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
              Base64 Encoder / Decoder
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
              Encode or decode base64 strings, with URL-safe variant support.
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, minHeight: 0 }}>
        <Base64Tool />
      </Box>
    </Box>
  );
}
