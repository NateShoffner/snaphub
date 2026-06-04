"use client";

import { useState, useCallback } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import DataObjectIcon from "@mui/icons-material/DataObject";
import TerminalIcon from "@mui/icons-material/Terminal";
import ElasticTextBox from "@/components/ElasticTextBox";
import { hitsToBulk } from "./logic";

const EXAMPLE_INPUT = JSON.stringify(
  {
    hits: {
      total: { value: 2 },
      hits: [
        {
          _index: "my-index",
          _id: "1",
          _source: { title: "First document", status: "active", count: 42 },
        },
        {
          _index: "my-index",
          _id: "2",
          _source: { title: "Second document", status: "inactive", count: 7 },
        },
      ],
    },
  },
  null,
  2
);

export default function HitsToBulkTool() {
  const [input, setInput] = usePersistedState<string>("hits-to-bulk:input", "");
  const [reuseIndex, setReuseIndex] = usePersistedState<boolean>("hits-to-bulk:reuseIndex", true);
  const [format, setFormat] = usePersistedState<"json" | "devtools">("hits-to-bulk:format", "devtools");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [docCount, setDocCount] = useState<number | null>(null);
  useDirtyGuard(input !== "");

  const handleConvert = useCallback(() => {
    setError(null);
    const result = hitsToBulk(input, { reuseIndex, format });
    if (result.error) {
      setError(result.error);
      setOutput("");
      setDocCount(null);
    } else {
      setOutput(result.output);
      setDocCount(result.docCount);
    }
  }, [input, reuseIndex, format]);

  const handleLoadExample = useCallback(() => {
    setInput(EXAMPLE_INPUT);
    setOutput("");
    setError(null);
    setDocCount(null);
  }, []);

  const outputLanguage = format === "devtools" ? "devtools" : "plaintext";

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
      {/* Options bar */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          alignItems: { xs: "stretch", sm: "center" },
          flexWrap: "wrap",
          p: 1.5,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 1,
        }}
      >
        <FormControlLabel
          control={
            <Switch
              checked={reuseIndex}
              onChange={(e) => setReuseIndex(e.target.checked)}
              size="small"
              color="primary"
            />
          }
          label={
            <Typography variant="body2">
              Include <code style={{ fontSize: "0.8em" }}>_index</code> from source
            </Typography>
          }
        />

        <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", sm: "block" } }} />

        <Stack direction="row" sx={{ alignItems: "center" }} spacing={1}>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Output format:
          </Typography>
          <ToggleButtonGroup
            value={format}
            exclusive
            onChange={(_, v) => v && setFormat(v)}
            size="small"
          >
            <Tooltip title="Kibana DevTools command (POST _bulk + body)">
              <ToggleButton value="devtools" sx={{ gap: 0.5, px: 1.5 }}>
                <TerminalIcon fontSize="inherit" />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>DevTools</Typography>
              </ToggleButton>
            </Tooltip>
            <Tooltip title="Raw NDJSON body only">
              <ToggleButton value="json" sx={{ gap: 0.5, px: 1.5 }}>
                <DataObjectIcon fontSize="inherit" />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>JSON body</Typography>
              </ToggleButton>
            </Tooltip>
          </ToggleButtonGroup>
        </Stack>

        <Box sx={{ flex: 1 }} />

        <Stack direction="row" spacing={1}>
          <Button
            variant="text"
            size="small"
            onClick={handleLoadExample}
            sx={{ color: "text.secondary" }}
          >
            Load example
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<PlayArrowIcon />}
            onClick={handleConvert}
            disabled={!input.trim()}
          >
            Convert
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Editor panels */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2,
          flex: 1,
          minHeight: 0,
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", minHeight: 400 }}>
          <ElasticTextBox
            label="Search Response"
            value={input}
            onChange={setInput}
            language="json"
            height="100%"
          />
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", minHeight: 400 }}>
          <ElasticTextBox
            label={format === "devtools" ? "Bulk Command (DevTools)" : "Bulk Body (NDJSON)"}
            value={output}
            readOnly
            language={outputLanguage}
            height="100%"
          />
          {docCount !== null && docCount > 0 && (
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Chip
                label={`${docCount} document${docCount !== 1 ? "s" : ""}`}
                size="small"
                color="primary"
                variant="outlined"
              />
              <Chip
                label={`${docCount * 2} lines`}
                size="small"
                variant="outlined"
                sx={{ color: "text.secondary", borderColor: "divider" }}
              />
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  );
}
