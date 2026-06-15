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
  Typography,
} from "@mui/material";
import ElasticTextBox from "@/components/ElasticTextBox";
import {
  INITIAL_STATE,
  OPERATION_OPTIONS,
  REPO_TYPE_OPTIONS,
  generateRequest,
  type SnapshotState,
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

const monoField = { "& input": { fontFamily: "monospace", fontSize: "0.82rem" } };
const monoSelect = { fontFamily: "monospace", fontSize: "0.82rem" };

export default function SnapshotBuilderTool() {
  const [s, setS] = usePersistedState<SnapshotState>("snapshot-builder:state", INITIAL_STATE);
  useDirtyGuard(s.repoName !== "" || s.snapshotName !== "");

  const set = <K extends keyof SnapshotState>(key: K, value: SnapshotState[K]) =>
    setS((prev) => ({ ...prev, [key]: value }));

  const generated = generateRequest(s);

  const isRepoOp = s.operation === "create-repo" || s.operation === "get-repo" || s.operation === "delete-repo";
  const isSnapshotOp = ["create-snapshot", "get-snapshot", "delete-snapshot", "restore"].includes(s.operation);
  const isSlmOp = ["slm-create-policy", "slm-get-policy", "slm-execute"].includes(s.operation);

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

            {/* Operation */}
            <Box>
              <SectionLabel>Operation</SectionLabel>
              <FormControl size="small" fullWidth>
                <InputLabel>Operation</InputLabel>
                <Select
                  label="Operation"
                  value={s.operation}
                  onChange={(e) => set("operation", e.target.value as SnapshotState["operation"])}
                  sx={monoSelect}
                >
                  {["Repository", "Snapshot", "SLM"].map((group) => [
                    <MenuItem key={`group-${group}`} disabled sx={{ fontSize: "0.7rem", color: "text.disabled", fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", opacity: "1 !important" }}>
                      {group}
                    </MenuItem>,
                    ...OPERATION_OPTIONS.filter((o) => o.group === group).map((o) => (
                      <MenuItem key={o.value} value={o.value} sx={monoSelect}>
                        {o.label}
                      </MenuItem>
                    )),
                  ])}
                </Select>
              </FormControl>
            </Box>

            <Divider />

            {/* Repository fields */}
            {(isRepoOp || isSnapshotOp || isSlmOp) && (
              <Box>
                <SectionLabel>Repository</SectionLabel>
                <Stack spacing={1.5}>
                  <TextField
                    label="Repository name"
                    size="small"
                    fullWidth
                    value={s.repoName}
                    onChange={(e) => set("repoName", e.target.value)}
                    placeholder="my_backup"
                    sx={monoField}
                  />

                  {s.operation === "create-repo" && (
                    <>
                      <FormControl size="small" fullWidth>
                        <InputLabel>Repository type</InputLabel>
                        <Select
                          label="Repository type"
                          value={s.repoType}
                          onChange={(e) => set("repoType", e.target.value as SnapshotState["repoType"])}
                          sx={monoSelect}
                        >
                          {REPO_TYPE_OPTIONS.map((o) => (
                            <MenuItem key={o.value} value={o.value} sx={monoSelect}>{o.label}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      {/* fs settings */}
                      {s.repoType === "fs" && (
                        <Stack spacing={1.5}>
                          <TextField label="Location (path)" size="small" fullWidth value={s.fsLocation} onChange={(e) => set("fsLocation", e.target.value)} placeholder="/mnt/backups" sx={monoField} />
                          <TextField label="Chunk size" size="small" fullWidth value={s.fsChunkSize} onChange={(e) => set("fsChunkSize", e.target.value)} placeholder="e.g. 1gb" sx={monoField} />
                          <FormControlLabel control={<Checkbox checked={s.fsCompress} onChange={(e) => set("fsCompress", e.target.checked)} size="small" />} label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>compress metadata</Typography>} sx={{ m: 0 }} />
                          <FormControlLabel control={<Checkbox checked={s.fsReadOnly} onChange={(e) => set("fsReadOnly", e.target.checked)} size="small" />} label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>readonly</Typography>} sx={{ m: 0 }} />
                        </Stack>
                      )}

                      {/* s3 settings */}
                      {s.repoType === "s3" && (
                        <Stack spacing={1.5}>
                          <TextField label="Bucket" size="small" fullWidth value={s.s3Bucket} onChange={(e) => set("s3Bucket", e.target.value)} placeholder="my-es-snapshots" sx={monoField} />
                          <TextField label="Base path" size="small" fullWidth value={s.s3BasePath} onChange={(e) => set("s3BasePath", e.target.value)} placeholder="snapshots/" sx={monoField} />
                          <TextField label="Region" size="small" fullWidth value={s.s3Region} onChange={(e) => set("s3Region", e.target.value)} placeholder="us-east-1" sx={monoField} />
                          <FormControlLabel control={<Checkbox checked={s.s3ServerSideEncryption} onChange={(e) => set("s3ServerSideEncryption", e.target.checked)} size="small" />} label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>server_side_encryption</Typography>} sx={{ m: 0 }} />
                        </Stack>
                      )}

                      {/* gcs settings */}
                      {s.repoType === "gcs" && (
                        <Stack spacing={1.5}>
                          <TextField label="Bucket" size="small" fullWidth value={s.gcsBucket} onChange={(e) => set("gcsBucket", e.target.value)} placeholder="my-es-snapshots" sx={monoField} />
                          <TextField label="Base path" size="small" fullWidth value={s.gcsBasePath} onChange={(e) => set("gcsBasePath", e.target.value)} placeholder="snapshots/" sx={monoField} />
                        </Stack>
                      )}

                      {/* azure settings */}
                      {s.repoType === "azure" && (
                        <Stack spacing={1.5}>
                          <TextField label="Container" size="small" fullWidth value={s.azureContainer} onChange={(e) => set("azureContainer", e.target.value)} placeholder="my-es-snapshots" sx={monoField} />
                          <TextField label="Base path" size="small" fullWidth value={s.azureBasePath} onChange={(e) => set("azureBasePath", e.target.value)} placeholder="snapshots/" sx={monoField} />
                        </Stack>
                      )}

                      {/* url settings */}
                      {s.repoType === "url" && (
                        <TextField label="URL" size="small" fullWidth value={s.urlValue} onChange={(e) => set("urlValue", e.target.value)} placeholder="https://..." sx={monoField} />
                      )}
                    </>
                  )}
                </Stack>
              </Box>
            )}

            {/* Snapshot fields */}
            {isSnapshotOp && (
              <>
                <Divider />
                <Box>
                  <SectionLabel>Snapshot</SectionLabel>
                  <Stack spacing={1.5}>
                    <TextField
                      label="Snapshot name"
                      size="small"
                      fullWidth
                      value={s.snapshotName}
                      onChange={(e) => set("snapshotName", e.target.value)}
                      placeholder="snapshot_1"
                      sx={monoField}
                    />

                    {(s.operation === "create-snapshot" || s.operation === "restore") && (
                      <>
                        <TextField
                          label="Indices (comma-separated, empty = all)"
                          size="small"
                          fullWidth
                          value={s.indices}
                          onChange={(e) => set("indices", e.target.value)}
                          placeholder="logs-*, metrics-*"
                          sx={monoField}
                        />
                        <FormControlLabel control={<Checkbox checked={s.ignoreUnavailable} onChange={(e) => set("ignoreUnavailable", e.target.checked)} size="small" />} label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>ignore_unavailable</Typography>} sx={{ m: 0 }} />
                      </>
                    )}

                    {s.operation === "create-snapshot" && (
                      <>
                        <FormControlLabel control={<Checkbox checked={s.includeGlobalState} onChange={(e) => set("includeGlobalState", e.target.checked)} size="small" />} label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>include_global_state</Typography>} sx={{ m: 0 }} />
                        <FormControlLabel control={<Checkbox checked={s.partial} onChange={(e) => set("partial", e.target.checked)} size="small" />} label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>partial (allow shards with missing docs)</Typography>} sx={{ m: 0 }} />
                        <TextField
                          label="Feature states (comma-separated)"
                          size="small"
                          fullWidth
                          value={s.featureStates}
                          onChange={(e) => set("featureStates", e.target.value)}
                          placeholder="e.g. kibana, security"
                          sx={monoField}
                        />
                        <FormControlLabel control={<Checkbox checked={s.waitForCompletion} onChange={(e) => set("waitForCompletion", e.target.checked)} size="small" />} label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>wait_for_completion</Typography>} sx={{ m: 0 }} />
                      </>
                    )}

                    {s.operation === "restore" && (
                      <>
                        <Divider />
                        <SectionLabel>Restore options</SectionLabel>
                        <TextField label="rename_pattern" size="small" fullWidth value={s.renamePattern} onChange={(e) => set("renamePattern", e.target.value)} placeholder="(.+)" sx={monoField} />
                        <TextField label="rename_replacement" size="small" fullWidth value={s.renameReplacement} onChange={(e) => set("renameReplacement", e.target.value)} placeholder="restored_$1" sx={monoField} />
                        <TextField label="ignore_index_settings (comma-separated)" size="small" fullWidth value={s.ignoreIndexSettings} onChange={(e) => set("ignoreIndexSettings", e.target.value)} placeholder="index.refresh_interval" sx={monoField} />
                        <Box sx={{ height: 120 }}>
                          <ElasticTextBox label="index_settings (JSON, optional)" value={s.indexSettings} onChange={(v) => set("indexSettings", v)} language="json" height="100%" />
                        </Box>
                        <FormControlLabel control={<Checkbox checked={s.restoreGlobalState} onChange={(e) => set("restoreGlobalState", e.target.checked)} size="small" />} label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>include_global_state</Typography>} sx={{ m: 0 }} />
                        <FormControlLabel control={<Checkbox checked={s.waitForCompletion} onChange={(e) => set("waitForCompletion", e.target.checked)} size="small" />} label={<Typography variant="body2" sx={{ fontSize: "0.82rem" }}>wait_for_completion</Typography>} sx={{ m: 0 }} />
                      </>
                    )}
                  </Stack>
                </Box>
              </>
            )}

            {/* SLM policy fields */}
            {isSlmOp && (
              <>
                <Divider />
                <Box>
                  <SectionLabel>SLM Policy</SectionLabel>
                  <Stack spacing={1.5}>
                    <TextField label="Policy name" size="small" fullWidth value={s.policyName} onChange={(e) => set("policyName", e.target.value)} placeholder="nightly-snapshots" sx={monoField} />
                    {s.operation === "slm-create-policy" && (
                      <>
                        <TextField label="Schedule (cron)" size="small" fullWidth value={s.policySchedule} onChange={(e) => set("policySchedule", e.target.value)} placeholder="0 30 1 * * ?" sx={monoField} />
                        <TextField label="Snapshot name template" size="small" fullWidth value={s.policySnapshotName} onChange={(e) => set("policySnapshotName", e.target.value)} placeholder="<nightly-snap-{now/d}>" sx={monoField} />
                        <TextField label="Repository" size="small" fullWidth value={s.policyRepository} onChange={(e) => set("policyRepository", e.target.value)} placeholder="my_backup" sx={monoField} />
                        <TextField label="Indices (comma-separated)" size="small" fullWidth value={s.policyIndices} onChange={(e) => set("policyIndices", e.target.value)} placeholder="logs-*" sx={monoField} />
                        <Divider />
                        <SectionLabel>Retention</SectionLabel>
                        <Stack direction="row" spacing={1}>
                          <TextField label="expire_after" size="small" value={s.policyExpireAfter} onChange={(e) => set("policyExpireAfter", e.target.value)} placeholder="30d" sx={{ flex: 1, ...monoField }} />
                          <TextField label="min_count" size="small" type="number" value={s.policyMinCount} onChange={(e) => set("policyMinCount", e.target.value)} placeholder="5" sx={{ flex: 1, ...monoField }} />
                          <TextField label="max_count" size="small" type="number" value={s.policyMaxCount} onChange={(e) => set("policyMaxCount", e.target.value)} placeholder="50" sx={{ flex: 1, ...monoField }} />
                        </Stack>
                      </>
                    )}
                  </Stack>
                </Box>
              </>
            )}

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
