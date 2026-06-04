"use client";

import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Box,
  Checkbox,
  Divider,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import ElasticTextBox from "@/components/ElasticTextBox";
import { INITIAL_STATE, VERSION_TYPE_OPTIONS, generateRequest, type ReindexState } from "./logic";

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

export default function ReindexBuilderTool() {
  const [s, setS] = usePersistedState<ReindexState>("reindex-builder:state", INITIAL_STATE);
  useDirtyGuard(s.sourceIndex !== "" || s.destIndex !== "");

  const set = <K extends keyof ReindexState>(key: K, value: ReindexState[K]) =>
    setS((prev) => ({ ...prev, [key]: value }));

  const generated = generateRequest(s);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "380px 1fr" },
          gap: 2,
          flex: 1,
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
              px: 1.5, py: 0.75, display: "block",
              fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase",
              fontSize: "0.6rem", color: "text.secondary",
              borderBottom: "1px solid", borderColor: "divider",
            }}
          >
            Request Options
          </Typography>

          <Box sx={{ flex: 1, overflowY: "auto", p: 2, display: "flex", flexDirection: "column", gap: 2.5 }}>

            {/* Source */}
            <Box>
              <SectionLabel>Source</SectionLabel>
              <Stack spacing={1.5}>
                <TextField
                  label="Source index"
                  size="small"
                  fullWidth
                  value={s.sourceIndex}
                  onChange={(e) => set("sourceIndex", e.target.value)}
                  placeholder="my-index, logs-*"
                  sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                />
                <Box sx={{ height: 140 }}>
                  <ElasticTextBox
                    label="Query (optional, leave empty for match_all)"
                    value={s.sourceQuery}
                    onChange={(v) => set("sourceQuery", v)}
                    language="json"
                    height="100%"
                  />
                </Box>
                <TextField
                  label="Batch size"
                  size="small"
                  type="number"
                  value={s.batchSize}
                  onChange={(e) => set("batchSize", e.target.value)}
                  placeholder="default: 1000"
                  slotProps={{ htmlInput: { min: 1 } }}
                  sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                />
                <TextField
                  label="_source includes"
                  size="small"
                  fullWidth
                  value={s.sourceIncludes}
                  onChange={(e) => set("sourceIncludes", e.target.value)}
                  placeholder="field1, field2 (comma-separated)"
                  sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                />
                <TextField
                  label="_source excludes"
                  size="small"
                  fullWidth
                  value={s.sourceExcludes}
                  onChange={(e) => set("sourceExcludes", e.target.value)}
                  placeholder="unwanted_field, internal_* (comma-separated)"
                  sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                />
              </Stack>
            </Box>

            {/* Remote */}
            <Box>
              <Stack direction="row" sx={{ alignItems: "center", mb: s.remoteEnabled ? 1.5 : 0 }}>
                <SectionLabel>Remote host</SectionLabel>
                <Switch
                  checked={s.remoteEnabled}
                  onChange={(e) => set("remoteEnabled", e.target.checked)}
                  size="small"
                  sx={{ ml: "auto", mt: -0.5 }}
                />
              </Stack>
              {s.remoteEnabled && (
                <Stack spacing={1.5}>
                  <TextField
                    label="Host"
                    size="small"
                    fullWidth
                    value={s.remoteHost}
                    onChange={(e) => set("remoteHost", e.target.value)}
                    placeholder="https://remote-host:9200"
                    sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                  />
                  <Stack direction="row" spacing={1}>
                    <TextField
                      label="Username"
                      size="small"
                      value={s.remoteUsername}
                      onChange={(e) => set("remoteUsername", e.target.value)}
                      sx={{ flex: 1, "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                    />
                    <TextField
                      label="Password"
                      size="small"
                      type="password"
                      value={s.remotePassword}
                      onChange={(e) => set("remotePassword", e.target.value)}
                      sx={{ flex: 1, "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                    />
                  </Stack>
                  <TextField
                    label="Socket timeout"
                    size="small"
                    value={s.remoteSocketTimeout}
                    onChange={(e) => set("remoteSocketTimeout", e.target.value)}
                    placeholder="e.g. 1m"
                    sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                  />
                </Stack>
              )}
            </Box>

            <Divider />

            {/* Destination */}
            <Box>
              <SectionLabel>Destination</SectionLabel>
              <Stack spacing={1.5}>
                <TextField
                  label="Destination index"
                  size="small"
                  fullWidth
                  value={s.destIndex}
                  onChange={(e) => set("destIndex", e.target.value)}
                  placeholder="my-index-v2"
                  sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                />

                <Stack direction="row" sx={{ alignItems: "center", gap: 1.5 }}>
                  <Typography variant="caption" sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                    op_type:
                  </Typography>
                  <ToggleButtonGroup
                    value={s.opType}
                    exclusive
                    onChange={(_, v) => v && set("opType", v)}
                    size="small"
                  >
                    <Tooltip title="Overwrite existing docs with same _id">
                      <ToggleButton value="index" sx={{ px: 1.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>index</Typography>
                      </ToggleButton>
                    </Tooltip>
                    <Tooltip title="Skip docs whose _id already exists in dest">
                      <ToggleButton value="create" sx={{ px: 1.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>create</Typography>
                      </ToggleButton>
                    </Tooltip>
                  </ToggleButtonGroup>
                </Stack>

                <TextField
                  label="Pipeline"
                  size="small"
                  fullWidth
                  value={s.pipeline}
                  onChange={(e) => set("pipeline", e.target.value)}
                  placeholder="my-ingest-pipeline"
                  sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                />

                <FormControl size="small" fullWidth>
                  <InputLabel>Version type</InputLabel>
                  <Select
                    label="Version type"
                    value={s.versionType}
                    onChange={(e) => set("versionType", e.target.value)}
                    sx={{ fontFamily: "monospace", fontSize: "0.82rem" }}
                  >
                    {VERSION_TYPE_OPTIONS.map((o) => (
                      <MenuItem key={o.value} value={o.value} sx={{ fontFamily: "monospace", fontSize: "0.82rem" }}>
                        {o.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  label="Routing"
                  size="small"
                  fullWidth
                  value={s.routing}
                  onChange={(e) => set("routing", e.target.value)}
                  placeholder="e.g. =cat"
                  sx={{ "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                />
              </Stack>
            </Box>

            <Divider />

            {/* Options */}
            <Box>
              <SectionLabel>Options</SectionLabel>
              <Stack spacing={1.5}>
                <Stack direction="row" sx={{ alignItems: "center", gap: 1.5 }}>
                  <Typography variant="caption" sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                    Conflicts:
                  </Typography>
                  <ToggleButtonGroup
                    value={s.conflicts}
                    exclusive
                    onChange={(_, v) => v && set("conflicts", v)}
                    size="small"
                  >
                    <Tooltip title="Stop on first version conflict (default)">
                      <ToggleButton value="abort" sx={{ px: 1.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>abort</Typography>
                      </ToggleButton>
                    </Tooltip>
                    <Tooltip title="Count conflicts and continue">
                      <ToggleButton value="proceed" sx={{ px: 1.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600 }}>proceed</Typography>
                      </ToggleButton>
                    </Tooltip>
                  </ToggleButtonGroup>
                </Stack>

                <Stack direction="row" spacing={1}>
                  <TextField
                    label="Max docs"
                    size="small"
                    type="number"
                    value={s.maxDocs}
                    onChange={(e) => set("maxDocs", e.target.value)}
                    placeholder="all"
                    slotProps={{ htmlInput: { min: 1 } }}
                    sx={{ flex: 1, "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                  />
                  <TextField
                    label="Slices"
                    size="small"
                    value={s.slices}
                    onChange={(e) => set("slices", e.target.value)}
                    placeholder="auto"
                    sx={{ flex: 1, "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                  />
                </Stack>

                <Stack direction="row" spacing={1}>
                  <TextField
                    label="Scroll timeout"
                    size="small"
                    value={s.scroll}
                    onChange={(e) => set("scroll", e.target.value)}
                    placeholder="5m"
                    sx={{ flex: 1, "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                  />
                  <TextField
                    label="Requests/sec"
                    size="small"
                    type="number"
                    value={s.requestsPerSecond}
                    onChange={(e) => set("requestsPerSecond", e.target.value)}
                    placeholder="unlimited"
                    slotProps={{ htmlInput: { min: 0 } }}
                    sx={{ flex: 1, "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
                  />
                </Stack>

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={s.waitForCompletion}
                      onChange={(e) => set("waitForCompletion", e.target.checked)}
                      size="small"
                    />
                  }
                  label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>wait_for_completion</Typography>}
                  sx={{ m: 0 }}
                />
              </Stack>
            </Box>

            <Divider />

            {/* Script */}
            <Box>
              <Stack direction="row" sx={{ alignItems: "center", mb: s.scriptEnabled ? 1.5 : 0 }}>
                <SectionLabel>Painless script</SectionLabel>
                <Switch
                  checked={s.scriptEnabled}
                  onChange={(e) => set("scriptEnabled", e.target.checked)}
                  size="small"
                  sx={{ ml: "auto", mt: -0.5 }}
                />
              </Stack>
              {s.scriptEnabled && (
                <Box sx={{ height: 140 }}>
                  <ElasticTextBox
                    label="Script source"
                    value={s.script}
                    onChange={(v) => set("script", v)}
                    language="plaintext"
                    height="100%"
                  />
                </Box>
              )}
            </Box>

          </Box>
        </Paper>

        {/* Generated output */}
        <Box sx={{ minHeight: 400 }}>
          <ElasticTextBox
            label="Generated Request"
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
