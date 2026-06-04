"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef } from "react";
import {
  Box,
  IconButton,
  Tooltip,
  Typography,
  Divider,
  Stack,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import DeleteIcon from "@mui/icons-material/Delete";
import WrapTextIcon from "@mui/icons-material/WrapText";
import type { editor } from "monaco-editor";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <Box
      sx={{
        height: "100%",
        bgcolor: "#1E1E1E",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        Loading editor…
      </Typography>
    </Box>
  ),
});

export type ElasticLanguage = "json" | "plaintext" | "devtools";

export interface ElasticTextBoxProps {
  value: string;
  onChange?: (value: string) => void;
  language?: ElasticLanguage;
  readOnly?: boolean;
  height?: string | number;
  label?: string;
  placeholder?: string;
  showToolbar?: boolean;
  onClear?: () => void;
}

function resolveMonacoLanguage(lang: ElasticLanguage): string {
  if (lang === "devtools") return "plaintext";
  return lang;
}

function tryFormatJson(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    const lines = raw.trim().split("\n");
    const formatted = lines.map((line) => {
      try {
        return JSON.stringify(JSON.parse(line), null, 2);
      } catch {
        return line;
      }
    });
    return formatted.join("\n");
  }
}

export default function ElasticTextBox({
  value,
  onChange,
  language = "json",
  readOnly = false,
  height = 400,
  label,
  showToolbar = true,
  onClear,
}: ElasticTextBoxProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const handleEditorDidMount = useCallback(
    (ed: editor.IStandaloneCodeEditor) => {
      editorRef.current = ed;
    },
    []
  );

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(value);
  }, [value]);

  const handleFormat = useCallback(() => {
    if (!onChange) return;
    onChange(tryFormatJson(value));
  }, [value, onChange]);

  const handleClear = useCallback(() => {
    if (onClear) {
      onClear();
    } else if (onChange) {
      onChange("");
    }
  }, [onChange, onClear]);

  const handleToggleWrap = useCallback(() => {
    const ed = editorRef.current;
    if (!ed) return;
    const currentWrap = ed.getRawOptions().wordWrap;
    ed.updateOptions({ wordWrap: currentWrap === "on" ? "off" : "on" });
  }, []);

  const monacoLang = resolveMonacoLanguage(language);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1,
        overflow: "hidden",
        height: "100%",
      }}
    >
      {(label || showToolbar) && (
        <>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              px: 1.5,
              py: 0.5,
              bgcolor: "background.paper",
              minHeight: 36,
            }}
          >
            {label && (
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  fontWeight: 600,
                  letterSpacing: 0.5,
                  textTransform: "uppercase",
                  fontSize: "0.65rem",
                }}
              >
                {label}
              </Typography>
            )}
            {showToolbar && (
              <Stack direction="row" spacing={0.5} sx={{ ml: "auto" }}>
                {!readOnly && (
                  <Tooltip title="Format JSON">
                    <IconButton size="small" onClick={handleFormat} sx={{ color: "text.secondary" }}>
                      <AutoFixHighIcon fontSize="inherit" />
                    </IconButton>
                  </Tooltip>
                )}
                <Tooltip title="Toggle word wrap">
                  <IconButton size="small" onClick={handleToggleWrap} sx={{ color: "text.secondary" }}>
                    <WrapTextIcon fontSize="inherit" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Copy to clipboard">
                  <IconButton size="small" onClick={handleCopy} sx={{ color: "text.secondary" }}>
                    <ContentCopyIcon fontSize="inherit" />
                  </IconButton>
                </Tooltip>
                {(!readOnly || onClear) && (
                  <Tooltip title="Clear">
                    <IconButton size="small" onClick={handleClear} sx={{ color: "text.secondary" }}>
                      <DeleteIcon fontSize="inherit" />
                    </IconButton>
                  </Tooltip>
                )}
              </Stack>
            )}
          </Stack>
          <Divider />
        </>
      )}

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          height: typeof height === "number" ? height : height,
        }}
      >
        <MonacoEditor
          height="100%"
          language={monacoLang}
          value={value}
          onChange={(v) => !readOnly && onChange?.(v ?? "")}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily:
              '"JetBrains Mono", "Fira Code", "Cascadia Code", Consolas, monospace',
            fontLigatures: true,
            lineHeight: 20,
            scrollBeyondLastLine: false,
            wordWrap: "off",
            automaticLayout: true,
            tabSize: 2,
            formatOnPaste: false,
            renderLineHighlight: readOnly ? "none" : "line",
            cursorStyle: readOnly ? "block" : "line",
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            scrollbar: {
              verticalScrollbarSize: 8,
              horizontalScrollbarSize: 8,
            },
            padding: { top: 8, bottom: 8 },
          }}
        />
      </Box>
    </Box>
  );
}
