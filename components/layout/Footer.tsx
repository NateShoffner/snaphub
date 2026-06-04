import { Box, Link, Typography } from "@mui/material";

const YEAR = new Date().getFullYear();
const COMMIT_HASH = process.env.NEXT_PUBLIC_COMMIT_HASH ?? null;
const GITHUB_REPO = "https://github.com/nateshoffner/snaphub";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        borderTop: "1px solid",
        borderColor: "divider",
        px: 3,
        py: 1.25,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 1,
        bgcolor: "background.paper",
      }}
    >
      <Typography variant="caption" sx={{ color: "text.disabled" }}>
        &copy;{" "}
        <Link
          href="https://nateshoffner.com"
          target="_blank"
          rel="noopener noreferrer"
          underline="hover"
          sx={{ color: "text.secondary" }}
        >
          Nate Shoffner
        </Link>
        {`, ${YEAR}. All rights reserved.`}
      </Typography>

      {COMMIT_HASH && (
        <Typography variant="caption" sx={{ color: "text.disabled", fontFamily: "monospace" }}>
          Build:{" "}
          <Link
            href={`${GITHUB_REPO}/commit/${COMMIT_HASH}`}
            target="_blank"
            rel="noopener noreferrer"
            underline="hover"
            sx={{ color: "text.secondary", fontFamily: "monospace" }}
          >
            {COMMIT_HASH.slice(0, 7)}
          </Link>
        </Typography>
      )}
    </Box>
  );
}
