"use client";

import { useState, useCallback } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Alert,
  Box,
  Button,
  Chip,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import ElasticTextBox from "@/components/ElasticTextBox";
import { convertJsonNdjson, type Direction } from "./logic";

const EXAMPLE_JSON = JSON.stringify(
  [
    { _id: "1", name: "Alice", age: 30, status: "active" },
    { _id: "2", name: "Bob", age: 25, status: "inactive" },
    { _id: "3", name: "Carol", age: 35, status: "active" },
  ],
  null,
  2
);

const EXAMPLE_NDJSON = [
  JSON.stringify({ _id: "1", name: "Alice", age: 30, status: "active" }),
  JSON.stringify({ _id: "2", name: "Bob", age: 25, status: "inactive" }),
  JSON.stringify({ _id: "3", name: "Carol", age: 35, status: "active" }),
].join("\n");

export default function JsonNdjsonTool() {
  const [input, setInput] = usePersistedState<string>("json-ndjson:input", "");
  const [direction, setDirection] = usePersistedState<Direction>("json-ndjson:direction", "to-ndjson");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState<number | null>(null);
  useDirtyGuard(input !== "");

  const handleConvert = useCallback(() => {
    setError(null);
    const result = convertJsonNdjson(input, direction);
    if (result.error) {
      setError(result.error);
      setOutput("");
      setCount(null);
    } else {
      setOutput(result.output);
      setCount(result.count);
    }
  }, [input, direction]);

  const handleLoadExample = useCallback(() => {
    setInput(direction === "to-ndjson" ? EXAMPLE_JSON : EXAMPLE_NDJSON);
    setOutput("");
    setError(null);
    setCount(null);
  }, [direction]);

  const handleDirectionChange = useCallback((_: unknown, v: Direction | null) => {
    if (!v) return;
    setDirection(v);
    setOutput("");
    setError(null);
    setCount(null);
  }, []);

  const inputLabel = direction === "to-ndjson" ? "JSON Array" : "NDJSON";
  const outputLabel = direction === "to-ndjson" ? "NDJSON" : "JSON Array";
  const outputLanguage = direction === "to-ndjson" ? "plaintext" : "json";

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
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
        <Stack direction="row" sx={{ alignItems: "center" }} spacing={1}>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            Direction:
          </Typography>
          <ToggleButtonGroup
            value={direction}
            exclusive
            onChange={handleDirectionChange}
            size="small"
          >
            <Tooltip title="Convert a JSON array to NDJSON (one object per line)">
              <ToggleButton value="to-ndjson" sx={{ gap: 0.5, px: 1.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 600 }}>JSON</Typography>
                <SwapHorizIcon fontSize="inherit" />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>NDJSON</Typography>
              </ToggleButton>
            </Tooltip>
            <Tooltip title="Convert NDJSON lines to a JSON array">
              <ToggleButton value="to-json" sx={{ gap: 0.5, px: 1.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 600 }}>NDJSON</Typography>
                <SwapHorizIcon fontSize="inherit" />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>JSON</Typography>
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
            label={inputLabel}
            value={input}
            onChange={setInput}
            language={direction === "to-ndjson" ? "json" : "plaintext"}
            height="100%"
          />
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", minHeight: 400 }}>
          <ElasticTextBox
            label={outputLabel}
            value={output}
            readOnly
            language={outputLanguage}
            height="100%"
          />
          {count !== null && count > 0 && (
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Chip
                label={`${count} object${count !== 1 ? "s" : ""}`}
                size="small"
                color="primary"
                variant="outlined"
              />
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  );
}
