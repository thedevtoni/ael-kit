// Atoms
export { Anchor, FileLink } from './atoms/Anchor.tsx';
export {
  Avatar,
  AvatarGroup,
  type AvatarGroupProps,
  type AvatarProps,
  type AvatarSize,
} from './atoms/Avatar.tsx';
export {
  EntityHeader,
  EntityRef,
  type EntityRefProps,
  HoverCard,
  Peek,
  type PeekFact,
} from './atoms/EntityRef.tsx';
export { ForbidIcon } from './atoms/ForbidIcon.tsx';
export { Glide } from './atoms/Glide.tsx';
export { HazardSwatch } from './atoms/HazardSwatch.tsx';
export { KindIcon } from './atoms/KindIcon.tsx';
export {
  type EntityKind,
  KIND_ORDER,
  kindLabel,
  LAYER_ORDER,
  type Layer,
  layerLabel,
  layerOf,
} from './atoms/kinds.ts';
export { LayerSwatch } from './atoms/LayerSwatch.tsx';
export { LinkProvider } from './atoms/link.tsx';
export { Breakable, Path } from './atoms/Path.tsx';
export { Prose } from './atoms/Prose.tsx';
export { RuleMark, type Severity } from './atoms/RuleMark.tsx';
export { Stamp, type StampTone } from './atoms/Stamp.tsx';
export { CapsLabel, Mono, Note } from './atoms/text.tsx';
export { type LayerTone, TONE, tone } from './atoms/tone.ts';
// Blocks
export {
  DecisionCard,
  Envelope,
  RejectedList,
  RuledBlock,
  RuledNote,
} from './blocks/blocks.tsx';
export { Timeline, type TimelineEntry, type TimelineEvent } from './blocks/Timeline.tsx';
// Controls
export {
  Button,
  ButtonLink,
  type ButtonVariant,
  IconButton,
  TextLink,
} from './controls/Button.tsx';
export {
  Calendar,
  type CalendarLabels,
  type CalendarOptions,
  RangeCalendar,
} from './controls/Calendar.tsx';
export { Combobox, type ComboboxProps } from './controls/Combobox.tsx';
export { DatePicker, DateRangePicker } from './controls/DatePicker.tsx';
export {
  addDays,
  addMonths,
  type DateRange,
  formatDay,
  formatRange,
  type ISODay,
  today,
  type Weekday,
} from './controls/dates.ts';
export { Disclosure, DisclosureStrip, FoldRow } from './controls/Disclosure.tsx';
export { type MarkOption, MarksSwitch } from './controls/MarksSwitch.tsx';
export { MultiSelect, type MultiSelectProps } from './controls/MultiSelect.tsx';
export { RadioGroup, type RadioGroupProps, type RadioOption } from './controls/RadioGroup.tsx';
export {
  SegmentedControl,
  SegmentedToggles,
  type SegmentOption,
  ToggleButton,
} from './controls/Segmented.tsx';
export { InlineSelect, Select, type SelectItem } from './controls/Select.tsx';
export { RangeSlider, type RangeSliderProps, Slider, type SliderProps } from './controls/Slider.tsx';
export { Switch, type SwitchProps } from './controls/Switch.tsx';
export { type ViewTab, ViewTabs } from './controls/ViewTabs.tsx';
export { ZoomControls } from './controls/ZoomControls.tsx';
// Data
export {
  type ActiveFilter,
  activeFilters,
  type Filter,
  type FilterState,
  filterRows,
  NO_FILTERS,
  withValues,
} from './data/filter.ts';
export { FilterBar, type FilterBarLabels } from './data/FilterBar.tsx';
export { Pagination, type PaginationLabels } from './data/Pagination.tsx';
export { StatRow, StatTile } from './data/StatTile.tsx';
export { nextSort, type Sort, type SortableColumn, type SortValue, sortRows } from './data/sort.ts';
// Charts
export { BarChart, type BarChartProps } from './charts/BarChart.tsx';
export { LineChart, type LineChartProps } from './charts/LineChart.tsx';
export { Sparkline, type SparklineProps } from './charts/Sparkline.tsx';
export type { ChartSeries, ChartTone } from './charts/series.tsx';
// Chat
export { type Attachment, Attachments } from './chat/Attachments.tsx';
export { formatDuration } from './chat/duration.ts';
export { Message, type MessageRole, MessageText } from './chat/Message.tsx';
export { MessageList } from './chat/MessageList.tsx';
export { PromptInput } from './chat/PromptInput.tsx';
export { Suggestions } from './chat/Suggestions.tsx';
export { ToolCall, type ToolStatus } from './chat/ToolCall.tsx';
// Canvas
export { Canvas, type CanvasHandle, type CanvasProps } from './canvas/Canvas.tsx';
export {
  TreeCanvas,
  type TreeCanvasHandle,
  type TreeCanvasProps,
  type TreeNodeState,
} from './canvas/TreeCanvas.tsx';
export {
  type Branch,
  linkPath,
  type PlacedNode,
  type TreeArrangement,
  type TreeGap,
  type TreeLayout,
  type TreeLayoutOptions,
  type TreeLink,
  trailTo,
  treeLayout,
} from './canvas/treeLayout.ts';
export type { CanvasBox, CanvasSize, CanvasView, ZoomRange } from './canvas/view.ts';
// Navigation
export { AppShell, type AppShellProps } from './nav/AppShell.tsx';
export { Breadcrumbs, type BreadcrumbsProps, type Crumb } from './nav/Breadcrumbs.tsx';
export { initials } from './nav/initials.ts';
export {
  Sidebar,
  type SidebarFolder,
  type SidebarGroup,
  type SidebarItem,
  type SidebarLink,
  type SidebarPage,
  type SidebarProps,
  type SidebarSlot,
} from './nav/Sidebar.tsx';
export { UserMenu, type UserMenuProps } from './nav/UserMenu.tsx';
// Derived: composed from the tokens for needs AEL's own UI does not have
export { Checkbox, TextArea, TextField } from './derived/fields.tsx';
export {
  FileUpload,
  type FileUploadLabels,
  type FileUploadProps,
  type UploadFile,
} from './derived/FileUpload.tsx';
export { NumberField, type NumberFieldProps } from './derived/NumberField.tsx';
export { Popover } from './derived/Popover.tsx';
export { Dialog, Menu, type MenuItem, Tooltip } from './derived/popups.tsx';
export { checkFile, type FileFacts, type FileLimits, formatSize } from './derived/uploadFiles.ts';
// Document
export { CodeBlock, CodeLines, type CodeToken, dedent } from './document/CodeLines.tsx';
export { EntityTitle, Passage } from './document/entity.tsx';
export {
  type LineRange,
  type SourceLineMeta,
  SourcePane,
} from './document/SourcePane.tsx';
// Feedback
export { ConfirmDialog } from './feedback/ConfirmDialog.tsx';
export { EmptyState } from './feedback/EmptyState.tsx';
export { Finding, FindingsButton } from './feedback/Finding.tsx';
export { Meter, MeterBar } from './feedback/Meter.tsx';
export { Banner, ErrorMessage, PendingNote } from './feedback/messages.tsx';
export { Skeleton, SkeletonBlock } from './feedback/Skeleton.tsx';
export { Spinner } from './feedback/Spinner.tsx';
export { type Status, StatusPlate, type StatusPlateProps } from './feedback/StatusPlate.tsx';
export { type ToastApi, type ToastOptions, ToastProvider, useToast } from './feedback/Toast.tsx';
// Layout
export { type Column, DataTable } from './layout/DataTable.tsx';
export {
  DotRule,
  Group,
  Lane,
  MonoList,
  NamedRows,
  PageHeader,
  RefRow,
  Row,
  Rows,
  RuledHeading,
  Section,
  Statements,
} from './layout/layout.tsx';
// Map
export { type EdgePaint, EdgeLine, type Point, REL_LABEL, type Relation } from './map/EdgeLine.tsx';
export { ColorKey, Legend, LegendItem, RelationLegendItem } from './map/Legend.tsx';
export { NodeCard, NodeCardButton, NodeFrame } from './map/NodeCard.tsx';
// Overlays
export {
  type CommandItem,
  CommandPalette,
  type CommandPaletteProps,
  matchCommands,
} from './overlay/CommandPalette.tsx';
export { Sheet } from './overlay/Sheet.tsx';
// Shell
export { Minimap, type MinimapMarks, type MinimapProps } from './shell/Minimap.tsx';
export type { MinimapEntry } from './shell/minimapLayout.ts';
export { FloatingPanel, PaneHeader, PanelHeader, PaneToolbar, SHELL } from './shell/panes.tsx';
export { BranchLabel, TopBar, type TopBarProps } from './shell/TopBar.tsx';
export {
  Tree,
  type TreeGroup,
  type TreeItem,
  type TreeNode,
  type TreeProps,
} from './shell/Tree.tsx';
// Theme
export { codeTheme } from './theme/codeTheme.ts';
export { DOT_RULE } from './theme/dots.ts';
export { useCoarse, useMedia } from './theme/media.ts';
export { ThemeToggle } from './theme/ThemeToggle.tsx';
export { setTheme, ThemeSync, useTheme } from './theme/theme.ts';
export { THEME_KEY, type Theme, themeScript } from './theme/themeScript.ts';
