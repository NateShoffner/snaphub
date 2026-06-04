"use client";

import { useState, useEffect, useCallback } from "react";
import { usePersistedState } from "@/hooks/usePersistedState";
import { useDirtyGuard } from "@/hooks/useDirtyGuard";
import {
  Alert,
  Box,
  Chip,
  Divider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import CodeIcon from "@mui/icons-material/Code";
import StorageIcon from "@mui/icons-material/Storage";
import SearchIcon from "@mui/icons-material/Search";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import ElasticTextBox from "@/components/ElasticTextBox";
import {
  renderTemplate,
  buildPutScriptRequest,
  buildInlineSearchRequest,
  buildStoredSearchRequest,
} from "./logic";

type OutputMode = "rendered" | "put-script" | "inline" | "stored";

const EXAMPLE_TEMPLATE = `{
  "query": {
    "bool": {
      "must": [
        {
          "match": {
            "message": "{{query}}"
          }
        }
        {{#has_status}},
        {
          "term": {
            "status": "{{status}}"
          }
        }
        {{/has_status}}
      ]
    }
  },
  "size": {{size}},
  "from": {{from}}
}`;

const EXAMPLE_PARAMS = JSON.stringify(
  { query: "connection refused", has_status: true, status: "error", size: 10, from: 0 },
  null,
  2
);

const OUTPUT_LABELS: Record<OutputMode, string> = {
  rendered: "Rendered Query",
  "put-script": "PUT _scripts",
  inline: "POST _search/template (inline source)",
  stored: "POST _search/template (by ID)",
};

export default function SearchTemplateTool() {
  const [template, setTemplate] = usePersistedState<string>("search-template:template", EXAMPLE_TEMPLATE);
  const [params, setParams] = usePersistedState<string>("search-template:params", EXAMPLE_PARAMS);
  const [templateName, setTemplateName] = usePersistedState<string>("search-template:name", "my-template");
  const [indexPattern, setIndexPattern] = usePersistedState<string>("search-template:index", "my-index");
  const [outputMode, setOutputMode] = usePersistedState<OutputMode>("search-template:outputMode", "rendered");
  useDirtyGuard(template !== EXAMPLE_TEMPLATE || params !== EXAMPLE_PARAMS);
  const [renderedQuery, setRenderedQuery] = useState("");
  const [isValidJson, setIsValidJson] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const result = renderTemplate(template, params);
    if (!result.ok) {
      setError(result.error);
      setRenderedQuery("");
      setIsValidJson(false);
    } else {
      setError(null);
      setRenderedQuery(result.rendered);
      setIsValidJson(result.isValidJson);
    }
  }, [template, params]);

  const getOutputContent = useCallback((): string => {
    switch (outputMode) {
      case "rendered":
        return renderedQuery;
      case "put-script":
        return buildPutScriptRequest(templateName, template);
      case "inline":
        return buildInlineSearchRequest(indexPattern, template, params);
      case "stored":
        return buildStoredSearchRequest(templateName, indexPattern, params);
    }
  }, [outputMode, renderedQuery, templateName, indexPattern, template, params]);

  const outputContent = getOutputContent();
  const outputLanguage = outputMode === "rendered" && isValidJson ? "json" : "devtools";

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
        <TextField
          label="Template name"
          value={templateName}
          onChange={(e) => setTemplateName(e.target.value)}
          size="small"
          sx={{ minWidth: 160, "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
        />
        <TextField
          label="Index / data stream"
          value={indexPattern}
          onChange={(e) => setIndexPattern(e.target.value)}
          size="small"
          sx={{ minWidth: 180, "& input": { fontFamily: "monospace", fontSize: "0.82rem" } }}
        />

        <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", sm: "block" } }} />

        <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
          <Typography variant="body2" sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
            Output:
          </Typography>
          <ToggleButtonGroup
            value={outputMode}
            exclusive
            onChange={(_, v) => v && setOutputMode(v as OutputMode)}
            size="small"
          >
            <Tooltip title="Resolved query after Mustache substitution">
              <ToggleButton value="rendered" sx={{ gap: 0.5, px: 1.5 }}>
                <CodeIcon fontSize="inherit" />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>Rendered</Typography>
              </ToggleButton>
            </Tooltip>
            <Tooltip title="PUT _scripts/<name> — store template in Elasticsearch">
              <ToggleButton value="put-script" sx={{ gap: 0.5, px: 1.5 }}>
                <StorageIcon fontSize="inherit" />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>PUT</Typography>
              </ToggleButton>
            </Tooltip>
            <Tooltip title="POST _search/template with inline source (no prior PUT needed)">
              <ToggleButton value="inline" sx={{ gap: 0.5, px: 1.5 }}>
                <SearchIcon fontSize="inherit" />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>POST inline</Typography>
              </ToggleButton>
            </Tooltip>
            <Tooltip title="POST _search/template by stored template ID (requires prior PUT)">
              <ToggleButton value="stored" sx={{ gap: 0.5, px: 1.5 }}>
                <BookmarkIcon fontSize="inherit" />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>POST by ID</Typography>
              </ToggleButton>
            </Tooltip>
          </ToggleButtonGroup>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ fontFamily: "monospace", fontSize: "0.82rem" }}>
          {error}
        </Alert>
      )}

      {/* Panels: Template | right column (Params + Output) */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2,
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* Left: template */}
        <Box sx={{ minHeight: 400 }}>
          <ElasticTextBox
            label="Template (Mustache)"
            value={template}
            onChange={setTemplate}
            language="json"
            height="100%"
          />
        </Box>

        {/* Right: params on top, output on bottom */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, minHeight: 400 }}>
          <Box sx={{ flex: "0 0 auto", height: 180 }}>
            <ElasticTextBox
              label="Params"
              value={params}
              onChange={setParams}
              language="json"
              height="100%"
            />
          </Box>

          <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: 1 }}>
            <ElasticTextBox
              label={OUTPUT_LABELS[outputMode]}
              value={outputContent}
              readOnly
              language={outputLanguage}
              height="100%"
            />
            {outputMode === "rendered" && renderedQuery && (
              <Box>
                <Chip
                  label={isValidJson ? "Valid JSON" : "Output is not valid JSON"}
                  size="small"
                  color={isValidJson ? "success" : "warning"}
                  variant="outlined"
                />
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
