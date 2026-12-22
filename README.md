# ael-kit

React components and tokens from the [AEL](https://github.com/0xff-ai/ael) Workbench, as a library for other apps. Taken from commit `4601933`.

React 19, [Base UI](https://base-ui.com) for behaviour, Phosphor icons, Tailwind v4 for styles. Your app does not need Tailwind.

## Use it

The package is private, on GitHub Packages. In the project that uses it, add an `.npmrc`:

```ini
@thedevtoni:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

```bash
NODE_AUTH_TOKEN=$(gh auth token) npm install @thedevtoni/ael-kit
```

The token needs `read:packages`. For CI and hosts, set `NODE_AUTH_TOKEN` to a classic personal access token with that scope.

**Without Tailwind**, import the compiled stylesheet once (fonts included):

```ts
import '@thedevtoni/ael-kit/styles.css';
```

**With Tailwind v4**, let your build generate the classes, so you can use the tokens as utilities (`bg-panel`, `text-secondary`, `t-strong`):

```css
@import 'tailwindcss';
@import '@thedevtoni/ael-kit/fonts.css';
@import '@thedevtoni/ael-kit/tailwind.css';
```

Either way AEL's palette replaces Tailwind's: `bg-blue-500`, `rounded-lg` and `shadow-md` no longer exist. Import one of the two, not both.

At the root:

```tsx
import { LinkProvider, ThemeSync } from '@thedevtoni/ael-kit';

<LinkProvider component={RouterLink}>
  <ThemeSync />
  <App />
</LinkProvider>
```

- `ThemeSync` follows the OS until the reader picks a theme (`ThemeToggle`, or `setTheme('dark')`). Put the exported `themeScript` string in an inline `<script>` in `<head>` to avoid a flash on load.
- `LinkProvider` is optional; links are plain `<a href>` without it. The component gets an anchor's props. Next's `Link` fits as it is; for React Router pass `({ href, ...rest }) => <Link to={href ?? ''} {...rest} />`.

## What is in it

`npm run dev` opens every component, and AEL's System map rebuilt from them.

| | |
| --- | --- |
| Atoms | `KindIcon` `EntityRef` `HoverCard` `Peek` `EntityHeader` `Anchor` `FileLink` `Stamp` `RuleMark` `HazardSwatch` `ForbidIcon` `LayerSwatch` `Prose` `Path` `Glide` `CapsLabel` `Mono` `Note` |
| Controls | `Button` `ButtonLink` `TextLink` `IconButton` `SegmentedControl` `SegmentedToggles` `ToggleButton` `MarksSwitch` `Select` `InlineSelect` `ViewTabs` `Disclosure` `FoldRow` `DisclosureStrip` `ZoomControls` |
| Layout | `PageHeader` `RuledHeading` `DotRule` `Section` `Group` `Rows` `Row` `Lane` `RefRow` `NamedRows` `Statements` `MonoList` `DataTable` |
| Document | `EntityTitle` `Passage` `DecisionCard` `RejectedList` `RuledBlock` `RuledNote` `Envelope` `Timeline` `CodeBlock` `CodeLines` `SourcePane` |
| Feedback | `StatusPlate` `Finding` `FindingsButton` `Meter` `Banner` `ErrorMessage` `PendingNote` |
| Map | `NodeCard` `NodeFrame` `NodeCardButton` `EdgeLine` `Legend` `RelationLegendItem` `ColorKey` |
| Shell | `TopBar` `BranchLabel` `Tree` `Minimap` `PanelHeader` `PaneHeader` `PaneToolbar` `FloatingPanel` `Sheet` `CommandPalette` `ThemeToggle` |
| Forms | `TextField` `TextArea` `NumberField` `Checkbox` `Switch` `RadioGroup` `Slider` `RangeSlider` `FileUpload` `Combobox` `MultiSelect` `Calendar` `RangeCalendar` `DatePicker` `DateRangePicker` |
| Popups and messages | `Dialog` `ConfirmDialog` `Popover` `Menu` `Tooltip` `ToastProvider` `useToast` `EmptyState` `Skeleton` `SkeletonBlock` `Spinner` |
| Navigation | `AppShell` `Sidebar` `Breadcrumbs` `UserMenu` `Avatar` `AvatarGroup` |
| Data | `FilterBar` `Pagination` `StatTile` `StatRow`, and `DataTable` with sorting, selection and a sticky header |
| Charts | `LineChart` `BarChart` `Sparkline` |
| Canvas | `Canvas` `TreeCanvas` `treeLayout` |
| Chat | `MessageList` `Message` `PromptInput` `Attachments` `ToolCall` `Suggestions` |

From Forms down, and in `Button` the `primary` variant and `loading`, the parts do not exist in AEL. They are composed from its tokens.

Text, numbers and dates are in English (`en-US`) until you pass `labels` and `locale` or the matching props.

The logic is plain TypeScript with no React in it: dates, sorting, filtering, file checks, chart scales and tree layout.

Not included: the diagrams (boundary matrix, flow line, state rail), the map's automatic graph layout, draggable pane edges, the file tree, syntax highlighting (`CodeLines` and `SourcePane` take tokens; `codeTheme` has the colours) and row virtualization in `SourcePane`.

## The design rules

- Flat and square: no radii, no shadows except a popup's hard offset.
- Severity is form, not colour: an error is the hazard stripe, a warning an ink outline. Red means only "forbids".
- Yellow means only a pressed mark. Blue is for links, focus and selection.
- Four hues belong to the four facets: intent, architecture, behavior, reasoning.
- Text takes a role (`t-title`, `t-body`, `t-caps`, `t-mono` and so on), never a size. Long-form pages go inside `className="reading"`, which switches to Geist Sans at 15/24.
- Label and value rows stack under 480px, and nothing scrolls sideways at 360px.

## Release

Set the version in `package.json`, add it to [CHANGELOG.md](CHANGELOG.md), commit, then push a matching tag (`v0.2.0`). The [release workflow](.github/workflows/release.yml) publishes it.

## Licence

Apache-2.0, as AEL. See [LICENSE](LICENSE) and [NOTICE](NOTICE); keep both if you redistribute it. The fonts are under the SIL Open Font License 1.1.
