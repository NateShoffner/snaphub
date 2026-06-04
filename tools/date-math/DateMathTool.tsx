"use client";

import { useState, useCallback, useEffect } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Alert,
  Box,
  Chip,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowRightAltIcon from "@mui/icons-material/ArrowRightAlt";
import {
  evaluateDateMath,
  formatUTC,
  formatEpoch,
  formatRFC,
  COMMON_EXPRESSIONS,
  type ParseResult,
} from "./logic";

function CopyableRow({ label, value }: { label: string; value: string }) {
  const handleCopy = () => navigator.clipboard.writeText(value);
  return (
    <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", py: 0.75 }}>
      <Typography variant="caption" sx={{ color: "text.secondary", minWidth: 140, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, fontSize: "0.65rem" }}>
        {label}
      </Typography>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1, flex: 1 }}>
        <Typography
          variant="body2"
          sx={{ fontFamily: "monospace", fontSize: "0.82rem", color: "primary.light", wordBreak: "break-all" }}
        >
          {value}
        </Typography>
        <Tooltip title="Copy">
          <IconButton size="small" onClick={handleCopy} sx={{ color: "text.disabled", ml: "auto", flexShrink: 0 }}>
            <ContentCopyIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Tooltip>
      </Stack>
    </Stack>
  );
}

export default function DateMathTool() {
  const [expr, setExpr] = usePersistedState<string>("date-math:expr", "now-1d/d");
  const [pinNow, setPinNow] = usePersistedState<boolean>("date-math:pinNow", false);
  const [customNow, setCustomNow] = usePersistedState<string>(
    "date-math:customNow",
    new Date().toISOString().slice(0, 16)
  );
  useDirtyGuard(expr !== "now-1d/d" || pinNow);
  const [liveNow, setLiveNow] = useState<Date | null>(null);
  const [result, setResult] = useState<ParseResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Tick every second when not pinned; also sets initial value on mount
  useEffect(() => {
    setLiveNow(new Date());
    if (pinNow) return;
    const id = setInterval(() => setLiveNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [pinNow]);

  // Re-evaluate whenever expression or "now" changes
  useEffect(() => {
    const now = pinNow ? new Date(customNow) : liveNow;
    if (!now) return;
    const r = evaluateDateMath(expr, now);
    if ("error" in r) {
      setError(r.error);
      setResult(null);
    } else {
      setError(null);
      setResult(r);
    }
  }, [expr, pinNow, customNow, liveNow]);

  const handleExprChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setExpr(e.target.value);
  }, []);

  const nowDate = pinNow ? new Date(customNow) : liveNow;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, maxWidth: 860 }}>
      {/* Expression input */}
      <TextField
        value={expr}
        onChange={handleExprChange}
        placeholder="e.g. now-1d/d"
        fullWidth
        autoFocus
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Typography variant="body2" sx={{ color: "text.secondary", fontFamily: "monospace" }}>
                  expr
                </Typography>
              </InputAdornment>
            ),
            sx: { fontFamily: "monospace", fontSize: "1rem" },
          },
        }}
        sx={{
          "& .MuiOutlinedInput-root": {
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "primary.main" },
          },
        }}
      />

      {/* Common expressions */}
      <Box>
        <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", fontSize: "0.62rem", display: "block", mb: 1 }}>
          Common expressions
        </Typography>
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
          {COMMON_EXPRESSIONS.map((c) => (
            <Tooltip key={c.expr} title={c.description}>
              <Chip
                label={c.label}
                size="small"
                variant={expr === c.expr ? "filled" : "outlined"}
                color={expr === c.expr ? "primary" : "default"}
                onClick={() => setExpr(c.expr)}
                sx={{
                  fontFamily: "monospace",
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  borderColor: expr === c.expr ? "primary.main" : "divider",
                  color: expr === c.expr ? undefined : "text.secondary",
                }}
              />
            </Tooltip>
          ))}
        </Stack>
      </Box>

      <Divider />

      {/* "now" anchor control */}
      <Stack direction="row" sx={{ alignItems: "center", gap: 2, flexWrap: "wrap" }}>
        <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
          <AccessTimeIcon sx={{ fontSize: 16, color: "text.secondary" }} />
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            <strong style={{ color: "inherit" }}>now</strong> ={" "}
            <span style={{ fontFamily: "monospace", fontSize: "0.82rem" }}>
              {nowDate ? formatUTC(nowDate) : "—"}
            </span>
          </Typography>
        </Stack>

        <FormControlLabel
          control={
            <Switch
              checked={pinNow}
              onChange={(e) => setPinNow(e.target.checked)}
              size="small"
              color="primary"
            />
          }
          label={<Typography variant="body2">Pin &ldquo;now&rdquo;</Typography>}
          sx={{ ml: 0 }}
        />

        {pinNow && (
          <TextField
            type="datetime-local"
            value={customNow}
            onChange={(e) => setCustomNow(e.target.value)}
            size="small"
            sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
          />
        )}
      </Stack>

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ fontFamily: "monospace", fontSize: "0.82rem" }}>
          {error}
        </Alert>
      )}

      {/* Result */}
      {result && (
        <Stack spacing={2}>
          {/* Result formats */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", fontSize: "0.62rem", color: "text.secondary", display: "block", mb: 1 }}>
              Result
            </Typography>
            <Divider sx={{ mb: 1.5 }} />
            <CopyableRow label="ISO 8601 (UTC)" value={result.result.toISOString()} />
            <CopyableRow label="UTC readable" value={formatUTC(result.result)} />
            <CopyableRow label="Epoch ms" value={formatEpoch(result.result)} />
            <CopyableRow label="RFC 2822" value={formatRFC(result.result)} />
            <CopyableRow label="Local time" value={result.result.toLocaleString()} />
          </Paper>

          {/* Step breakdown: only show when there's more than just the anchor */}
          {result.steps.length > 1 && (
            <Paper sx={{ p: 2 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", fontSize: "0.62rem", color: "text.secondary", display: "block", mb: 1.5 }}>
                Step-by-step
              </Typography>
              <Stack spacing={0}>
                {result.steps.map((step, i) => (
                  <Box key={i}>
                    <Stack direction="row" sx={{ alignItems: "center", gap: 1.5, py: 0.75 }}>
                      <Box sx={{ minWidth: 24, textAlign: "center" }}>
                        {i === 0 ? (
                          <Typography variant="caption" sx={{ color: "text.disabled", fontSize: "0.65rem", fontWeight: 700 }}>
                            0
                          </Typography>
                        ) : (
                          <ArrowRightAltIcon sx={{ fontSize: 16, color: "primary.main" }} />
                        )}
                      </Box>
                      <Typography
                        variant="body2"
                        sx={{
                          fontFamily: "monospace",
                          fontSize: "0.78rem",
                          color: "text.secondary",
                          minWidth: 220,
                        }}
                      >
                        {step.op}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontFamily: "monospace",
                          fontSize: "0.82rem",
                          color: i === result.steps.length - 1 ? "primary.light" : "text.primary",
                          fontWeight: i === result.steps.length - 1 ? 600 : 400,
                        }}
                      >
                        {formatUTC(step.result)}
                      </Typography>
                    </Stack>
                    {i < result.steps.length - 1 && <Divider sx={{ opacity: 0.4 }} />}
                  </Box>
                ))}
              </Stack>
            </Paper>
          )}
        </Stack>
      )}
    </Box>
  );
}
