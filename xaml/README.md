# Megh UI kit for WPF

The [HTML kit](../html/index.html) ported to XAML: the same tokens, dark and
light themes, all 345 icons, the full and short logos, and styles for the standard WPF
controls. .NET 10, `net10.0-windows`.

## Install

```
dotnet add package MeghJs.MeghUI
```

Then merge the kit into `App.xaml` (see *Use it in an app* below) and give windows `Style="{StaticResource Megh.Window}"`.
The npm packages of the same kit are `@meghjs/meghui` (CSS/JS), `@meghjs/meghui-react` and `@meghjs/meghui-angular`.

```
xaml/
├── MeghUI.slnx
├── build.mjs              node build.mjs: regenerate icons, themes, logo
├── build-icons.mjs        ../html/index.html sprite → Themes/Icons.xaml
├── build-themes.mjs       token table → Themes/Dark.xaml + Light.xaml
├── build-logo.mjs         ../html/megh-logo.svg → Themes/Logo.xaml
├── src/MeghUI/            the library
│   ├── MeghResources.cs   the whole kit as one ResourceDictionary; theme switching
│   ├── Icon.cs            <megh:Icon Glyph="users"/>
│   ├── Ui.cs              attached properties: Icon, Placeholder, State, Size, IsLoading, DropDown…
│   └── Themes/            Dark, Light, Icons, Logo (generated) + Controls/*.xaml (styles)
└── samples/MeghUI.Gallery/  every component on one app, like the HTML showcase
```

## Run the gallery

```
dotnet run --project samples/MeghUI.Gallery
```

The sun/moon button in the header switches the theme. Other options:
`--theme light`, `--page icons`, and `--shots <dir>`, which saves every page
in both themes as PNGs (plus the dialog, palette and drawer opened for real) and quits.

## Use it in an app

1. Reference `src/MeghUI/MeghUI.csproj` (or copy the folder into your solution).
2. In `App.xaml`:
   ```xml
   <Application … xmlns:megh="clr-namespace:MeghUI;assembly=MeghUI">
     <Application.Resources>
       <ResourceDictionary>
         <ResourceDictionary.MergedDictionaries>
           <megh:MeghResources Theme="Dark"/>   <!-- Dark | Light | System -->
         </ResourceDictionary.MergedDictionaries>
       </ResourceDictionary>
     </Application.Resources>
   </Application>
   ```
3. On each window: `Style="{StaticResource Megh.Window}"` (the space
   background, grid and glows; the default font and text colour).
4. Switch theme at runtime: `MeghResources.Current!.Theme = MeghTheme.Light;`
   or `.Toggle()`. Listen with `MeghResources.ThemeChanged`. Title bars follow
   the theme too.
5. Fonts: Space Grotesk and JetBrains Mono, as on the web. Install them, or
   the kit falls back to Segoe UI and Cascadia Mono / Consolas.

## What you get

Every **Button, ToggleButton, TextBox, PasswordBox, ComboBox, CheckBox,
RadioButton, Slider, ProgressBar, ScrollBar, TabControl, ListBox, DataGrid,
ContextMenu, ToolTip, Hyperlink and Separator** is styled with no extra
markup. Variants and extra pieces are keyed styles:

| HTML class | XAML |
|---|---|
| `.btn-primary` `-solid` `-danger` `-success` `-dark` `-accent` `-light` `-danger-light` `-outline` `-ghost` | `Style="{StaticResource Megh.Button.Primary}"` etc. |
| `.btn-sm` / `.btn-lg` / `.is-loading` | `megh:Ui.Size="Small"` / `"Large"` / `megh:Ui.IsLoading="True"` |
| icon in a button, input, tab, menu item, link | `megh:Ui.Icon="plus"` |
| `placeholder` / `.is-danger` / `.is-success` | `megh:Ui.Placeholder="…"` / `megh:Ui.State="Danger"` / `"Success"` |
| `select[data-select]` (`multiple`, `data-search="false"`, `data-clearable`, `data-placeholder`, `data-max`, `data-chips`, `data-empty`) | `<megh:MeghSelect>` with `IsMultiple`, `IsSearchable="False"`, `IsClearable`, `Placeholder`, `MaxSelected`, `MaxChips`, `EmptyText`; options are `<megh:SelectOption Text Value Hint Keywords Group IsDisabled/>` or `ItemsSource`; bind `SelectedValue` (single) or `SelectedValues` (multiple) |
| `.switch` | `Style="{StaticResource Megh.Switch}"` on a CheckBox or ToggleButton |
| `.segmented` | `Megh.SegmentedGroup` (Border) + `Megh.Segment` (RadioButton) |
| `.check-card` | `Megh.CheckCard` on a RadioButton or CheckBox |
| `.card` `.card-brand` `.card-dark` `.is-hoverable` | `HeaderedContentControl` + `Megh.Card` / `.Brand` / `.Dark` / `.Hoverable`; `Header` is optional; `Tag="Selected"` glows |
| `.card-footer` | `Border Style="{StaticResource Megh.CardFooter}"` |
| `.stat-icon` (`.is-red/green/amber`), `.stat-value`, `.stat-label` | `Megh.StatIcon` (`.Red/.Green/.Amber`), `Megh.StatValue`, `Megh.StatLabel` |
| `.alert-info/success/warning/danger` | `HeaderedContentControl` + `Megh.Alert.Info` etc. |
| `.banner` | `ContentControl Style="{StaticResource Megh.Banner}"` |
| `.badge` `-brand` `-accent` `-success` `-warning` `-danger` `-solid` `-count` | `ContentControl` + `Megh.Badge` / `.Brand` / … / `.Count` |
| `.dot` · `.chip` · `.avatar` | `Ellipse Style="{StaticResource Megh.Dot}"` · `Megh.Chip` · `Megh.Avatar` / `.Large` |
| `.accordion` | `Expander Style="{StaticResource Megh.Accordion}"` |
| `.dropdown` | `megh:Ui.DropDown="True"` on a button with a `ContextMenu`; `Megh.MenuItem.Danger`, `Megh.MenuLabel` |
| `.table-striped` · `.num` | `Megh.DataGrid.Striped` · `ElementStyle="{StaticResource Megh.Cell.Num}"` |
| `.spinner` | `Control Style="{StaticResource Megh.Spinner}"` |
| `.app-header` · `.brand-name` · `.header-box` | `Megh.HeaderBar` · `Megh.BrandName` + `Megh.BrandDivider` · `Megh.HeaderBox` |
| `.sidebar` · `.sidebar-link` · `.sidebar-label` | `Megh.Sidebar` · `Megh.SidebarLink` (RadioButton) · `Megh.SidebarLabel` |
| `h1–h3` `.muted` `.label` `.help` `code` | `Megh.H1/H2/H3`, `Megh.MutedText`, `Megh.Small`, `Megh.Label`, `Megh.Help(.Danger/.Success)`, `Megh.Code` |
| logo | `<Image Source="{DynamicResource Megh.Logo}" Height="34"/>` (full) · `<Image Source="{DynamicResource Megh.Mark}" Height="32"/>` (short) |

Colours: every token is a brush `Megh.<Name>` and a colour `Megh.<Name>.Color`
(`Megh.Accent`, `Megh.Tint`, `Megh.Danger`, `Megh.TextStrong`, `Megh.Gradient`, …).
Use them with `{DynamicResource}` so they follow the theme.

## Icons

```xml
<megh:Icon Glyph="users"/>                          <!-- 16px, inherits Foreground -->
<megh:Icon Glyph="bell" Size="24" Foreground="{DynamicResource Megh.Accent}"/>
<Button Content="New job" megh:Ui.Icon="plus"/>
```

The icons come from the HTML sprite. To add one, add the `<symbol>` to
`../html/index.html`, run `node build.mjs`, and rebuild. `Icon.Names` lists them all.

## Overlays, steps, timeline

Dialogs, drawers, toasts and the command palette open in an overlay layer that
`Megh.Window` adds to every window: no extra markup. A modal dims and blurs the
page, keeps Tab inside, closes on Esc or a click outside, and gives focus back
when it closes.

```csharp
// dialog: await the result (null for Esc or a click outside)
var dialog = new MeghDialog { Header = "Rename job", Content = form, Footer = buttons };
Ui.SetIcon(dialog, "edit");
if (await dialog.ShowAsync() is "save") …

// buttons inside close it with a result, like data-close="save":
//   <Button Command="{x:Static megh:MeghDialog.CloseCommand}" CommandParameter="save"/>

if (await MeghDialog.ConfirmAsync("Delete job?", "This can't be undone.", "Delete", danger: true)) …

await new MeghDrawer { Header = "Job settings", Content = panel }.ShowAsync();   // slides in from the right

MeghToast.Show("Saved", ToastType.Success);              // Info | Success | Warning | Danger
MeghToast.Show("Payment failed", ToastType.Danger, timeout: 0);   // 0 = stays until closed
```

`Megh.Dialog.Large` is the 720px dialog. `OverlayHost.For(window).Open(anyElement, options)`
shows your own element in the layer.

Command palette, opened with Ctrl+K anywhere in the window:

```xml
<Window …>
  <megh:CommandPalette.Palette>
    <megh:CommandPalette ItemInvoked="RunCommand">
      <megh:CommandItem Group="Pages" Title="Jobs" Icon="briefcase" Keywords="queue workers" Shortcut="G J" Tag="jobs"/>
      <megh:CommandItem Group="Actions" Title="New job" Icon="plus" Command="{Binding NewJob}"/>
    </megh:CommandPalette>
  </megh:CommandPalette.Palette>
```

Rows match on title, keywords and group. Each row can run a `Command`, an `Action`,
or the `ItemInvoked` handler; `Hotkey` changes the key.

```xml
<megh:Steps Current="2"><sys:String>Account</sys:String><sys:String>Workspace</sys:String>…</megh:Steps>

<megh:Timeline>
  <megh:TimelineItem Header="09:14" Tone="Success">All jobs finished</megh:TimelineItem>   <!-- Default | Success | Danger | Muted -->
</megh:Timeline>
```

## Date and time pickers

One control for a date, a date and time, a time, or a range. `Value` and `EndValue`
are `DateTime?` and bind two-way (Time mode puts the time on today's date).

```xml
<megh:MeghDatePicker Value="{Binding Due}" IsClearable="True"/>
<megh:MeghDatePicker Mode="DateTime" MinuteStep="15" Value="{Binding StartsAt}"/>
<megh:MeghDatePicker Mode="Time" Is12Hour="True" Value="{Binding QuietFrom}"/>
<megh:MeghDatePicker Mode="Range" Presets="Past" Value="{Binding From}" EndValue="{Binding To}"/>
<megh:MeghDatePicker Mode="Range" Presets="Future" Unit="Nights" DisableWeekends="True" MinDate="…"/>
<megh:MeghDatePicker IsInline="True"/>                     <!-- calendar always open -->
```

Same options as `data-picker`: `Placeholder`, `IsClearable`, `IsInline`, `Presets`
(None / Past / Future), `Unit` (Days / Nights), `MonthCount`, `MinuteStep`, `Is12Hour`,
`MinDate`, `MaxDate`, `DisableWeekends`, `DateFilter` (code), `FirstDayOfWeek`.
Keys: ↓ or Enter opens; arrows move a day / week, PageUp/PageDown a month (Shift: a year),
Home/End the week, Enter picks, Esc closes. Click the month title for months, then years.
`MeghCalendar` is the calendar on its own (`SelectedDate`, or `RangeStart`/`RangeEnd`).

## Data table

`MeghDataTable` wraps a DataGrid: you write ordinary `DataGridColumn`s, it adds the toolbar,
bulk bar, states and footer.

```xml
<megh:MeghDataTable ItemsSource="{Binding Jobs}" IsSelectable="True" ExportFileName="jobs"
                    ActionInvoked="OnAction" BulkAction="OnBulk" RowClicked="OnRow">
  <megh:MeghDataTable.Filters>
    <megh:TableFilter Key="State" Label="All states" Values="QUEUED,RUNNING,DONE,FAILED"/>
  </megh:MeghDataTable.Filters>
  <megh:MeghDataTable.Actions>
    <megh:TableAction Id="new" Label="New job" Icon="plus" IsPrimary="True"/>
  </megh:MeghDataTable.Actions>
  <megh:MeghDataTable.BulkActions>
    <megh:TableAction Id="delete" Label="Delete" Icon="trash" IsDanger="True"/>
  </megh:MeghDataTable.BulkActions>
  <DataGridTextColumn Header="JOB" Binding="{Binding Name}" Width="*"/>
  <DataGridTemplateColumn Header="STATE" SortMemberPath="State" CellTemplate="…"/>
</megh:MeghDataTable>
```

- **In memory** (`ItemsSource`): search (every visible column, accents ignored), filters,
  sort (numbers, dates, and text with "job 9" before "job 10"), pages. An ObservableCollection
  updates it live.
- **From a server**: set `FetchAsync = async (query, token) => new TablePage(rows, total)`.
  `TableQuery` has Page, PageSize, SortKey, SortDirection, Search and Filters. The search waits
  for typing to pause, a newer query cancels the older one, and a throw shows the error state with Try again.
- Sorting, search and CSV read each column's `SortMemberPath` (set from its Binding; set it yourself
  on a template column). Header clicks cycle ascending → descending → off.
- Selection survives paging (rows are matched by `RowIdPath`, default `Id`). "Select all N" picks every
  match; in server mode `BulkActionEventArgs.AllMatching` is true and `Query` says which rows.
- Toolbar buttons: column chooser, density (`IsDense`), CSV export (a save dialog; formula-looking
  cells are made safe for Excel). `ShowSearch`, `ShowColumnsMenu`, `ShowDensity`, `ShowExport` hide them.
- States: `EmptyTitle` / `EmptyText` when there are no rows at all, "No results" with a clear button when a
  search or filter finds nothing, a skeleton on the first load, a beam while reloading.
- Code: `Reload()`, `GoTo(page)`, `SetSearch(q)`, `SetFilter(key, value)`, `GetSelection()`,
  `ClearSelection()`, `ToCsv(rows)`, `ExportCsvAsync()`, `Query`, `QueryChanged`.

## Testing with a real mouse

`--drive <dir>` clicks and types through the gallery with real input (SendInput): menus, selects,
pickers and the data table, the way a person would. It logs what happened to `drive.txt` and saves
screen captures. Keep the window visible while it runs. Popups and mouse capture behave differently
when opened from code, so this caught bugs `--shots` couldn't.

## Not ported (yet)

The HTML kit's JavaScript components still without a XAML version: event
calendar, kanban, uploads and CSV import, and charts. A DataGrid, ListBox or your own controls
styled with the kit's brushes cover some of them. The data table doesn't yet remember columns,
density and page size between runs (the web's `storageKey`).

Differences from the web: WPF has no `backdrop-filter`, so glass surfaces sit
on a solid layer instead of blurring what's behind them. There is no
`text-transform` or `letter-spacing`, so write labels and badges in capitals.
Menus are flat (no submenus), like the HTML dropdowns.
