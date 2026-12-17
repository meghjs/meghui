---
title: WPF / XAML
icon: monitor
---

# WPF / XAML

`MeghJs.MeghUI` brings Megh UI to WPF desktop apps on .NET 10: the same tokens, dark and light
themes, all 345 icons, the full and short logos, styles for the standard controls, and Megh controls for dialogs,
toasts, the command palette, date pickers and a data table.

## Install

```sh
dotnet add package MeghJs.MeghUI
```

Target `net10.0-windows` with `<UseWPF>true</UseWPF>`. The namespace is `MeghUI`.

## Set up

1. **Merge the kit** in `App.xaml`:

```xml
<Application x:Class="MyApp.App"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
             xmlns:megh="clr-namespace:MeghUI;assembly=MeghUI"
             StartupUri="MainWindow.xaml">
  <Application.Resources>
    <ResourceDictionary>
      <ResourceDictionary.MergedDictionaries>
        <megh:MeghResources Theme="Dark"/>   <!-- Dark | Light | System -->
      </ResourceDictionary.MergedDictionaries>
    </ResourceDictionary>
  </Application.Resources>
</Application>
```

2. **Style each window** with `Megh.Window`. It draws the background, sets the font and text
   colour, and adds the overlay layer that dialogs, toasts and the command palette use:

```xml
<Window x:Class="MyApp.MainWindow" …
        xmlns:megh="clr-namespace:MeghUI;assembly=MeghUI"
        Style="{StaticResource Megh.Window}" Title="Jobs" Width="1200" Height="760">
```

3. **Fonts:** install Space Grotesk and JetBrains Mono, or the kit falls back to Segoe UI and
   Cascadia Mono / Consolas.

## Theme

```csharp
MeghResources.Current!.Theme = MeghTheme.Light;    // Dark | Light | System
MeghResources.Current!.Toggle();
MeghResources.ThemeChanged += (_, theme) => …;
```

Title bars follow the theme. Use colours with `{DynamicResource}` so they update when it
changes: every token is a brush `Megh.<Name>` and a colour `Megh.<Name>.Color` (`Megh.Accent`,
`Megh.Text`, `Megh.Surface`, `Megh.Danger`, `Megh.Gradient`…).

## Styled controls

Every `Button`, `ToggleButton`, `TextBox`, `PasswordBox`, `ComboBox`, `CheckBox`, `RadioButton`,
`Slider`, `ProgressBar`, `ScrollBar`, `TabControl`, `ListBox`, `DataGrid`, `ContextMenu`,
`ToolTip`, `Hyperlink` and `Separator` gets the Megh look with no extra markup. Variants are keyed
styles and attached properties:

| Web | XAML |
|---|---|
| `m-btn-primary`, `-solid`, `-danger`, `-success`, `-dark`, `-accent`, `-light`, `-danger-light`, `-outline`, `-ghost` | `Style="{StaticResource Megh.Button.Primary}"` etc. |
| `m-btn-sm` / `-lg` / `is-loading` | `megh:Ui.Size="Small"` / `"Large"` / `megh:Ui.IsLoading="True"` |
| An icon in a button, input, tab or menu item | `megh:Ui.Icon="plus"` |
| `placeholder`, `is-danger`, `is-success` | `megh:Ui.Placeholder="…"`, `megh:Ui.State="Danger"` / `"Success"` |
| `m-switch` | `Style="{StaticResource Megh.Switch}"` on a CheckBox or ToggleButton |
| `m-segmented` | `Megh.SegmentedGroup` (Border) + `Megh.Segment` (RadioButton) |
| `m-check-card` | `Megh.CheckCard` on a RadioButton or CheckBox |
| `m-card` (`-brand`, `-dark`, `is-hoverable`) | `HeaderedContentControl` + `Megh.Card` / `.Brand` / `.Dark` / `.Hoverable`; `Tag="Selected"` glows |
| `m-alert-info` … `-danger` | `HeaderedContentControl` + `Megh.Alert.Info` etc. |
| `m-badge` and variants | `ContentControl` + `Megh.Badge` / `.Brand` / `.Success` / … / `.Count` |
| `m-dot`, `m-chip`, `m-avatar` | `Megh.Dot` (Ellipse), `Megh.Chip`, `Megh.Avatar` |
| `m-accordion` | `Expander Style="{StaticResource Megh.Accordion}"` |
| `m-dropdown` | `megh:Ui.DropDown="True"` on a button with a `ContextMenu` |
| `m-table-striped`, `m-num` | `Megh.DataGrid.Striped`, `ElementStyle="{StaticResource Megh.Cell.Num}"` |
| `m-spinner` | `Control Style="{StaticResource Megh.Spinner}"` |
| `m-app-header`, `m-header-box` | `Megh.HeaderBar`, `Megh.HeaderBox` |
| `m-sidebar`, `m-sidebar-link`, `m-sidebar-label` | `Megh.Sidebar`, `Megh.SidebarLink` (RadioButton), `Megh.SidebarLabel` |
| Headings and text | `Megh.H1/H2/H3`, `Megh.MutedText`, `Megh.Label`, `Megh.Help`, `Megh.Code` |
| Logo | `<Image Source="{DynamicResource Megh.Logo}" Height="34"/>` |

```xml
<StackPanel Orientation="Horizontal">
  <Button Content="Cancel"/>
  <Button Style="{StaticResource Megh.Button.Primary}" megh:Ui.Icon="check" Content="Save"/>
</StackPanel>
<TextBox megh:Ui.Placeholder="Search jobs…" megh:Ui.Icon="search"/>
```

## Icons

```xml
<megh:Icon Glyph="users"/>
<megh:Icon Glyph="bell" Size="24" Foreground="{DynamicResource Megh.Accent}"/>
```

## Searchable select

```xml
<megh:MeghSelect IsMultiple="True" IsClearable="True" Placeholder="Regions" SelectedValues="{Binding Regions}">
  <megh:SelectOption Text="Asia" Value="asia" Group="East"/>
  <megh:SelectOption Text="Europe" Value="eu" Hint="2 sites"/>
</megh:MeghSelect>
```

`IsSearchable`, `MaxSelected`, `MaxChips`, `EmptyText`, or `ItemsSource`; bind `SelectedValue`
(single) or `SelectedValues` (multiple).

## Dialogs, drawers, toasts

```csharp
var dialog = new MeghDialog { Header = "Rename job", Content = form, Footer = buttons };
if (await dialog.ShowAsync() is "save") …                 // null for Esc or a click outside

if (await MeghDialog.ConfirmAsync("Delete job?", "This can't be undone.", "Delete", danger: true)) …

await new MeghDrawer { Header = "Job settings", Content = panel }.ShowAsync();

MeghToast.Show("Saved", ToastType.Success);               // Info | Success | Warning | Danger
MeghToast.Show("Payment failed", ToastType.Danger, timeout: 0);   // stays until closed
```

A button inside a dialog closes it with a result:
`Command="{x:Static megh:MeghDialog.CloseCommand}" CommandParameter="save"`. Modals dim the page,
keep focus inside, close on Esc or a click outside, and return focus. `Megh.Dialog.Large` is the
wide dialog. `OverlayHost.For(window).Open(element, options)` shows your own element in the layer.

## Command palette

```xml
<megh:CommandPalette.Palette>
  <megh:CommandPalette ItemInvoked="RunCommand">
    <megh:CommandItem Group="Pages" Title="Jobs" Icon="briefcase" Keywords="queue workers" Shortcut="G J" Tag="jobs"/>
    <megh:CommandItem Group="Actions" Title="New job" Icon="plus" Command="{Binding NewJob}"/>
  </megh:CommandPalette>
</megh:CommandPalette.Palette>
```

Opens with Ctrl+K anywhere in the window (`Hotkey` changes it). Items match on title, keywords
and group, and run a `Command`, an `Action` or the `ItemInvoked` handler.

## Date and time pickers

```xml
<megh:MeghDatePicker Value="{Binding Due}" IsClearable="True"/>
<megh:MeghDatePicker Mode="DateTime" MinuteStep="15" Value="{Binding StartsAt}"/>
<megh:MeghDatePicker Mode="Time" Is12Hour="True" Value="{Binding QuietFrom}"/>
<megh:MeghDatePicker Mode="Range" Presets="Past" Value="{Binding From}" EndValue="{Binding To}"/>
```

`Value` and `EndValue` are `DateTime?`. Also `IsInline`, `Unit` (Days / Nights), `MonthCount`,
`MinDate`, `MaxDate`, `DisableWeekends`, `DateFilter`, `FirstDayOfWeek`. `MeghCalendar` is the
calendar on its own.

## Data table

```xml
<megh:MeghDataTable ItemsSource="{Binding Jobs}" IsSelectable="True" ExportFileName="jobs"
                    ActionInvoked="OnAction" BulkAction="OnBulk" RowClicked="OnRow">
  <megh:MeghDataTable.Filters>
    <megh:TableFilter Key="State" Label="All states" Values="QUEUED,RUNNING,DONE,FAILED"/>
  </megh:MeghDataTable.Filters>
  <megh:MeghDataTable.BulkActions>
    <megh:TableAction Id="delete" Label="Delete" Icon="trash" IsDanger="True"/>
  </megh:MeghDataTable.BulkActions>
  <DataGridTextColumn Header="JOB" Binding="{Binding Name}" Width="*"/>
</megh:MeghDataTable>
```

- **In memory** (`ItemsSource`): search, filters, sort and paging; an `ObservableCollection` updates
  it live.
- **Server data:** `FetchAsync = async (query, token) => new TablePage(rows, total)`; the query has
  page, size, sort, search and filters.
- Selection survives paging (rows matched by `RowIdPath`, default `Id`); toolbar with column
  chooser, density and CSV export; empty, no-results, loading and error states.
- Code: `Reload()`, `GoTo(page)`, `SetSearch(q)`, `SetFilter(key, value)`, `GetSelection()`,
  `ExportCsvAsync()`.

## Steps and timeline

```xml
<megh:Steps Current="2"><sys:String>Account</sys:String><sys:String>Workspace</sys:String></megh:Steps>

<megh:Timeline>
  <megh:TimelineItem Header="09:14" Tone="Success">All jobs finished</megh:TimelineItem>
</megh:Timeline>
```

## Differences from the web

- WPF has no `backdrop-filter`, so glass surfaces sit on a solid layer instead of blurring what's
  behind them.
- There's no `text-transform` or `letter-spacing`: write labels and badges in capitals.
- Menus are flat (no submenus), like the web dropdowns.
- Not ported yet: the event calendar, kanban, uploads and CSV import, and charts.
