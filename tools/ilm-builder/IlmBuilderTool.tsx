"use client";

import { useState, useCallback } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Box,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutlined";
import ElasticTextBox from "@/components/ElasticTextBox";
import {
  PHASE_ORDER,
  PHASE_ACTIONS,
  ACTION_LABELS,
  DEFAULT_PHASE_SETTINGS,
  DEFAULT_ACTION_CONFIG,
  generatePolicy,
  type PhaseName,
  type PhaseSettings,
  type PhaseActions,
} from "./logic";

const PHASE_STYLE: Record<PhaseName, { color: string; bg: string }> = {
  hot:    { color: "#E07B39", bg: "rgba(224,123,57,0.08)" },
  warm:   { color: "#D4A017", bg: "rgba(212,160,23,0.08)" },
  cold:   { color: "#00BFB3", bg: "rgba(0,191,179,0.08)" },
  frozen: { color: "#54B3D6", bg: "rgba(84,179,214,0.08)" },
  delete: { color: "#8A8FA0", bg: "rgba(138,143,160,0.08)" },
};

export default function IlmBuilderTool() {
  const [activePhases, setActivePhases] = usePersistedState<PhaseName[]>("ilm-builder:activePhases", []);
  const [settings, setSettings] = usePersistedState<Record<PhaseName, PhaseSettings>>(
    "ilm-builder:settings",
    Object.fromEntries(
      PHASE_ORDER.map((p) => [p, structuredClone(DEFAULT_PHASE_SETTINGS[p])])
    ) as Record<PhaseName, PhaseSettings>
  );
  const [policyName, setPolicyName] = usePersistedState<string>("ilm-builder:policyName", "my-policy");
  const [selectedPhase, setSelectedPhase] = useState<PhaseName | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  useDirtyGuard(activePhases.length > 0);

  const addPhase = useCallback((phase: PhaseName) => {
    setActivePhases((prev) => {
      if (prev.includes(phase)) return prev;
      return [...prev, phase].sort((a, b) => PHASE_ORDER.indexOf(a) - PHASE_ORDER.indexOf(b));
    });
    setSelectedPhase(phase);
  }, []);

  const removePhase = useCallback((phase: PhaseName) => {
    setActivePhases((prev) => prev.filter((p) => p !== phase));
    setSelectedPhase((prev) => (prev === phase ? null : prev));
  }, []);

  const updateSettings = useCallback(
    (phase: PhaseName, updater: (prev: PhaseSettings) => PhaseSettings) => {
      setSettings((prev) => ({ ...prev, [phase]: updater(prev[phase]) }));
    },
    []
  );

  const toggleAction = useCallback(
    (phase: PhaseName, action: keyof PhaseActions, enabled: boolean) => {
      updateSettings(phase, (prev) => {
        const actions = { ...prev.actions } as Record<string, unknown>;
        if (enabled) {
          actions[action] = structuredClone(DEFAULT_ACTION_CONFIG[action]);
        } else {
          delete actions[action];
        }
        return { ...prev, actions: actions as PhaseActions };
      });
    },
    [updateSettings]
  );

  const availablePhases = PHASE_ORDER.filter((p) => !activePhases.includes(p));
  const generated = generatePolicy(activePhases, settings, policyName);
  const sel = selectedPhase;
  const selSettings = sel ? settings[sel] : null;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
      {/* Header: policy name + phase palette */}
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
        <TextField
          label="Policy name"
          value={policyName}
          onChange={(e) => setPolicyName(e.target.value)}
          size="small"
          sx={{ minWidth: 220, "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Typography variant="caption" sx={{ fontFamily: "monospace", color: "text.disabled" }}>
                    _ilm/policy/
                  </Typography>
                </InputAdornment>
              ),
            },
          }}
        />

        <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", sm: "block" } }} />

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          <Typography variant="caption" sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
            Add phase:
          </Typography>
          {availablePhases.length === 0 ? (
            <Typography variant="caption" sx={{ color: "text.disabled", fontStyle: "italic" }}>
              All phases added
            </Typography>
          ) : (
            availablePhases.map((phase) => (
              <Tooltip key={phase} title="Drag to timeline or click to add">
                <Chip
                  label={phase}
                  size="small"
                  draggable
                  onClick={() => addPhase(phase)}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("phase", phase);
                    e.dataTransfer.effectAllowed = "copy";
                  }}
                  sx={{
                    fontWeight: 700,
                    textTransform: "uppercase",
                    fontSize: "0.65rem",
                    letterSpacing: 0.5,
                    cursor: "grab",
                    border: "1px solid",
                    borderColor: PHASE_STYLE[phase].color,
                    color: PHASE_STYLE[phase].color,
                    bgcolor: "transparent",
                    "&:hover": { bgcolor: PHASE_STYLE[phase].bg },
                    "&:active": { cursor: "grabbing" },
                  }}
                />
              </Tooltip>
            ))
          )}
        </Box>
      </Stack>

      {/* Main area: timeline + config panel */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 300px" },
          gap: 2,
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* Timeline canvas */}
        <Paper
          elevation={0}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            const phase = e.dataTransfer.getData("phase") as PhaseName;
            if (phase && PHASE_ORDER.includes(phase)) addPhase(phase);
          }}
          sx={{
            border: "1px solid",
            borderColor: isDragOver ? "primary.main" : "divider",
            bgcolor: isDragOver ? "rgba(0,191,179,0.04)" : "background.paper",
            transition: "border-color 0.15s, background-color 0.15s",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              px: 1.5, py: 0.75,
              display: "block",
              fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase",
              fontSize: "0.6rem", color: "text.secondary",
              borderBottom: "1px solid", borderColor: "divider",
            }}
          >
            Lifecycle Timeline
          </Typography>

          <Box sx={{ flex: 1, overflowY: "auto", p: 2.5 }}>
            {activePhases.length === 0 ? (
              <Box
                sx={{
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  minHeight: 160,
                  border: "2px dashed",
                  borderColor: isDragOver ? "primary.main" : "divider",
                  borderRadius: 1, gap: 1,
                }}
              >
                <AddCircleOutlineIcon sx={{ fontSize: 32, color: "text.disabled" }} />
                <Typography variant="body2" sx={{ color: "text.disabled" }}>
                  Drag phases here or click them in the palette above
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: "flex", alignItems: "flex-start", flexWrap: "wrap", gap: 0.5 }}>
                {activePhases.map((phase, i) => {
                  const { color, bg } = PHASE_STYLE[phase];
                  const isSelected = selectedPhase === phase;
                  const actionCount = Object.keys(settings[phase].actions).length;

                  return (
                    <Box key={phase} sx={{ display: "flex", alignItems: "flex-start" }}>
                      {i > 0 && (
                        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", mt: 1.5, mx: 0.75 }}>
                          <Typography variant="caption" sx={{ fontSize: "0.6rem", color: "text.disabled", mb: 0.25 }}>
                            {settings[phase].minAge}
                          </Typography>
                          <ArrowForwardIcon sx={{ fontSize: 16, color: "text.disabled" }} />
                        </Box>
                      )}

                      <Paper
                        elevation={0}
                        onClick={() => setSelectedPhase(isSelected ? null : phase)}
                        sx={{
                          width: 110,
                          border: "1px solid",
                          borderColor: isSelected ? color : "divider",
                          borderLeft: `3px solid ${color}`,
                          bgcolor: isSelected ? bg : "transparent",
                          cursor: "pointer",
                          transition: "border-color 0.15s, background-color 0.15s",
                          "&:hover": { borderColor: color, bgcolor: bg },
                          position: "relative",
                        }}
                      >
                        <IconButton
                          size="small"
                          onClick={(e) => { e.stopPropagation(); removePhase(phase); }}
                          sx={{ position: "absolute", top: 2, right: 2, p: 0.25 }}
                        >
                          <CloseIcon sx={{ fontSize: 11, color: "text.disabled" }} />
                        </IconButton>
                        <Box sx={{ px: 1.25, pt: 1.25, pb: 1 }}>
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 800, textTransform: "uppercase", fontSize: "0.68rem", color, display: "block", letterSpacing: 0.5 }}
                          >
                            {phase}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "text.disabled", fontSize: "0.62rem" }}>
                            {actionCount} action{actionCount !== 1 ? "s" : ""}
                          </Typography>
                        </Box>
                      </Paper>
                    </Box>
                  );
                })}
              </Box>
            )}
          </Box>
        </Paper>

        {/* Config panel */}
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
              px: 1.5, py: 0.75,
              display: "block",
              fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase",
              fontSize: "0.6rem", color: sel ? PHASE_STYLE[sel].color : "text.secondary",
              borderBottom: "1px solid", borderColor: "divider",
            }}
          >
            {sel ? `Configure: ${sel}` : "Configuration"}
          </Typography>

          {!sel ? (
            <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", p: 3 }}>
              <Typography variant="body2" sx={{ color: "text.disabled", fontStyle: "italic", textAlign: "center" }}>
                Click a phase in the timeline to configure it
              </Typography>
            </Box>
          ) : (
            <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
              {/* Timing */}
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, fontSize: "0.6rem", color: "text.secondary", display: "block", mb: 1 }}>
                Timing
              </Typography>
              {sel === "hot" ? (
                <Typography variant="caption" sx={{ color: "text.disabled", fontSize: "0.72rem", display: "block", mb: 2 }}>
                  Hot phase is always immediate (min_age: 0ms)
                </Typography>
              ) : (
                <TextField
                  label="min_age"
                  size="small"
                  fullWidth
                  value={selSettings!.minAge}
                  onChange={(e) => updateSettings(sel, (prev) => ({ ...prev, minAge: e.target.value }))}
                  placeholder="e.g. 30d, 24h, 1w"
                  sx={{ mb: 2, "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                />
              )}

              <Divider sx={{ mb: 2 }} />

              {/* Actions */}
              <Typography variant="caption" sx={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5, fontSize: "0.6rem", color: "text.secondary", display: "block", mb: 1.5 }}>
                Actions
              </Typography>

              <Stack spacing={2}>
                {PHASE_ACTIONS[sel].map((actionKey) => {
                  const isEnabled = actionKey in selSettings!.actions;
                  const cfg = (selSettings!.actions as Record<string, unknown>)[actionKey];
                  const { color } = PHASE_STYLE[sel];

                  return (
                    <Box key={actionKey}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={isEnabled}
                            onChange={(e) => toggleAction(sel, actionKey, e.target.checked)}
                            size="small"
                            sx={{ color: "text.disabled", "&.Mui-checked": { color } }}
                          />
                        }
                        label={
                          <Typography variant="body2" sx={{ fontSize: "0.82rem", fontWeight: isEnabled ? 600 : 400 }}>
                            {ACTION_LABELS[actionKey]}
                          </Typography>
                        }
                        sx={{ m: 0 }}
                      />

                      {isEnabled && actionKey === "rollover" && (
                        <Stack spacing={1} sx={{ ml: 3.5, mt: 0.75 }}>
                          {(["maxAge", "maxPrimaryShardSize", "maxDocs"] as const).map((field) => (
                            <TextField
                              key={field}
                              label={field === "maxAge" ? "Max age" : field === "maxPrimaryShardSize" ? "Max shard size" : "Max docs"}
                              size="small"
                              value={(cfg as { maxAge: string; maxPrimaryShardSize: string; maxDocs: string })[field]}
                              placeholder={field === "maxAge" ? "e.g. 30d" : field === "maxPrimaryShardSize" ? "e.g. 50gb" : "optional"}
                              onChange={(e) =>
                                updateSettings(sel, (prev) => ({
                                  ...prev,
                                  actions: { ...prev.actions, rollover: { ...(prev.actions.rollover!), [field]: e.target.value } },
                                }))
                              }
                              sx={{ "& input": { fontFamily: "monospace", fontSize: "0.78rem" } }}
                            />
                          ))}
                        </Stack>
                      )}

                      {isEnabled && actionKey === "shrink" && (
                        <Box sx={{ ml: 3.5, mt: 0.75 }}>
                          <TextField
                            label="Number of shards"
                            size="small"
                            type="number"
                            value={(cfg as { numberOfShards: number }).numberOfShards}
                            onChange={(e) => {
                              const v = parseInt(e.target.value, 10);
                              if (v > 0) updateSettings(sel, (prev) => ({ ...prev, actions: { ...prev.actions, shrink: { numberOfShards: v } } }));
                            }}
                            slotProps={{ htmlInput: { min: 1 } }}
                            sx={{ "& input": { fontFamily: "monospace", fontSize: "0.78rem" } }}
                          />
                        </Box>
                      )}

                      {isEnabled && actionKey === "forcemerge" && (
                        <Box sx={{ ml: 3.5, mt: 0.75 }}>
                          <TextField
                            label="Max segments"
                            size="small"
                            type="number"
                            value={(cfg as { maxNumSegments: number }).maxNumSegments}
                            onChange={(e) => {
                              const v = parseInt(e.target.value, 10);
                              if (v > 0) updateSettings(sel, (prev) => ({ ...prev, actions: { ...prev.actions, forcemerge: { maxNumSegments: v } } }));
                            }}
                            slotProps={{ htmlInput: { min: 1 } }}
                            sx={{ "& input": { fontFamily: "monospace", fontSize: "0.78rem" } }}
                          />
                        </Box>
                      )}

                      {isEnabled && actionKey === "set_priority" && (
                        <Box sx={{ ml: 3.5, mt: 0.75 }}>
                          <TextField
                            label="Priority"
                            size="small"
                            type="number"
                            value={(cfg as { priority: number }).priority}
                            onChange={(e) => {
                              const v = parseInt(e.target.value, 10);
                              if (!isNaN(v) && v >= 0) updateSettings(sel, (prev) => ({ ...prev, actions: { ...prev.actions, set_priority: { priority: v } } }));
                            }}
                            slotProps={{ htmlInput: { min: 0 } }}
                            sx={{ "& input": { fontFamily: "monospace", fontSize: "0.78rem" } }}
                          />
                        </Box>
                      )}

                      {isEnabled && actionKey === "searchable_snapshot" && (
                        <Box sx={{ ml: 3.5, mt: 0.75 }}>
                          <TextField
                            label="Snapshot repository"
                            size="small"
                            value={(cfg as { snapshotRepository: string }).snapshotRepository}
                            placeholder="e.g. my-snapshot-repo"
                            onChange={(e) =>
                              updateSettings(sel, (prev) => ({
                                ...prev,
                                actions: { ...prev.actions, searchable_snapshot: { snapshotRepository: e.target.value } },
                              }))
                            }
                            sx={{ "& input": { fontFamily: "monospace", fontSize: "0.78rem" } }}
                          />
                        </Box>
                      )}

                      {isEnabled && actionKey === "wait_for_snapshot" && (
                        <Box sx={{ ml: 3.5, mt: 0.75 }}>
                          <TextField
                            label="SLM policy name"
                            size="small"
                            value={(cfg as { policy: string }).policy}
                            placeholder="e.g. my-slm-policy"
                            onChange={(e) =>
                              updateSettings(sel, (prev) => ({
                                ...prev,
                                actions: { ...prev.actions, wait_for_snapshot: { policy: e.target.value } },
                              }))
                            }
                            sx={{ "& input": { fontFamily: "monospace", fontSize: "0.78rem" } }}
                          />
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            </Box>
          )}
        </Paper>
      </Box>

      {/* Generated output */}
      <Box sx={{ height: 220, flexShrink: 0 }}>
        <ElasticTextBox
          label="Generated Policy"
          value={generated}
          readOnly
          language="devtools"
          height="100%"
        />
      </Box>
    </Box>
  );
}
