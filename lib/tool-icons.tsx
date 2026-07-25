import type { SvgIconComponent } from "@mui/icons-material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import EnhancedEncryptionIcon from "@mui/icons-material/EnhancedEncryption";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import FindReplaceIcon from "@mui/icons-material/FindReplace";
import TimelineIcon from "@mui/icons-material/Timeline";
import ConstructionIcon from "@mui/icons-material/Construction";
import SyncAltIcon from "@mui/icons-material/SyncAlt";
import ExtensionIcon from "@mui/icons-material/Extension";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CloudSyncIcon from "@mui/icons-material/CloudSync";
import FilterListIcon from "@mui/icons-material/FilterList";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import FilterAltIcon from "@mui/icons-material/FilterAlt";

const ICON_MAP: Record<string, SvgIconComponent> = {
  CalendarMonth: CalendarMonthIcon,
  EnhancedEncryption: EnhancedEncryptionIcon,
  CompareArrows: CompareArrowsIcon,
  UploadFile: UploadFileIcon,
  FindReplace: FindReplaceIcon,
  Timeline: TimelineIcon,
  Construction: ConstructionIcon,
  SyncAlt: SyncAltIcon,
  Extension: ExtensionIcon,
  CloudUpload: CloudUploadIcon,
  CloudSync: CloudSyncIcon,
  FilterList: FilterListIcon,
  AccountTree: AccountTreeIcon,
  FilterAlt: FilterAltIcon,
};

export function getToolIcon(name: string): SvgIconComponent {
  return ICON_MAP[name] ?? ExtensionIcon;
}
