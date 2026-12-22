// Atoms
export { Anchor, FileLink } from './atoms/Anchor.tsx';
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
export { Disclosure, DisclosureStrip, FoldRow } from './controls/Disclosure.tsx';
export { type MarkOption, MarksSwitch } from './controls/MarksSwitch.tsx';
export {
  SegmentedControl,
  SegmentedToggles,
  type SegmentOption,
  ToggleButton,
} from './controls/Segmented.tsx';
export { InlineSelect, Select, type SelectItem } from './controls/Select.tsx';
export { type ViewTab, ViewTabs } from './controls/ViewTabs.tsx';
export { ZoomControls } from './controls/ZoomControls.tsx';
// Derived: composed from the tokens for needs AEL's own UI does not have
export { Checkbox, TextArea, TextField } from './derived/fields.tsx';
export { Dialog, Menu, type MenuItem, Tooltip } from './derived/popups.tsx';
// Document
export { CodeBlock, CodeLines, type CodeToken, dedent } from './document/CodeLines.tsx';
export { EntityTitle, Passage } from './document/entity.tsx';
export {
  type LineRange,
  type SourceLineMeta,
  SourcePane,
} from './document/SourcePane.tsx';
// Feedback
export { Finding, FindingsButton } from './feedback/Finding.tsx';
export { Meter, MeterBar } from './feedback/Meter.tsx';
export { Banner, ErrorMessage, PendingNote } from './feedback/messages.tsx';
export { type Status, StatusPlate, type StatusPlateProps } from './feedback/StatusPlate.tsx';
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
