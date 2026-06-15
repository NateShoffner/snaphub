"use client";

import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Alert,
  Box,
  Chip,
  Divider,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ElasticTextBox from "@/components/ElasticTextBox";
import { EXAMPLE_TEMPLATES, resolveTemplates, type TemplateMatch } from "./logic";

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

function MatchRow({ match, rank }: { match: TemplateMatch; rank: number }) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 1,
        border: "1px solid",
        borderColor: match.isWinner
          ? "success.dark"
          : match.hasTie
          ? "warning.dark"
          : "divider",
        bgcolor: match.isWinner
          ? "rgba(46,125,50,0.08)"
          : match.hasTie
          ? "rgba(237,108,2,0.08)"
          : "transparent",
      }}
    >
      <Stack direction="row" sx={{ alignItems: "flex-start", gap: 1 }}>
        <Typography
          variant="caption"
          sx={{
            fontFamily: "monospace",
            fontSize: "0.65rem",
            color: "text.disabled",
            pt: 0.25,
            minWidth: 20,
          }}
        >
          #{rank}
        </Typography>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" sx={{ alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            <Typography
              variant="body2"
              sx={{ fontFamily: "monospace", fontSize: "0.82rem", fontWeight: 600 }}
            >
              {match.name}
            </Typography>

            <Chip
              label={`priority: ${match.priority}`}
              size="small"
              sx={{ height: 18, fontSize: "0.65rem", fontFamily: "monospace" }}
            />

            {match.isDataStream && (
              <Chip
                label="data_stream"
                size="small"
                color="info"
                sx={{ height: 18, fontSize: "0.65rem" }}
              />
            )}

            {match.isWinner && (
              <Chip
                icon={<CheckCircleIcon sx={{ fontSize: "0.75rem !important" }} />}
                label="WINNER"
                size="small"
                color="success"
                sx={{ height: 18, fontSize: "0.65rem", fontWeight: 700 }}
              />
            )}

            {match.hasTie && (
              <Chip
                icon={<WarningAmberIcon sx={{ fontSize: "0.75rem !important" }} />}
                label="TIE"
                size="small"
                color="warning"
                sx={{ height: 18, fontSize: "0.65rem", fontWeight: 700 }}
              />
            )}
          </Stack>

          <Stack direction="row" sx={{ gap: 0.5, mt: 0.75, flexWrap: "wrap" }}>
            {match.matchedPatterns.map((p) => (
              <Tooltip key={p} title="Matched pattern">
                <Chip
                  label={p}
                  size="small"
                  variant="outlined"
                  sx={{ height: 18, fontSize: "0.65rem", fontFamily: "monospace" }}
                />
              </Tooltip>
            ))}
          </Stack>

          {match.composedOf.length > 0 && (
            <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.65rem" }}>
              composed_of: {match.composedOf.join(", ")}
            </Typography>
          )}
        </Box>
      </Stack>
    </Box>
  );
}

export default function TemplatePriorityTool() {
  const [templates, setTemplates] = usePersistedState<string>(
    "template-priority:templates",
    EXAMPLE_TEMPLATES
  );
  const [indexName, setIndexName] = usePersistedState<string>(
    "template-priority:indexName",
    "logs-nginx-prod-2024.01.01"
  );

  useDirtyGuard(templates !== EXAMPLE_TEMPLATES || indexName !== "");

  const result = resolveTemplates(templates, indexName);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "420px 1fr" },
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
            Input
          </Typography>

          <Box sx={{ flex: 1, overflowY: "auto", p: 2, display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Box>
              <SectionLabel>Index name to test</SectionLabel>
              <TextField
                size="small"
                fullWidth
                value={indexName}
                onChange={(e) => setIndexName(e.target.value)}
                placeholder="logs-nginx-prod-2024.01.01"
                sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
              />
            </Box>

            <Divider />

            <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <SectionLabel>Index templates (JSON array)</SectionLabel>
              <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.65rem", mb: 1, display: "block" }}>
                Each object must have <code style={{ fontSize: "0.85em" }}>name</code>, <code style={{ fontSize: "0.85em" }}>index_patterns</code>, and optionally <code style={{ fontSize: "0.85em" }}>priority</code>.
              </Typography>
              <Box sx={{ flex: 1, minHeight: 300 }}>
                <ElasticTextBox
                  value={templates}
                  onChange={setTemplates}
                  language="json"
                  height="100%"
                  label="Templates JSON"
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
          <Typography
            variant="caption"
            sx={{
              px: 1.5, py: 0.75, display: "block",
              fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase",
              fontSize: "0.6rem", color: "text.secondary",
              borderBottom: "1px solid", borderColor: "divider",
            }}
          >
            Results
          </Typography>

          <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
            {result.parseError && (
              <Alert severity="error" sx={{ mb: 2, fontSize: "0.82rem" }}>
                JSON parse error: {result.parseError}
              </Alert>
            )}

            {!result.parseError && !indexName.trim() && (
              <Typography variant="body2" sx={{ color: "text.secondary", fontStyle: "italic" }}>
                Enter an index name above to test against your templates.
              </Typography>
            )}

            {!result.parseError && indexName.trim() && result.noMatch && (
              <Alert severity="warning" sx={{ fontSize: "0.82rem" }}>
                No templates matched <code style={{ fontSize: "0.85em" }}>{indexName}</code>. The index will be created with default settings.
              </Alert>
            )}

            {!result.parseError && result.ties.length > 0 && (
              <Alert severity="warning" sx={{ mb: 2, fontSize: "0.82rem" }}>
                Priority tie detected! {result.ties.length} templates share priority {result.ties[0].priority}. Elasticsearch behavior is undefined in this case.
              </Alert>
            )}

            {!result.parseError && result.winner && (
              <Alert
                severity="success"
                icon={<CheckCircleIcon fontSize="small" />}
                sx={{ mb: 2, fontSize: "0.82rem" }}
              >
                Template <strong>{result.winner.name}</strong> wins with priority {result.winner.priority}.
              </Alert>
            )}

            {result.matches.length > 0 && (
              <Stack spacing={1}>
                {result.matches.map((match, i) => (
                  <MatchRow key={match.name} match={match} rank={i + 1} />
                ))}
              </Stack>
            )}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
