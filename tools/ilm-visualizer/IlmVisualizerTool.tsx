"use client";

import { useState, useEffect } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import { Alert, Box, Chip, Divider, Paper, Stack, Tooltip, Typography } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ElasticTextBox from "@/components/ElasticTextBox";
import { parsePolicy, PHASE_ORDER, EXAMPLE_POLICY, type ParsedPhase, type PhaseName } from "./logic";

const PHASE_STYLE: Record<PhaseName, { color: string; bg: string }> = {
  hot:    { color: "#E07B39", bg: "rgba(224,123,57,0.08)" },
  warm:   { color: "#D4A017", bg: "rgba(212,160,23,0.08)" },
  cold:   { color: "#00BFB3", bg: "rgba(0,191,179,0.08)" },
  frozen: { color: "#54B3D6", bg: "rgba(84,179,214,0.08)" },
  delete: { color: "#8A8FA0", bg: "rgba(138,143,160,0.08)" },
};

const ACTION_LABEL: Record<string, string> = {
  rollover: "Rollover",
  shrink: "Shrink",
  forcemerge: "Force merge",
  set_priority: "Priority",
  searchable_snapshot: "Searchable snapshot",
  freeze: "Freeze",
  readonly: "Read-only",
  delete: "Delete",
  unfollow: "Unfollow",
  migrate: "Migrate",
  downsample: "Downsample",
  wait_for_snapshot: "Wait for snapshot",
};

function PhaseCard({ phase }: { phase: ParsedPhase }) {
  const { color, bg } = PHASE_STYLE[phase.name];
  return (
    <Paper
      elevation={0}
      sx={{
        minWidth: 190,
        maxWidth: 240,
        flex: "0 0 auto",
        border: "1px solid",
        borderColor: color,
        borderLeft: `4px solid ${color}`,
        bgcolor: bg,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box sx={{ px: 1.5, py: 1, borderBottom: "1px solid", borderColor: "divider" }}>
        <Typography
          variant="caption"
          sx={{ fontWeight: 800, textTransform: "uppercase", letterSpacing: 1, color, fontSize: "0.7rem" }}
        >
          {phase.name}
        </Typography>
        {phase.minAge && phase.minAge !== "0ms" && (
          <Chip
            label={`after ${phase.minAge}`}
            size="small"
            sx={{
              ml: 1,
              height: 16,
              fontSize: "0.58rem",
              fontWeight: 600,
              bgcolor: "transparent",
              border: "1px solid",
              borderColor: color,
              color,
            }}
          />
        )}
      </Box>

      <Box sx={{ px: 1.5, py: 1.25, display: "flex", flexDirection: "column", gap: 0.75 }}>
        {phase.actions.length === 0 ? (
          <Typography variant="caption" sx={{ color: "text.disabled", fontStyle: "italic" }}>
            No actions
          </Typography>
        ) : (
          phase.actions.map((action) => (
            <Tooltip
              key={action.name}
              title={action.detail || ""}
              placement="top"
              disableHoverListener={!action.detail}
            >
              <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.75 }}>
                <Typography
                  variant="caption"
                  sx={{ color: "text.primary", fontWeight: 600, fontSize: "0.72rem", whiteSpace: "nowrap" }}
                >
                  {ACTION_LABEL[action.name] ?? action.name}
                </Typography>
                {action.detail && (
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary", fontSize: "0.68rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                  >
                    {action.detail}
                  </Typography>
                )}
              </Box>
            </Tooltip>
          ))
        )}
      </Box>
    </Paper>
  );
}

function PhaseConnector({ toAge }: { toAge: string | null }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, px: 0.5 }}>
      {toAge && toAge !== "0ms" ? (
        <Typography variant="caption" sx={{ fontSize: "0.62rem", color: "text.disabled", mb: 0.25, whiteSpace: "nowrap" }}>
          {toAge}
        </Typography>
      ) : (
        <Box sx={{ height: 18 }} />
      )}
      <ArrowForwardIcon sx={{ fontSize: 18, color: "text.disabled" }} />
    </Box>
  );
}

export default function IlmVisualizerTool() {
  const [input, setInput] = usePersistedState<string>("ilm-visualizer:input", EXAMPLE_POLICY);
  const [phases, setPhases] = useState<ParsedPhase[]>([]);
  const [error, setError] = useState<string | null>(null);
  useDirtyGuard(input !== EXAMPLE_POLICY && input !== "");

  useEffect(() => {
    if (!input.trim()) {
      setPhases([]);
      setError(null);
      return;
    }
    const result = parsePolicy(input);
    if ("error" in result) {
      setError(result.error);
      setPhases([]);
    } else {
      setError(null);
      setPhases(result.phases);
    }
  }, [input]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ fontFamily: "monospace", fontSize: "0.82rem" }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1.4fr" },
          gap: 2,
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* Input */}
        <Box sx={{ minHeight: 400 }}>
          <ElasticTextBox
            label="ILM Policy"
            value={input}
            onChange={setInput}
            language="json"
            height="100%"
          />
        </Box>

        {/* Diagram */}
        <Paper
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            display: "flex",
            flexDirection: "column",
            minHeight: 300,
            overflow: "hidden",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              px: 1.5,
              py: 0.75,
              fontWeight: 700,
              letterSpacing: 0.5,
              textTransform: "uppercase",
              fontSize: "0.6rem",
              color: "text.secondary",
              borderBottom: "1px solid",
              borderColor: "divider",
              display: "block",
            }}
          >
            Lifecycle Flow
          </Typography>

          {phases.length === 0 ? (
            <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Typography variant="body2" sx={{ color: "text.disabled", fontStyle: "italic" }}>
                Paste an ILM policy to visualize
              </Typography>
            </Box>
          ) : (
            <Box sx={{ flex: 1, overflow: "auto", p: 2.5 }}>
              {/* Phase flow */}
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0, mb: 3 }}>
                {phases.map((phase, i) => (
                  <Box key={phase.name} sx={{ display: "flex", alignItems: "flex-start" }}>
                    {i > 0 && <PhaseConnector toAge={phase.minAge} />}
                    <PhaseCard phase={phase} />
                  </Box>
                ))}
              </Box>

              <Divider sx={{ mb: 2 }} />

              {/* Phase summary table */}
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, fontSize: "0.6rem", color: "text.secondary", display: "block", mb: 1 }}>
                Summary
              </Typography>
              <Stack spacing={0.5}>
                {PHASE_ORDER.filter((p) => phases.some((ph) => ph.name === p)).map((phaseName) => {
                  const phase = phases.find((ph) => ph.name === phaseName)!;
                  const { color } = PHASE_STYLE[phaseName];
                  return (
                    <Box key={phaseName} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Typography
                        variant="caption"
                        sx={{ minWidth: 52, fontWeight: 700, textTransform: "uppercase", fontSize: "0.62rem", color }}
                      >
                        {phaseName}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "text.disabled", minWidth: 56, fontSize: "0.68rem" }}>
                        {phase.minAge && phase.minAge !== "0ms" ? phase.minAge : "immediate"}
                      </Typography>
                      <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                        {phase.actions.map((a) => (
                          <Chip
                            key={a.name}
                            label={ACTION_LABEL[a.name] ?? a.name}
                            size="small"
                            variant="outlined"
                            sx={{ height: 18, fontSize: "0.6rem", color: "text.secondary", borderColor: "divider" }}
                          />
                        ))}
                      </Box>
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
}
