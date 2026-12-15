using System.Windows.Input;
using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using MeghUI.Gallery.Pages;

namespace MeghUI.Gallery;

public partial class MainWindow : Window
{
    private static readonly Dictionary<string, Func<FrameworkElement>> Pages = new()
    {
        ["overview"] = () => new OverviewPage(),
        ["buttons"] = () => new ButtonsPage(),
        ["forms"] = () => new FormsPage(),
        ["choices"] = () => new ChoicesPage(),
        ["pickers"] = () => new PickersPage(),
        ["display"] = () => new DisplayPage(),
        ["navigation"] = () => new NavigationPage(),
        ["tables"] = () => new TablesPage(),
        ["datatable"] = () => new DataTablePage(),
        ["overlays"] = () => new OverlaysPage(),
        ["icons"] = () => new IconsPage(),
    };
    private readonly Dictionary<string, FrameworkElement> _built = new();

    public MainWindow()
    {
        InitializeComponent();
        IconCount.Content = MeghUI.Icon.Names.Count.ToString();
        MeghResources.ThemeChanged += (_, t) => SyncThemeButton(t);
        SyncThemeButton(MeghResources.Current!.Resolved);
        Show(App.Args.GetValueOrDefault("page", "overview"));
        if (App.Args.TryGetValue("shots", out var dir)) Loaded += async (_, _) => await Shots(dir);
        if (App.Args.TryGetValue("drive", out var drive)) Loaded += async (_, _) => await Drive(drive);
    }

    private void Navigate(object sender, RoutedEventArgs e) => Show((string)((FrameworkElement)sender).Tag);

    private void Show(string name)
    {
        if (!Pages.ContainsKey(name)) name = "overview";
        foreach (var r in Nav.Children.OfType<RadioButton>())
            if ((string)r.Tag == name && r.IsChecked != true) r.IsChecked = true;
        if (!_built.TryGetValue(name, out var page)) _built[name] = page = Pages[name]();
        Page.Content = page;
        Scroller.ScrollToTop();
    }

    private void RunCommand(object? sender, CommandItem item)
    {
        switch (item.Tag)
        {
            case "!theme": MeghResources.Current!.Toggle(); break;
            case "!toast": MeghToast.Show("Hello from the command palette."); break;
            case string page: Show(page); break;
        }
    }

    private void ToggleTheme(object sender, RoutedEventArgs e) => MeghResources.Current!.Toggle();

    private void SyncThemeButton(MeghTheme t) => MeghUI.Ui.SetIcon(ThemeButton, t == MeghTheme.Dark ? "sun" : "moon");

    /// <summary>--shots DIR: every page, both themes, as PNGs (for checking the port by eye).</summary>
    private async Task Shots(string dir)
    {
        Directory.CreateDirectory(dir);
        foreach (var theme in new[] { MeghTheme.Dark, MeghTheme.Light })
        {
            MeghResources.Current!.Theme = theme;
            foreach (var name in Pages.Keys)
            {
                Show(name);
                await Dispatcher.InvokeAsync(() => { }, DispatcherPriority.ApplicationIdle);
                await Task.Delay(700); // let check/switch animations settle
                UpdateLayout();
                var prefix = Path.Combine(dir, theme.ToString().ToLowerInvariant());
                if (name == "overview") Save((FrameworkElement)GetVisualChild(0), prefix + "-window.png", null);
                Save((FrameworkElement)Page.Content, $"{prefix}-{name}.png", (Brush)FindResource("Megh.Bg"));
            }
            await OverlayShots(Path.Combine(dir, theme.ToString().ToLowerInvariant()));
            await SelectShots(Path.Combine(dir, theme.ToString().ToLowerInvariant()));
        }
        Application.Current.Shutdown();
    }

    // --drive DIR: real clicks on every dropdown; see Driver.
    private async Task Drive(string dir)
    {
        Directory.CreateDirectory(dir);
        Driver.Dir = dir;
        Driver.Log.Clear();
        Topmost = true;
        Activate();
        await Task.Delay(800);
        void Note(string s) => Driver.Note(s);

        await Driver.Click(AccountButton);
        Note($"account menu open after click: {AccountButton.ContextMenu!.IsOpen}");
        Driver.Shot(this, "drive-account");
        await Driver.Key(Driver.Esc);
        Note($"account menu open after Esc: {AccountButton.ContextMenu!.IsOpen}");

        Show("navigation");
        await Task.Delay(400);
        var nav = (NavigationPage)Page.Content;
        await Driver.Click(nav.ActionsButton);
        Note($"actions menu open after click: {nav.ActionsButton.ContextMenu!.IsOpen}");
        Driver.Shot(this, "drive-actions");
        await Driver.Key(Driver.Esc);

        Show("forms");
        await Task.Delay(400);
        var forms = (FormsPage)Page.Content;
        await Driver.Click(forms.RegionCombo);
        Note($"combobox open after click: {forms.RegionCombo.IsDropDownOpen}");
        Driver.Shot(this, "drive-combobox");
        await Driver.Key(Driver.Down);
        await Driver.Key(Driver.Enter);
        Note($"combobox after Down+Enter: open={forms.RegionCombo.IsDropDownOpen} value={forms.RegionCombo.SelectionBoxItem}");

        Show("choices");
        await Task.Delay(400);
        var ch = (ChoicesPage)Page.Content;
        await Driver.Click(ch.Region);
        Note($"select open after click: {ch.Region.IsDropDownOpen}, focus in search: {Keyboard.FocusedElement?.GetType().Name}");
        Note($"  captured={Mouse.Captured?.GetType().Name ?? "none"}");
        Driver.Shot(this, "drive-select");
        await Driver.Type("malaysia");
        Note($"select query: '{ch.Region.Query}'");
        await Driver.Key(Driver.Enter);
        Note($"select after Enter: open={ch.Region.IsDropDownOpen} value={ch.Region.SelectedValue}");
        await Driver.Click(ch.Region);
        Note($"select reopened by click: {ch.Region.IsDropDownOpen}");
        await Driver.Click(ch.Region, new Point(30, 18));
        Note($"select after second click on field: open={ch.Region.IsDropDownOpen}");
        if (ch.Region.IsDropDownOpen) await Driver.Key(Driver.Esc);

        await Driver.Click(ch.Queues, new Point(ch.Queues.ActualWidth - 120, 18));
        Note($"multiselect open after click: {ch.Queues.IsDropDownOpen}");
        await Driver.Key(Driver.Down);
        await Driver.Key(Driver.Down);
        await Driver.Key(Driver.Enter);
        Note($"multiselect after Down Down Enter: open={ch.Queues.IsDropDownOpen} values={string.Join(",", ch.Queues.SelectedValues!.Cast<object>())}");
        Driver.Shot(this, "drive-multiselect");
        // mouse: click the "billing" row
        var list = (ItemsControl)ch.Queues.Template.FindName("PART_List", ch.Queues);
        var billing = (FrameworkElement)list.ItemContainerGenerator.ContainerFromItem(ch.Queues.Rows.First(r => r.Text == "billing"));
        await Driver.Click(billing);
        Note($"multiselect after clicking billing row: open={ch.Queues.IsDropDownOpen} values={string.Join(",", ch.Queues.SelectedValues!.Cast<object>())}");
        await Driver.Key(Driver.Esc);
        Note($"multiselect after Esc: open={ch.Queues.IsDropDownOpen}");
        // chip x: removes "email" without opening
        var chips = FindAll<Button>(ch.Queues).Where(b => b.Command == MeghSelect.RemoveCommand).ToList();
        await Driver.Click(chips[0]);
        Note($"after chip x: open={ch.Queues.IsDropDownOpen} values={string.Join(",", ch.Queues.SelectedValues!.Cast<object>())}");
        // click outside closes
        await Driver.Click(ch.Region);
        Note($"region open again: {ch.Region.IsDropDownOpen}, captured={Mouse.Captured?.GetType().Name ?? "none"}");
        await Driver.Click(ch.Queues, new Point(ch.Queues.ActualWidth - 140, 18));
        Note($"click on another field: region open={ch.Region.IsDropDownOpen}, queues open={ch.Queues.IsDropDownOpen}");
        await Driver.Click(Page, new Point(200, 10));
        Note($"click on page: queues open={ch.Queues.IsDropDownOpen}");
        // clear x on the single select
        var clear = FindAll<Button>(ch.Region).First(b => b.Command == MeghSelect.ClearCommand);
        await Driver.Click(clear);
        Note($"after clear x: region value={ch.Region.SelectedValue ?? "null"} open={ch.Region.IsDropDownOpen}");
        await DrivePickers();
        await DriveTable();
        Note("done");
        Application.Current.Shutdown();
    }

    private async Task DrivePickers()
    {
        void Note(string s) => Driver.Note(s);
        Show("pickers");
        await Task.Delay(500);
        var pg = (PickersPage)Page.Content;
        Border Host(MeghDatePicker p) => (Border)p.Template.FindName("PART_PopupHost", p);

        await Driver.Click(pg.Due);
        Note($"date picker open after click: {pg.Due.IsDropDownOpen}, focus={Keyboard.FocusedElement?.GetType().Name} {(Keyboard.FocusedElement as CalendarCell)?.Date:yyyy-MM-dd}");
        Driver.Shot(this, "drive-date");
        await Driver.Key(0x27); // Right
        await Driver.Key(Driver.Enter);
        Note($"date after Right+Enter: open={pg.Due.IsDropDownOpen} value={pg.Due.Value:yyyy-MM-dd} (today+1 = {DateTime.Today.AddDays(1):yyyy-MM-dd}) text='{pg.Due.DisplayText}'");

        await Driver.Click(pg.Period);
        Note($"range open: {pg.Period.IsDropDownOpen}");
        Driver.Shot(this, "drive-range");
        var preset = FindAll<TimeOption>(Host(pg.Period)).First(b => (string)b.Content == "Last 30 days");
        await Driver.Click(preset);
        Note($"range after 'Last 30 days': open={pg.Period.IsDropDownOpen} {pg.Period.Value:yyyy-MM-dd}→{pg.Period.EndValue:yyyy-MM-dd} count='{pg.Period.CountText}' text='{pg.Period.DisplayText}'");

        // range by clicking two days in the calendar
        await Driver.Click(pg.Period);
        var days = FindAll<CalendarCell>(Host(pg.Period)).Where(c => c.IsVisible && c.IsEnabled && !c.IsOutside).ToList();
        await Driver.Click(days[9]);
        Note($"range after first day: open={pg.Period.IsDropDownOpen} text='{pg.Period.DisplayText}'");
        await Driver.Click(days[13]);
        Note($"range after second day: open={pg.Period.IsDropDownOpen} {pg.Period.Value:yyyy-MM-dd}→{pg.Period.EndValue:yyyy-MM-dd} count='{pg.Period.CountText}'");

        await Driver.Click(pg.Starts);
        var ten = FindAll<TimeOption>(Host(pg.Starts)).First(b => (string)b.Content == "10");
        await Driver.Click(ten);
        Note($"datetime after hour 10: open={pg.Starts.IsDropDownOpen} value={pg.Starts.Value:yyyy-MM-dd HH:mm}");
        Driver.Shot(this, "drive-datetime");
        await Driver.Key(Driver.Esc);
        Note($"datetime after Esc: open={pg.Starts.IsDropDownOpen}");

        await Driver.Click(pg.Quiet);
        var pm = FindAll<TimeOption>(Host(pg.Quiet)).First(b => (string)b.Content == "PM");
        await Driver.Click(pm);
        Note($"12h after PM: value={pg.Quiet.Value:HH:mm} text='{pg.Quiet.DisplayText}'");
        Driver.Shot(this, "drive-time");
        await Driver.Click(Page, new Point(300, 10));
        Note($"12h after click outside: open={pg.Quiet.IsDropDownOpen}");

        var inlineDays = FindAll<CalendarCell>(pg.Inline).Where(c => c.IsVisible && c.IsEnabled && !c.IsOutside).ToList();
        await Driver.Click(inlineDays[4]);
        Note($"inline after click: value={pg.Inline.Value:yyyy-MM-dd} open={pg.Inline.IsDropDownOpen}");
    }

    private async Task DriveTable()
    {
        void Note(string s) => Driver.Note(s);
        Show("datatable");
        await Task.Delay(600);
        var pg = (DataTablePage)Page.Content;
        var t = pg.Jobs;
        DataGrid Grid(MeghDataTable x) => (DataGrid)x.Template.FindName("PART_Grid", x);
        Note($"table: range='{t.RangeText}' rows={Grid(t).Items.Count} state={t.State}");

        var pager = (Panel)t.Template.FindName("PART_Pager", t);
        await Driver.Click(pager.Children.OfType<Button>().First(b => b.Content as string == "3"));
        Note($"after page 3: range='{t.RangeText}'");

        var header = FindAll<System.Windows.Controls.Primitives.DataGridColumnHeader>(Grid(t)).First(h => h.Content as string == "TOOK");
        await Driver.Click(header);
        var first = (Job)Grid(t).Items[0];
        Note($"after sort TOOK: page={t.Page} first.TookMs={first.TookMs} (min={SampleData.ManyJobs.Min(j => j.TookMs)})");
        await Driver.Click(header);
        Note($"after sort again: first.TookMs={((Job)Grid(t).Items[0]).TookMs} (max={SampleData.ManyJobs.Max(j => j.TookMs)})");

        await Driver.Click((FrameworkElement)t.Template.FindName("PART_Search", t));
        await Driver.Type("csv");
        await Task.Delay(400);
        Note($"search 'csv': total={t.Total} range='{t.RangeText}' (expected {SampleData.ManyJobs.Count(j => j.Name.Contains("Csv"))})");
        await Driver.Type("zzz");
        await Task.Delay(400);
        Note($"search 'csvzzz': state={t.State}");
        Driver.Shot(this, "drive-table-nomatch");
        var clear = FindAll<Button>(t).First(b => b.Command == MeghDataTable.ClearFiltersCommand);
        await Driver.Click(clear);
        Note($"after 'Clear search and filters': state={t.State} total={t.Total}");

        var stateFilter = FindAll<MeghSelect>(t).First();
        await Driver.Click(stateFilter);
        var list = (ItemsControl)stateFilter.Template.FindName("PART_List", stateFilter);
        await Driver.Click((FrameworkElement)list.ItemContainerGenerator.ContainerFromItem(stateFilter.Rows.First(r => r.Text == "FAILED")));
        Note($"filter FAILED: total={t.Total} (expected {SampleData.ManyJobs.Count(j => j.State == "FAILED")}) open={stateFilter.IsDropDownOpen}");

        var checks = FindAll<CheckBox>(Grid(t)).ToList();   // [0] header, then rows
        Note($"  checkboxes={checks.Count}; [0] ctx={checks[0].DataContext?.GetType().Name}; [1] ctx={checks[1].DataContext?.GetType().Name} visible={checks[1].IsVisible}");
        await Driver.Click(checks[1], new Point(8, checks[1].ActualHeight / 2));
        Note($"  after click [1]: checked={checks[1].IsChecked} gridSelected={Grid(t).SelectedItems.Count} mode={Grid(t).SelectionMode}");
        await Driver.Click(checks[2], new Point(8, checks[2].ActualHeight / 2));
        Note($"two checkboxes: hasSelection={t.HasSelection} '{t.SelectionText}' selectAll='{t.SelectAllText}'");
        Driver.Shot(this, "drive-table-bulk");
        var selAll = FindAll<Button>(t).First(b => b.Command == MeghDataTable.SelectAllMatchingCommand);
        await Driver.Click(selAll);
        Note($"after select all: '{t.SelectionText}' picked={t.GetSelection().Count}");
        var retry = FindAll<Button>((Panel)t.Template.FindName("PART_BulkActions", t)).First();
        await Driver.Click(retry);
        Note($"after bulk Retry: hasSelection={t.HasSelection}");
        t.SetFilter("State", null);
        await Task.Delay(200);

        var row = FindAll<DataGridRow>(Grid(t)).First();
        var cell = FindAll<DataGridCell>(row).Skip(2).First();
        await Driver.Click(cell);
        Note($"row click: said='{pg.Said.Text}' selected={t.HasSelection}");

        await Driver.Click((FrameworkElement)t.Template.FindName("PART_ColumnsButton", t));
        Driver.Shot(this, "drive-table-columns");
        await Driver.Key(Driver.Esc);
        var density = FindAll<System.Windows.Controls.Primitives.ToggleButton>(t).First(b => b.Name == "Density");
        await Driver.Click(density);
        Note($"density: dense={t.IsDense}");
        await Driver.Click(density);

        // server
        var r = pg.Remote;
        r.BringIntoView();
        pg.Slow.IsChecked = false;
        await Task.Delay(400);
        Note($"remote: state={r.State} range='{r.RangeText}' loading={r.IsLoading}");
        pg.Fail.IsChecked = true;
        r.Reload();
        await Task.Delay(500);
        Note($"remote after failing fetch: state={r.State} error='{r.ErrorText}'");
        Driver.Shot(this, "drive-table-error");
        var again = FindAll<Button>(r).First(b => b.Command == MeghDataTable.ReloadCommand);
        await Driver.Click(again);
        await Task.Delay(500);
        Note($"remote after Try again: state={r.State} range='{r.RangeText}'");
        Note($"empty table: state={pg.Nothing.State}");
    }

    private static IEnumerable<T> FindAll<T>(DependencyObject root) where T : DependencyObject
    {
        for (var i = 0; i < VisualTreeHelper.GetChildrenCount(root); i++)
        {
            var c = VisualTreeHelper.GetChild(root, i);
            if (c is T t) yield return t;
            foreach (var d in FindAll<T>(c)) yield return d;
        }
    }

    // Opens the selects and saves their dropdowns (a popup is its own window, so it's drawn on its own).
    private async Task SelectShots(string prefix)
    {
        Show("choices");
        var page = (ChoicesPage)Page.Content;
        async Task Snap(MeghSelect select, string name, string query)
        {
            select.IsDropDownOpen = true;
            await Dispatcher.InvokeAsync(() => { }, DispatcherPriority.ApplicationIdle);
            select.Query = query;
            await Task.Delay(400);
            var popup = (System.Windows.Controls.Primitives.Popup)select.Template.FindName("PART_Popup", select);
            Save((FrameworkElement)popup.Child, $"{prefix}-open-{name}.png", (Brush)FindResource("Megh.Bg"));
            select.IsDropDownOpen = false;
        }
        await Snap(page.Region, "select", "");
        await Snap(page.Region, "select-search", "sao");
        await Snap(page.Queues, "multiselect", "");

        Show("pickers");
        var pk = (PickersPage)Page.Content;
        async Task Pick(MeghDatePicker p, string name)
        {
            p.IsDropDownOpen = true;
            await Dispatcher.InvokeAsync(() => { }, DispatcherPriority.ApplicationIdle);
            await Task.Delay(500);
            Save((FrameworkElement)p.Template.FindName("PART_PopupHost", p), $"{prefix}-open-{name}.png", (Brush)FindResource("Megh.Bg"));
            p.IsDropDownOpen = false;
        }
        await Pick(pk.Period, "range");
        await Pick(pk.Starts, "datetime");
        await Pick(pk.Quiet, "time12");
    }

    // Opens each overlay for real and saves the whole window: the overlay layer is in the window's visual tree.
    private async Task OverlayShots(string prefix)
    {
        Show("overlays");
        var window = (FrameworkElement)GetVisualChild(0);
        async Task Snap(string name)
        {
            await Dispatcher.InvokeAsync(() => { }, DispatcherPriority.ApplicationIdle);
            await Task.Delay(500);
            UpdateLayout();
            Save(window, $"{prefix}-open-{name}.png", null);
        }

        var confirm = MeghDialog.ConfirmAsync("Delete job?", "SendWelcomeEmail and its 1,284 runs are deleted. This can't be undone.",
            "Delete", danger: true, owner: this);
        MeghToast.Show("Settings saved.", owner: this);
        MeghToast.Show("Payment failed: card declined.", ToastType.Danger, timeout: 0, owner: this);
        await Snap("dialog");
        OverlayHost.For(this).OpenOverlays[^1].Close(false);
        if (await confirm) throw new InvalidOperationException("Closing with false should return false.");

        var palette = CommandPalette.GetPalette(this)!;
        palette.Open(this);
        palette.Query = "ta";
        await Snap("palette");
        palette.Close();

        var drawer = new MeghDrawer { Header = "Job settings", Content = new TextBlock { Text = "Drawer body." } };
        Ui.SetIcon(drawer, "settings");
        var shown = drawer.ShowAsync(this);
        await Snap("drawer");
        drawer.Close("done");
        if (await shown is not "done") throw new InvalidOperationException("Drawer result was lost.");
        foreach (var t in OverlayHost.For(this).Children.OfType<StackPanel>().SelectMany(p => p.Children.OfType<MeghToast>()).ToList()) t.Dismiss();
        await Task.Delay(300);
    }

    // Draws an element through a VisualBrush so its position on screen doesn't matter.
    private static void Save(FrameworkElement el, string file, Brush? background)
    {
        const double pad = 24;
        double w = el.ActualWidth + (background is null ? 0 : pad * 2), h = el.ActualHeight + (background is null ? 0 : pad * 2);
        var dv = new DrawingVisual();
        using (var dc = dv.RenderOpen())
        {
            if (background is not null) dc.DrawRectangle(background, null, new Rect(0, 0, w, h));
            var o = background is null ? 0 : pad;
            dc.DrawRectangle(new VisualBrush(el) { Stretch = Stretch.Fill, ViewboxUnits = BrushMappingMode.Absolute, Viewbox = new Rect(0, 0, el.ActualWidth, el.ActualHeight) }, null, new Rect(o, o, el.ActualWidth, el.ActualHeight));
        }
        var bmp = new RenderTargetBitmap((int)w, (int)h, 96, 96, PixelFormats.Pbgra32);
        bmp.Render(dv);
        var png = new PngBitmapEncoder();
        png.Frames.Add(BitmapFrame.Create(bmp));
        using var f = File.Create(file);
        png.Save(f);
    }
}
