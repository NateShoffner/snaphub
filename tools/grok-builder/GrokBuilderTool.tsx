"use client";

import { useState } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Alert,
  Box,
  Chip,
  Divider,
  InputAdornment,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlined";
import SearchIcon from "@mui/icons-material/Search";
import ElasticTextBox from "@/components/ElasticTextBox";
import { BUILTIN_PATTERNS, matchGrok } from "./logic";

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

const PATTERN_NAMES = Object.keys(BUILTIN_PATTERNS).sort();

const DEFAULT_PATTERN = "%{COMMONAPACHELOG}";
const DEFAULT_SAMPLE =
  '127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326';

export default function GrokBuilderTool() {
  const [pattern, setPattern] = usePersistedState<string>("grok-builder:pattern", DEFAULT_PATTERN);
  const [customPatterns, setCustomPatterns] = usePersistedState<string>("grok-builder:custom", "");
  const [sample, setSample] = usePersistedState<string>("grok-builder:sample", DEFAULT_SAMPLE);
  const [tab, setTab] = useState(0);
  const [patternSearch, setPatternSearch] = useState("");

  useDirtyGuard(pattern !== DEFAULT_PATTERN || sample !== DEFAULT_SAMPLE);

  const result = matchGrok(pattern, customPatterns, sample);

  const filteredPatterns = patternSearch
    ? PATTERN_NAMES.filter((n) => n.toLowerCase().includes(patternSearch.toLowerCase()))
    : PATTERN_NAMES;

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
            Pattern &amp; Sample
          </Typography>

          <Box sx={{ flex: 1, overflowY: "auto", p: 2, display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Box>
              <SectionLabel>Grok pattern</SectionLabel>
              <TextField
                size="small"
                fullWidth
                multiline
                minRows={2}
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="%{IP:client} %{WORD:method} %{URIPATHPARAM:request}"
                sx={{ "& textarea": { fontFamily: "monospace", fontSize: "0.82rem" } }}
              />
              <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.65rem", mt: 0.5, display: "block" }}>
                Use <code style={{ fontSize: "0.85em" }}>%{"{PATTERN_NAME}"}</code> to match without capture or{" "}
                <code style={{ fontSize: "0.85em" }}>%{"{PATTERN_NAME:field_name}"}</code> to extract a named field.
              </Typography>
            </Box>

            <Box>
              <SectionLabel>Custom patterns (optional)</SectionLabel>
              <TextField
                size="small"
                fullWidth
                multiline
                minRows={2}
                value={customPatterns}
                onChange={(e) => setCustomPatterns(e.target.value)}
                placeholder={"MY_PATTERN [a-z]+\nREQUEST_ID req-[0-9a-f]+"}
                sx={{ "& textarea": { fontFamily: "monospace", fontSize: "0.82rem" } }}
              />
              <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.65rem", mt: 0.5, display: "block" }}>
                One pattern per line: <code style={{ fontSize: "0.85em" }}>NAME regex</code>
              </Typography>
            </Box>

            <Divider />

            <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <SectionLabel>Sample log line</SectionLabel>
              <Box sx={{ flex: 1, minHeight: 100 }}>
                <ElasticTextBox
                  value={sample}
                  onChange={setSample}
                  language="plaintext"
                  height="100%"
                  label="Sample input"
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
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            sx={{
              minHeight: 36,
              borderBottom: "1px solid",
              borderColor: "divider",
              "& .MuiTab-root": { minHeight: 36, fontSize: "0.65rem", fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase" },
            }}
          >
            <Tab label="Extracted Fields" />
            <Tab label="Pattern Reference" />
          </Tabs>

          <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
            {tab === 0 && (
              <Box>
                {result.error && (
                  <Alert severity="error" icon={<ErrorOutlineIcon fontSize="small" />} sx={{ mb: 2, fontSize: "0.82rem" }}>
                    {result.error}
                  </Alert>
                )}

                {!result.error && !pattern.trim() && (
                  <Typography variant="body2" sx={{ color: "text.secondary", fontStyle: "italic" }}>
                    Enter a Grok pattern and a sample log line to test.
                  </Typography>
                )}

                {!result.error && pattern.trim() && sample.trim() && !result.matched && !result.error && (
                  <Alert severity="warning" sx={{ mb: 2, fontSize: "0.82rem" }}>
                    Pattern did not match the sample log line.
                  </Alert>
                )}

                {result.matched && (
                  <>
                    <Stack direction="row" sx={{ alignItems: "center", gap: 1, mb: 2 }}>
                      <CheckCircleIcon sx={{ color: "success.main", fontSize: 18 }} />
                      <Typography variant="body2" sx={{ color: "success.main", fontWeight: 600 }}>
                        Pattern matched
                      </Typography>
                      <Chip label={`${Object.keys(result.fields).length} fields`} size="small" color="success" sx={{ height: 18, fontSize: "0.65rem" }} />
                    </Stack>

                    {Object.keys(result.fields).length === 0 && (
                      <Typography variant="body2" sx={{ color: "text.secondary", fontStyle: "italic" }}>
                        Pattern matched but no named captures were defined. Use <code style={{ fontSize: "0.85em" }}>%{"{PATTERN:field_name}"}</code> to extract fields.
                      </Typography>
                    )}

                    <Stack spacing={0.5}>
                      {Object.entries(result.fields).map(([key, val]) => (
                        <Box
                          key={key}
                          sx={{
                            display: "grid",
                            gridTemplateColumns: "140px 1fr",
                            gap: 1,
                            py: 0.75,
                            px: 1,
                            borderRadius: 0.5,
                            bgcolor: "action.hover",
                          }}
                        >
                          <Typography variant="caption" sx={{ fontFamily: "monospace", fontWeight: 600, color: "primary.light", fontSize: "0.78rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {key}
                          </Typography>
                          <Typography variant="caption" sx={{ fontFamily: "monospace", fontSize: "0.78rem", wordBreak: "break-all" }}>
                            {val}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </>
                )}
              </Box>
            )}

            {tab === 1 && (
              <Box>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Search patterns..."
                  value={patternSearch}
                  onChange={(e) => setPatternSearch(e.target.value)}
                  sx={{ mb: 2, "& input": { fontSize: "0.82rem" } }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                <Stack spacing={0.25}>
                  {filteredPatterns.map((name) => (
                    <Box
                      key={name}
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "160px 1fr",
                        gap: 1,
                        py: 0.5,
                        px: 0.75,
                        borderRadius: 0.5,
                        cursor: "pointer",
                        "&:hover": { bgcolor: "action.hover" },
                      }}
                      onClick={() => {
                        setPattern((prev) => prev + `%{${name}}`);
                        setTab(0);
                      }}
                    >
                      <Typography variant="caption" sx={{ fontFamily: "monospace", fontWeight: 600, color: "primary.light", fontSize: "0.75rem" }}>
                        {name}
                      </Typography>
                      <Typography variant="caption" sx={{ fontFamily: "monospace", fontSize: "0.68rem", color: "text.secondary", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {BUILTIN_PATTERNS[name]}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Box>
            )}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
