"use client";

import { useState, useMemo } from "react";
import {
  Box,
  Chip,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import GridViewIcon from "@mui/icons-material/GridView";
import TableRowsIcon from "@mui/icons-material/TableRows";
import SortIcon from "@mui/icons-material/Sort";
import ClearIcon from "@mui/icons-material/Clear";
import ArrowRightAltIcon from "@mui/icons-material/ArrowRightAlt";
import Link from "next/link";
import ToolCard from "@/components/ToolCard";
import {
  CATEGORY_LABELS,
  CATEGORY_DESCRIPTIONS,
  tools as allTools,
  type ToolCategory,
  type ToolDefinition,
} from "@/lib/tools-registry";

type SortKey = "name-asc" | "name-desc" | "category";
type DisplayMode = "grid" | "table";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "name-asc",  label: "Name (A-Z)" },
  { value: "name-desc", label: "Name (Z-A)" },
  { value: "category",  label: "Category" },
];

// Shared height to keep all toolbar controls visually aligned
const CONTROL_HEIGHT = 36;

function sortTools(tools: ToolDefinition[], sort: SortKey): ToolDefinition[] {
  return [...tools].sort((a, b) => {
    if (sort === "name-asc")  return a.name.localeCompare(b.name);
    if (sort === "name-desc") return b.name.localeCompare(a.name);
    return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
  });
}

function matchesTool(tool: ToolDefinition, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return (
    tool.name.toLowerCase().includes(q) ||
    tool.description.toLowerCase().includes(q) ||
    tool.tags.some((t) => t.toLowerCase().includes(q)) ||
    CATEGORY_LABELS[tool.category].toLowerCase().includes(q)
  );
}

export default function ToolIndex() {
  const [query, setQuery]     = useState("");
  const [sort, setSort]       = useState<SortKey>("category");
  const [display, setDisplay] = useState<DisplayMode>("grid");

  const filtered = useMemo(() => {
    const matched = allTools.filter((t) => matchesTool(t, query));
    return sortTools(matched, sort);
  }, [query, sort]);

  const grouped = useMemo<Map<ToolCategory, ToolDefinition[]> | null>(() => {
    if (sort !== "category") return null;
    const map = new Map<ToolCategory, ToolDefinition[]>();
    for (const tool of filtered) {
      const group = map.get(tool.category) ?? [];
      group.push(tool);
      map.set(tool.category, group);
    }
    return map;
  }, [filtered, sort]);

  return (
    <Box>
      {/* Toolbar */}
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 3, flexWrap: "wrap", gap: 1 }}>
        <TextField
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tools..."
          size="small"
          sx={{ width: 220, "& .MuiInputBase-root": { height: CONTROL_HEIGHT } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                </InputAdornment>
              ),
              endAdornment: query ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setQuery("")} edge="end">
                    <ClearIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            },
          }}
        />

        <Stack direction="row" sx={{ alignItems: "center", gap: 0.75 }}>
          <SortIcon sx={{ fontSize: 18, color: "text.secondary" }} />
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            size="small"
            sx={{ minWidth: 148, fontSize: "0.875rem", height: CONTROL_HEIGHT }}
          >
            {SORT_OPTIONS.map((o) => (
              <MenuItem key={o.value} value={o.value} sx={{ fontSize: "0.875rem" }}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </Stack>

        <Box sx={{ flex: 1 }} />

        <Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
          {query && (
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              {filtered.length} result{filtered.length !== 1 ? "s" : ""}
            </Typography>
          )}
          <ToggleButtonGroup
            value={display}
            exclusive
            onChange={(_, v) => v && setDisplay(v)}
            size="small"
            sx={{ height: CONTROL_HEIGHT, "& .MuiToggleButton-root": { px: 1.25 } }}
          >
            <Tooltip title="Grid view">
              <ToggleButton value="grid">
                <GridViewIcon sx={{ fontSize: 18 }} />
              </ToggleButton>
            </Tooltip>
            <Tooltip title="Table view">
              <ToggleButton value="table">
                <TableRowsIcon sx={{ fontSize: 18 }} />
              </ToggleButton>
            </Tooltip>
          </ToggleButtonGroup>
        </Stack>
      </Stack>

      {filtered.length === 0 && (
        <Typography variant="body2" sx={{ color: "text.secondary", mt: 2 }}>
          No tools match &ldquo;{query}&rdquo;.
        </Typography>
      )}

      {/* Grid view */}
      {display === "grid" && filtered.length > 0 && (
        grouped
          ? Array.from(grouped.entries()).map(([category, tools]) => (
              <Box key={category} sx={{ mb: 4 }}>
                <Box sx={{ mb: 2 }}>
                  <Stack direction="row" sx={{ alignItems: "center", gap: 1, mb: 0.5 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {CATEGORY_LABELS[category]}
                    </Typography>
                    <Chip
                      label={tools.length}
                      size="small"
                      sx={{ height: 18, fontSize: "0.65rem", bgcolor: "background.paper", color: "text.secondary" }}
                    />
                  </Stack>
                  <Typography variant="caption" sx={{ color: "text.disabled" }}>
                    {CATEGORY_DESCRIPTIONS[category]}
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  {tools.map((tool) => (
                    <Grid key={tool.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                      <ToolCard tool={tool} />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ))
          : (
            <Grid container spacing={2}>
              {filtered.map((tool) => (
                <Grid key={tool.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                  <ToolCard tool={tool} />
                </Grid>
              ))}
            </Grid>
          )
      )}

      {/* Table view */}
      {display === "table" && filtered.length > 0 && (
        <Table size="small" sx={{ "& .MuiTableCell-root": { borderColor: "divider" } }}>
          <TableHead>
            <TableRow
              sx={{
                "& .MuiTableCell-head": {
                  color: "text.secondary",
                  fontWeight: 700,
                  fontSize: "0.7rem",
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                },
              }}
            >
              <TableCell>Tool</TableCell>
              <TableCell>Category</TableCell>
              <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>Description</TableCell>
              <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>Tags</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((tool) => (
              <TableRow
                key={tool.id}
                hover
                sx={{ cursor: "pointer", "&:last-child td": { border: 0 } }}
                onClick={() => { window.location.href = tool.href; }}
              >
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {tool.name}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={CATEGORY_LABELS[tool.category]}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: "0.7rem", height: 20, color: "text.secondary", borderColor: "divider" }}
                  />
                </TableCell>
                <TableCell sx={{ display: { xs: "none", md: "table-cell" }, maxWidth: 320 }}>
                  <Typography variant="body2" sx={{ color: "text.secondary", fontSize: "0.8rem" }} noWrap>
                    {tool.description}
                  </Typography>
                </TableCell>
                <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                  <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap" }}>
                    {tool.tags.slice(0, 2).map((tag) => (
                      <Chip
                        key={tag}
                        label={tag}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: "0.65rem", height: 18, color: "text.disabled", borderColor: "divider" }}
                      />
                    ))}
                  </Stack>
                </TableCell>
                <TableCell align="right" sx={{ width: 32 }}>
                  <Link href={tool.href} style={{ display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
                    <ArrowRightAltIcon sx={{ fontSize: 18, color: "text.disabled" }} />
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Box>
  );
}
