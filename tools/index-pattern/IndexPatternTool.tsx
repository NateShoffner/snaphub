"use client";

import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Box,
  Chip,
  Divider,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ElasticTextBox from "@/components/ElasticTextBox";
import { testAll, type PatternResult } from "./logic";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      variant="caption"
      sx={{
        display: "block",
        fontWeight: 700,
        letterSpacing: 0.8,
        textTransform: "uppercase",
        fontSize: "0.6rem",
        color: "text.secondary",
        mb: 1,
      }}
    >
      {children}
    </Typography>
  );
}

const DEFAULT_PATTERN = "logs-*,metrics-*,-logs-archive-*";
const DEFAULT_INDICES = [
  "logs-nginx-prod",
  "logs-nginx-staging",
  "logs-archive-2023",
  "metrics-system",
  "traces-apm",
  ".kibana_1",
].join("\n");

function ResultRow({ result }: { result: PatternResult }) {
  const matched = result.matched;
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "24px 1fr auto",
        gap: 1,
        alignItems: "center",
        py: 0.75,
        px: 1,
        borderRadius: 0.5,
        bgcolor: matched ? "rgba(46,125,50,0.06)" : "rgba(198,40,40,0.06)",
        border: "1px solid",
        borderColor: matched ? "rgba(46,125,50,0.2)" : "rgba(198,40,40,0.2)",
      }}
    >
      {matched ? (
        <CheckCircleOutlineIcon sx={{ fontSize: 16, color: "success.main" }} />
      ) : (
        <CancelOutlinedIcon sx={{ fontSize: 16, color: "error.main" }} />
      )}

      <Typography variant="caption" sx={{ fontFamily: "monospace", fontSize: "0.8rem", fontWeight: 500 }}>
        {result.indexName}
        {result.hasDateMath && (
          <Tooltip title="Pattern contains date math -- live resolution is not supported in the browser. The date math portion was skipped during matching.">
            <InfoOutlinedIcon sx={{ fontSize: 13, ml: 0.5, color: "text.disabled", verticalAlign: "middle" }} />
          </Tooltip>
        )}
      </Typography>

      <Stack direction="row" sx={{ gap: 0.5, flexWrap: "wrap", justifyContent: "flex-end" }}>
        {result.matchedBy.map((p) => (
          <Tooltip key={p} title="Matched by this pattern">
            <Chip label={p} size="small" color="success" variant="outlined" sx={{ height: 16, fontSize: "0.62rem", fontFamily: "monospace" }} />
          </Tooltip>
        ))}
        {result.excludedBy.map((p) => (
          <Tooltip key={p} title="Excluded by this negation pattern">
            <Chip label={`-${p}`} size="small" color="error" variant="outlined" sx={{ height: 16, fontSize: "0.62rem", fontFamily: "monospace" }} />
          </Tooltip>
        ))}
        {!matched && result.matchedBy.length === 0 && result.excludedBy.length === 0 && (
          <Typography variant="caption" sx={{ fontSize: "0.65rem", color: "text.disabled", fontStyle: "italic" }}>
            no match
          </Typography>
        )}
      </Stack>
    </Box>
  );
}

export default function IndexPatternTool() {
  const [pattern, setPattern] = usePersistedState<string>("index-pattern:pattern", DEFAULT_PATTERN);
  const [indexNames, setIndexNames] = usePersistedState<string>("index-pattern:indices", DEFAULT_INDICES);

  useDirtyGuard(pattern !== DEFAULT_PATTERN || indexNames !== DEFAULT_INDICES);

  const { results, matchCount, total } = testAll(pattern, indexNames);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "340px 1fr" },
          gap: 2,
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* Input panel */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              px: 1.5, py: 0.75, display: "block",
              fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase",
              fontSize: "0.6rem", color: "text.secondary",
              borderBottom: "1px solid", borderColor: "divider",
            }}
          >
            Pattern &amp; Index Names
          </Typography>

          <Box sx={{ flex: 1, overflowY: "auto", p: 2, display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Box>
              <SectionLabel>Pattern expression</SectionLabel>
              <TextField
                size="small"
                fullWidth
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="logs-*,metrics-*,-logs-archive-*"
                sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
              />
              <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.65rem", mt: 0.5, display: "block" }}>
                Comma-separated. Prefix with <code style={{ fontSize: "0.85em" }}>-</code> to exclude. Supports <code style={{ fontSize: "0.85em" }}>*</code> and <code style={{ fontSize: "0.85em" }}>?</code> wildcards.
              </Typography>
            </Box>

            <Divider />

            <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <SectionLabel>Index names to test (one per line)</SectionLabel>
              <Box sx={{ flex: 1, minHeight: 200 }}>
                <ElasticTextBox
                  value={indexNames}
                  onChange={setIndexNames}
                  language="plaintext"
                  height="100%"
                  label="Index names"
                />
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Results panel */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <Box sx={{
            px: 1.5, py: 0.75,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            borderBottom: "1px solid", borderColor: "divider",
          }}>
            <Typography
              variant="caption"
              sx={{ fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", fontSize: "0.6rem", color: "text.secondary" }}
            >
              Results
            </Typography>
            {total > 0 && (
              <Stack direction="row" spacing={0.75}>
                <Chip label={`${matchCount} matched`} size="small" color="success" sx={{ height: 18, fontSize: "0.65rem" }} />
                <Chip label={`${total - matchCount} excluded`} size="small" color="error" variant="outlined" sx={{ height: 18, fontSize: "0.65rem" }} />
              </Stack>
            )}
          </Box>

          <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
            {total === 0 && (
              <Typography variant="body2" sx={{ color: "text.secondary", fontStyle: "italic" }}>
                Enter a pattern and some index names to test.
              </Typography>
            )}

            <Stack spacing={0.75}>
              {results.map((r) => (
                <ResultRow key={r.indexName} result={r} />
              ))}
            </Stack>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
