# Changelog

## 0.2.0 (2026-12-22)

Added:

- Forms: `NumberField`, `Switch`, `RadioGroup`, `Slider`, `RangeSlider`, `FileUpload`, `Combobox`, `MultiSelect`, `Calendar`, `RangeCalendar`, `DatePicker`, `DateRangePicker`, and `hint` on the text fields.
- Popups and messages: `ConfirmDialog`, `Popover`, `ToastProvider` and `useToast`, `EmptyState`, `Skeleton`, `SkeletonBlock`, `Spinner`, and `loading` on `Button`.
- Navigation: `AppShell`, `Sidebar`, `Breadcrumbs`, `UserMenu`, `Avatar`, `AvatarGroup`.
- Data: `FilterBar`, `Pagination`, `StatTile`, `StatRow`; `DataTable` sorts, selects rows, and has loading and empty states and a sticky header.
- Charts: `LineChart`, `BarChart`, `Sparkline`.
- Canvas: `Canvas`, `TreeCanvas`, `treeLayout`.
- Chat: `MessageList`, `Message`, `PromptInput`, `Attachments`, `ToolCall`, `Suggestions`.

Fixed:

- A closed `Menu` stayed mounted and did not return the focus, and `Select` and `Menu` lost their shadow and their outline in dark.
- `Glide` kept its highlight on the wrong row when a list was filtered.

## 0.1.0 (2026-12-22)

First release: the components, tokens and fonts taken from the AEL Workbench at `4601933`, plus text fields, checkbox, dialog, menu, tooltip and a primary button.
