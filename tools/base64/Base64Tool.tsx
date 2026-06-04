"use client";

import { useMemo } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Alert,
  Box,
  Chip,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import ElasticTextBox from "@/components/ElasticTextBox";
import { convertBase64, type Direction, type Variant } from "./logic";

export default function Base64Tool() {
  const [input, setInput] = usePersistedState<string>("base64:input", "");
  const [direction, setDirection] = usePersistedState<Direction>("base64:direction", "encode");
  const [variant, setVariant] = usePersistedState<Variant>("base64:variant", "standard");
  useDirtyGuard(input !== "");

  const result = useMemo(() => convertBase64(input, direction, variant), [input, direction, variant]);

  const handleDirectionChange = (_: unknown, v: Direction | null) => {
    if (!v) return;
    setDirection(v);
  };

  const inputLabel = direction === "encode" ? "Plain Text" : "Base64";
  const outputLabel = direction === "encode" ? "Base64" : "Plain Text";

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
        <ToggleButtonGroup
          value={direction}
          exclusive
          onChange={handleDirectionChange}
          size="small"
        >
          <ToggleButton value="encode" sx={{ px: 2 }}>
            <Typography variant="caption" sx={{ fontWeight: 600 }}>Encode</Typography>
          </ToggleButton>
          <ToggleButton value="decode" sx={{ px: 2 }}>
            <Typography variant="caption" sx={{ fontWeight: 600 }}>Decode</Typography>
          </ToggleButton>
        </ToggleButtonGroup>

        <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", sm: "block" } }} />

        <FormControlLabel
          control={
            <Switch
              checked={variant === "url-safe"}
              onChange={(e) => setVariant(e.target.checked ? "url-safe" : "standard")}
              size="small"
              color="primary"
            />
          }
          label={<Typography variant="body2">URL-safe</Typography>}
        />
      </Stack>

      {result.error && input.trim() && (
        <Alert severity="error">{result.error}</Alert>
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
            language="plaintext"
            height="100%"
          />
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", minHeight: 400 }}>
          <ElasticTextBox
            label={outputLabel}
            value={result.output}
            readOnly
            language="plaintext"
            height="100%"
          />
          {result.output && !result.error && (
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Chip
                label={`${input.length} chars in`}
                size="small"
                variant="outlined"
                sx={{ color: "text.secondary", borderColor: "divider" }}
              />
              <Chip
                label={`${result.output.length} chars out`}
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
