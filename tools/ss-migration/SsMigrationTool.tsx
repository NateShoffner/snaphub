"use client";

import { useState } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Alert,
  Box,
  Checkbox,
  Chip,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ElasticTextBox from "@/components/ElasticTextBox";
import {
  INITIAL_STATE,
  PREFIX_PRESETS,
  STORAGE_OPTIONS,
  clusterLabel,
  generateRunbook,
  generateSteps,
  resolveNames,
  validate,
  type MigrationState,
} from "./logic";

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

function CheckboxRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <FormControlLabel
      control={<Checkbox checked={checked} onChange={(e) => onChange(e.target.checked)} size="small" />}
      label={
        <Typography variant="body2" sx={{ fontSize: "0.82rem" }}>
          {label}
        </Typography>
      }
      sx={{ m: 0 }}
    />
  );
}

const monoField = { "& input": { fontFamily: "monospace", fontSize: "0.82rem" } };
const monoSelect = { fontFamily: "monospace", fontSize: "0.82rem" };

export default function SsMigrationTool() {
  const [s, setS] = usePersistedState<MigrationState>("ss-migration:state", INITIAL_STATE);
  const [selected, setSelected] = useState<number | "all">("all");

  useDirtyGuard(s.dataStream !== "" || s.backingIndex !== "" || s.snapshotName !== "");

  const set = <K extends keyof MigrationState>(key: K, value: MigrationState[K]) =>
    setS((prev) => ({ ...prev, [key]: value }));

  const names = resolveNames(s);
  const steps = generateSteps(s);
  const issues = validate(s);

  const activeTab = selected !== "all" && !steps.some((st) => st.id === selected) ? "all" : selected;
  const generated = generateRunbook(s, activeTab);
  const activeStep = activeTab === "all" ? null : steps.find((st) => st.id === activeTab) ?? null;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "400px 1fr" },
        gap: 2,
        height: "100%",
        minHeight: 0,
      }}
    >
      {/* Form panel */}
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
            px: 1.5,
            py: 0.75,
            display: "block",
            fontWeight: 700,
            letterSpacing: 0.5,
            textTransform: "uppercase",
            fontSize: "0.6rem",
            color: "text.secondary",
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          Migration Parameters
        </Typography>

        <Box sx={{ flex: 1, overflowY: "auto", p: 2, display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* Clusters */}
          <Box>
            <SectionLabel>Clusters</SectionLabel>
            <Stack direction="row" spacing={1}>
              <TextField
                label="Source label"
                size="small"
                value={s.sourceLabel}
                onChange={(e) => set("sourceLabel", e.target.value)}
                placeholder="Source cluster"
                sx={{ flex: 1, ...monoField }}
              />
              <TextField
                label="Target label"
                size="small"
                value={s.targetLabel}
                onChange={(e) => set("targetLabel", e.target.value)}
                placeholder="Target cluster"
                sx={{ flex: 1, ...monoField }}
              />
            </Stack>
          </Box>

          <Divider />

          {/* Data stream */}
          <Box>
            <SectionLabel>Data stream and index</SectionLabel>
            <Stack spacing={1.5}>
              <TextField
                label="Data stream"
                size="small"
                fullWidth
                value={s.dataStream}
                onChange={(e) => set("dataStream", e.target.value)}
                placeholder="logs-my_dataset-default"
                sx={monoField}
              />
              <TextField
                label="Canonical backing index"
                size="small"
                fullWidth
                value={s.backingIndex}
                onChange={(e) => set("backingIndex", e.target.value)}
                placeholder=".ds-logs-my_dataset-default-2025.12.03-000002"
                helperText="Name without a partial- or restored- prefix"
                sx={monoField}
              />
              <TextField
                label="Source on-disk prefix"
                size="small"
                fullWidth
                value={s.sourceIndexPrefix}
                onChange={(e) => set("sourceIndexPrefix", e.target.value)}
                placeholder="partial-"
                helperText={`Reads on the source as ${names.sourceIndex}`}
                sx={monoField}
              />
              <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", gap: 0.75 }}>
                {PREFIX_PRESETS.map((p) => (
                  <Chip
                    key={p || "none"}
                    size="small"
                    label={p === "" ? "(none)" : p}
                    variant={s.sourceIndexPrefix === p ? "filled" : "outlined"}
                    color={s.sourceIndexPrefix === p ? "primary" : "default"}
                    onClick={() => set("sourceIndexPrefix", p)}
                    sx={{ fontFamily: "monospace", fontSize: "0.68rem" }}
                  />
                ))}
              </Stack>
            </Stack>
          </Box>

          <Divider />

          {/* Snapshot */}
          <Box>
            <SectionLabel>Snapshot</SectionLabel>
            <Stack spacing={1.5}>
              <TextField
                label="Source repository"
                size="small"
                fullWidth
                value={s.sourceRepo}
                onChange={(e) => set("sourceRepo", e.target.value)}
                placeholder="my-frozen-repo"
                sx={monoField}
              />
              <TextField
                label="Snapshot name"
                size="small"
                fullWidth
                value={s.snapshotName}
                onChange={(e) => set("snapshotName", e.target.value)}
                placeholder="2026.05.01-.ds-logs-...-000008-abc123"
                sx={monoField}
              />
              <TextField
                label="Target repository"
                size="small"
                fullWidth
                value={s.targetRepo}
                onChange={(e) => set("targetRepo", e.target.value)}
                placeholder="my-readonly-repo"
                helperText="Registered on the target, pointing at the same object store"
                sx={monoField}
              />
            </Stack>
          </Box>

          <Divider />

          {/* Mount */}
          <Box>
            <SectionLabel>Mount</SectionLabel>
            <Stack spacing={1.5}>
              <FormControl size="small" fullWidth>
                <InputLabel>Storage</InputLabel>
                <Select
                  label="Storage"
                  value={s.mountStorage}
                  onChange={(e) => set("mountStorage", e.target.value as MigrationState["mountStorage"])}
                  sx={monoSelect}
                >
                  {STORAGE_OPTIONS.map((o) => (
                    <MenuItem key={o.value} value={o.value} sx={monoSelect}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <CheckboxRow
                checked={s.renameEnabled}
                onChange={(v) => set("renameEnabled", v)}
                label="rename mounted index"
              />
              {s.renameEnabled && (
                <TextField
                  label="Rename prefix"
                  size="small"
                  fullWidth
                  value={s.renamePrefix}
                  onChange={(e) => set("renamePrefix", e.target.value)}
                  placeholder="restored-"
                  sx={monoField}
                />
              )}
              <TextField
                label="index.number_of_replicas"
                size="small"
                fullWidth
                type="number"
                value={s.numberOfReplicas}
                onChange={(e) => set("numberOfReplicas", e.target.value)}
                placeholder="0"
                sx={monoField}
              />
              <TextField
                label="ignore_index_settings (comma-separated)"
                size="small"
                fullWidth
                value={s.ignoreIndexSettings}
                onChange={(e) => set("ignoreIndexSettings", e.target.value)}
                placeholder="index.refresh_interval"
                sx={monoField}
              />
              <Box sx={{ height: 120 }}>
                <ElasticTextBox
                  label="extra index_settings (JSON, optional)"
                  value={s.extraIndexSettings}
                  onChange={(v) => set("extraIndexSettings", v)}
                  language="json"
                  height="100%"
                />
              </Box>
              <CheckboxRow
                checked={s.waitForCompletion}
                onChange={(v) => set("waitForCompletion", v)}
                label="wait_for_completion"
              />
            </Stack>
          </Box>

          <Divider />

          {/* ILM */}
          <Box>
            <SectionLabel>Lifecycle policy</SectionLabel>
            <Stack spacing={1.5}>
              <TextField
                label="Restored ILM policy name"
                size="small"
                fullWidth
                value={s.ilmPolicyName}
                onChange={(e) => set("ilmPolicyName", e.target.value)}
                placeholder="my-logs-deleteonly-restored-indices"
                sx={monoField}
              />
              <CheckboxRow
                checked={s.includePolicyCreation}
                onChange={(v) => set("includePolicyCreation", v)}
                label="include the PUT _ilm/policy call"
              />
              {s.includePolicyCreation && (
                <>
                  <TextField
                    label="delete phase min_age"
                    size="small"
                    fullWidth
                    value={s.deleteMinAge}
                    onChange={(e) => set("deleteMinAge", e.target.value)}
                    placeholder="190d"
                    sx={monoField}
                  />
                  <CheckboxRow
                    checked={s.deleteSearchableSnapshot}
                    onChange={(v) => set("deleteSearchableSnapshot", v)}
                    label="delete_searchable_snapshot"
                  />
                </>
              )}
              <CheckboxRow
                checked={s.reapplyIlm}
                onChange={(v) => set("reapplyIlm", v)}
                label="remove and re-apply ILM after mount"
              />
            </Stack>
          </Box>

          <Divider />

          {/* Steps */}
          <Box>
            <SectionLabel>Runbook options</SectionLabel>
            <Stack spacing={0.5}>
              <CheckboxRow
                checked={s.createDataStreamIfMissing}
                onChange={(v) => set("createDataStreamIfMissing", v)}
                label="include data stream creation calls"
              />
              <CheckboxRow
                checked={s.attachToDataStream}
                onChange={(v) => set("attachToDataStream", v)}
                label="attach the mount to the data stream"
              />
              <CheckboxRow
                checked={s.verifyCounts}
                onChange={(v) => set("verifyCounts", v)}
                label="include document count validation"
              />
              <CheckboxRow
                checked={s.includeNotes}
                onChange={(v) => set("includeNotes", v)}
                label="include explanatory comments"
              />
            </Stack>
          </Box>
        </Box>
      </Paper>

      {/* Output panel */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, minHeight: 400, minWidth: 0 }}>
        <Paper
          elevation={0}
          sx={{ border: "1px solid", borderColor: "divider", bgcolor: "background.paper", overflow: "hidden" }}
        >
          <Tabs
            value={activeTab}
            onChange={(_, v: number | "all") => setSelected(v)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              minHeight: 40,
              "& .MuiTab-root": {
                minHeight: 40,
                fontSize: "0.72rem",
                textTransform: "none",
                letterSpacing: 0.2,
              },
            }}
          >
            <Tab value="all" label="Full runbook" />
            {steps.map((step) => (
              <Tab
                key={step.id}
                value={step.id}
                label={`${step.id}. ${step.title}`}
                sx={{ maxWidth: 220 }}
              />
            ))}
          </Tabs>
        </Paper>

        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 0.75 }}>
          <Tooltip title="Index mounted on the target cluster">
            <Chip size="small" label={`mounted: ${names.mountedIndex}`} sx={{ fontFamily: "monospace", fontSize: "0.7rem" }} />
          </Tooltip>
          {activeStep && (
            <Chip
              size="small"
              variant="outlined"
              color="primary"
              label={`run on: ${clusterLabel(activeStep, s)}`}
              sx={{ fontSize: "0.7rem" }}
            />
          )}
        </Stack>

        {issues.length > 0 && (
          <Stack spacing={0.75} sx={{ maxHeight: 160, overflowY: "auto" }}>
            {issues.map((issue, i) => (
              <Alert key={i} severity={issue.severity} sx={{ py: 0, fontSize: "0.78rem" }}>
                {issue.message}
              </Alert>
            ))}
          </Stack>
        )}

        <Box sx={{ flex: 1, minHeight: 300 }}>
          <ElasticTextBox
            label={activeStep ? `Step ${activeStep.id}: ${activeStep.title}` : "Full Runbook"}
            value={generated}
            readOnly
            language="devtools"
            height="100%"
          />
        </Box>
      </Box>
    </Box>
  );
}
