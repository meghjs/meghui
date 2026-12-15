using System.Collections;
using System.Collections.Concurrent;
using System.Collections.ObjectModel;
using System.Collections.Specialized;
using System.ComponentModel;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Text;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Data;
using System.Windows.Input;
using System.Windows.Markup;
using System.Windows.Threading;

namespace MeghUI;

/// <summary>A toolbar button or a bulk action on a <see cref="MeghDataTable"/>.</summary>
public class TableAction
{
    public string Id { get; set; } = "";
    public string Label { get; set; } = "";
    public string? Icon { get; set; }
    /// <summary>Toolbar: the gradient button.</summary>
    public bool IsPrimary { get; set; }
    /// <summary>Bulk bar: red.</summary>
    public bool IsDanger { get; set; }
}

/// <summary>A dropdown filter in the toolbar: rows whose <see cref="Key"/> equals the picked option.</summary>
public class TableFilter
{
    /// <summary>Property path on the row, e.g. "State".</summary>
    public string Key { get; set; } = "";
    /// <summary>Shown while nothing is picked, e.g. "All states".</summary>
    public string Label { get; set; } = "";
    /// <summary>The choices, comma separated (handy in XAML): "DONE,FAILED,RETRYING".</summary>
    public string? Values { get; set; }
    /// <summary>The choices (from code). Wins over <see cref="Values"/>.</summary>
    public IList? Options { get; set; }

    internal IEnumerable<object> Choices() =>
        Options?.Cast<object>() ?? (Values ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
}

/// <summary>What a server fetch asks for. Page counts from 1.</summary>
public sealed record TableQuery(int Page, int PageSize, string? SortKey, ListSortDirection? SortDirection, string Search,
    IReadOnlyDictionary<string, object> Filters);

/// <summary>One page of rows from the server, and how many rows match in all.</summary>
public sealed record TablePage(IReadOnlyList<object> Rows, int Total);

public sealed class BulkActionEventArgs(TableAction action, IReadOnlyList<object> ids, IReadOnlyList<object> rows, bool allMatching, TableQuery query) : EventArgs
{
    public TableAction Action { get; } = action;
    /// <summary>Ids of the picked rows (see RowIdPath). With AllMatching, only the ones loaded so far.</summary>
    public IReadOnlyList<object> Ids { get; } = ids;
    public IReadOnlyList<object> Rows { get; } = rows;
    /// <summary>"Select all N matching" was used: act on everything <see cref="Query"/> matches.</summary>
    public bool AllMatching { get; } = allMatching;
    public TableQuery Query { get; } = query;
}

public enum TableState { Rows, Empty, NoMatches, Error }

/// <summary>
/// A DataGrid with the HTML kit's data-table extras: search, filters, sort, pages, selection with a
/// bulk bar, a column chooser, density, CSV export, and empty / no-match / loading / error states.
/// <code>
/// &lt;megh:MeghDataTable ItemsSource="{Binding Jobs}" IsSelectable="True" ActionInvoked="…" BulkAction="…"&gt;
///   &lt;megh:MeghDataTable.Filters&gt;&lt;megh:TableFilter Key="State" Label="All states" Values="DONE,FAILED"/&gt;&lt;/megh:MeghDataTable.Filters&gt;
///   &lt;megh:MeghDataTable.BulkActions&gt;&lt;megh:TableAction Id="retry" Label="Retry"/&gt;&lt;/megh:MeghDataTable.BulkActions&gt;
///   &lt;DataGridTextColumn Header="NAME" Binding="{Binding Name}"/&gt;
/// &lt;/megh:MeghDataTable&gt;
/// </code>
/// Data in memory: ItemsSource. Data from a server: set <see cref="FetchAsync"/> instead; it gets a
/// <see cref="TableQuery"/> and returns a <see cref="TablePage"/>. Sorting, searching and CSV use each
/// column's SortMemberPath (set from its Binding; set it yourself on a template column).
/// </summary>
[ContentProperty(nameof(Columns))]
public class MeghDataTable : Control
{
    public static readonly RoutedCommand ReloadCommand = new(nameof(ReloadCommand), typeof(MeghDataTable));
    public static readonly RoutedCommand ClearSelectionCommand = new(nameof(ClearSelectionCommand), typeof(MeghDataTable));
    public static readonly RoutedCommand SelectAllMatchingCommand = new(nameof(SelectAllMatchingCommand), typeof(MeghDataTable));
    public static readonly RoutedCommand ClearFiltersCommand = new(nameof(ClearFiltersCommand), typeof(MeghDataTable));
    public static readonly RoutedCommand ExportCommand = new(nameof(ExportCommand), typeof(MeghDataTable));
    public static readonly RoutedCommand ColumnsCommand = new(nameof(ColumnsCommand), typeof(MeghDataTable));

    public static readonly DependencyProperty ItemsSourceProperty = Reg<IEnumerable?>(nameof(ItemsSource), null, (t, e) => t.OnItemsSource(e));
    public static readonly DependencyProperty PageSizeProperty = Reg(nameof(PageSize), 10, (t, _) => { t._page = 1; t.Refresh(); });
    public static readonly DependencyProperty PageSizesProperty = Reg<IList<int>>(nameof(PageSizes), new[] { 10, 25, 50, 100 });
    public static readonly DependencyProperty ShowSearchProperty = Reg(nameof(ShowSearch), true);
    public static readonly DependencyProperty SearchPlaceholderProperty = Reg(nameof(SearchPlaceholder), "Search…");
    public static readonly DependencyProperty IsSelectableProperty = Reg(nameof(IsSelectable), false, (t, _) => t.SetupColumns());
    public static readonly DependencyProperty ShowColumnsMenuProperty = Reg(nameof(ShowColumnsMenu), true);
    public static readonly DependencyProperty ShowDensityProperty = Reg(nameof(ShowDensity), true);
    public static readonly DependencyProperty ShowExportProperty = Reg(nameof(ShowExport), true);
    public static readonly DependencyProperty IsDenseProperty = Reg(nameof(IsDense), false);
    public static readonly DependencyProperty ExportFileNameProperty = Reg(nameof(ExportFileName), "export");
    public static readonly DependencyProperty EmptyTitleProperty = Reg(nameof(EmptyTitle), "Nothing here yet");
    public static readonly DependencyProperty EmptyTextProperty = Reg(nameof(EmptyText), "Rows show up here once there are some.");
    public static readonly DependencyProperty RowIdPathProperty = Reg(nameof(RowIdPath), "Id");

    private static readonly DependencyPropertyKey StateKey = RegRO(nameof(State), TableState.Rows);
    private static readonly DependencyPropertyKey IsLoadingKey = RegRO(nameof(IsLoading), false);
    private static readonly DependencyPropertyKey HasSelectionKey = RegRO(nameof(HasSelection), false);
    private static readonly DependencyPropertyKey SelectionTextKey = RegRO(nameof(SelectionText), "");
    private static readonly DependencyPropertyKey SelectAllTextKey = RegRO<string?>(nameof(SelectAllText), null);
    private static readonly DependencyPropertyKey RangeTextKey = RegRO(nameof(RangeText), "");
    private static readonly DependencyPropertyKey ErrorTextKey = RegRO(nameof(ErrorText), "");
    private static readonly DependencyPropertyKey NoMatchTextKey = RegRO(nameof(NoMatchText), "");
    private static readonly DependencyPropertyKey TotalKey = RegRO(nameof(Total), 0);
    public static readonly DependencyProperty StateProperty = StateKey.DependencyProperty;
    public static readonly DependencyProperty IsLoadingProperty = IsLoadingKey.DependencyProperty;
    public static readonly DependencyProperty HasSelectionProperty = HasSelectionKey.DependencyProperty;
    public static readonly DependencyProperty SelectionTextProperty = SelectionTextKey.DependencyProperty;
    public static readonly DependencyProperty SelectAllTextProperty = SelectAllTextKey.DependencyProperty;
    public static readonly DependencyProperty RangeTextProperty = RangeTextKey.DependencyProperty;
    public static readonly DependencyProperty ErrorTextProperty = ErrorTextKey.DependencyProperty;
    public static readonly DependencyProperty NoMatchTextProperty = NoMatchTextKey.DependencyProperty;
    public static readonly DependencyProperty TotalProperty = TotalKey.DependencyProperty;

    // query state
    private int _page = 1;
    private string? _sortKey;
    private ListSortDirection? _sortDir;
    private string _search = "";
    private readonly Dictionary<string, object> _filters = new();

    // data
    private List<object> _matching = new();      // client mode: every row that matches, sorted
    private List<object> _pageRows = new();
    private int _total;
    private bool _everHadRows;
    private CancellationTokenSource? _cts;
    private readonly DispatcherTimer _debounce;

    // selection: id → row, across pages
    private readonly Dictionary<object, object> _selected = new();
    private bool _allMatching;
    private bool _swapping;

    // template parts
    private DataGrid? _grid;
    private TextBox? _searchBox;
    private Panel? _filtersPanel, _actionsPanel, _bulkPanel, _pager;
    private ComboBox? _pageSizeBox;
    private CheckBox? _headerCheck;
    private DataGridTemplateColumn? _checkColumn;
    private INotifyCollectionChanged? _watched;

    static MeghDataTable()
    {
        Bind(ReloadCommand, t => t.Reload());
        Bind(ClearSelectionCommand, t => t.ClearSelection());
        Bind(SelectAllMatchingCommand, t => t.SelectAllMatching());
        Bind(ClearFiltersCommand, t => t.ClearFilters());
        Bind(ExportCommand, t => _ = t.ExportCsvAsync());
        Bind(ColumnsCommand, t => t.ShowColumnsMenu_());
        FocusableProperty.OverrideMetadata(typeof(MeghDataTable), new FrameworkPropertyMetadata(false));
    }

    public MeghDataTable()
    {
        _debounce = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(250) };
        _debounce.Tick += (_, _) =>
        {
            _debounce.Stop();
            var q = _searchBox?.Text.Trim() ?? "";
            if (q == _search) return;
            _search = q;
            _page = 1;
            Refresh();
        };
        Columns.CollectionChanged += (_, _) => SetupColumns();
        Filters.CollectionChanged += (_, _) => BuildToolbar();
        Actions.CollectionChanged += (_, _) => BuildToolbar();
        BulkActions.CollectionChanged += (_, _) => BuildToolbar();
    }

    // ---------- public surface ----------

    /// <summary>The grid's columns (any DataGridColumn).</summary>
    public ObservableCollection<DataGridColumn> Columns { get; } = new();
    public ObservableCollection<TableFilter> Filters { get; } = new();
    /// <summary>Buttons in the toolbar; a click raises <see cref="ActionInvoked"/>.</summary>
    public ObservableCollection<TableAction> Actions { get; } = new();
    /// <summary>Buttons in the bulk bar while rows are picked; a click raises <see cref="BulkAction"/>.</summary>
    public ObservableCollection<TableAction> BulkActions { get; } = new();

    /// <summary>All rows, in memory. Search, filters, sort and pages run here.</summary>
    public IEnumerable? ItemsSource { get => (IEnumerable?)GetValue(ItemsSourceProperty); set => SetValue(ItemsSourceProperty, value); }

    /// <summary>Server mode: return one page for the query. Called again on every change; the token
    /// cancels when a newer query starts. Throw to show the error state.</summary>
    public Func<TableQuery, CancellationToken, Task<TablePage>>? FetchAsync
    {
        get => _fetch;
        set { _fetch = value; if (IsLoaded) Refresh(); }
    }
    private Func<TableQuery, CancellationToken, Task<TablePage>>? _fetch;

    public int PageSize { get => (int)GetValue(PageSizeProperty); set => SetValue(PageSizeProperty, value); }
    public IList<int> PageSizes { get => (IList<int>)GetValue(PageSizesProperty); set => SetValue(PageSizesProperty, value); }
    public bool ShowSearch { get => (bool)GetValue(ShowSearchProperty); set => SetValue(ShowSearchProperty, value); }
    public string SearchPlaceholder { get => (string)GetValue(SearchPlaceholderProperty); set => SetValue(SearchPlaceholderProperty, value); }
    /// <summary>Checkbox column, bulk bar, "select all N matching".</summary>
    public bool IsSelectable { get => (bool)GetValue(IsSelectableProperty); set => SetValue(IsSelectableProperty, value); }
    public bool ShowColumnsMenu { get => (bool)GetValue(ShowColumnsMenuProperty); set => SetValue(ShowColumnsMenuProperty, value); }
    public bool ShowDensity { get => (bool)GetValue(ShowDensityProperty); set => SetValue(ShowDensityProperty, value); }
    public bool ShowExport { get => (bool)GetValue(ShowExportProperty); set => SetValue(ShowExportProperty, value); }
    /// <summary>Compact rows (the density button).</summary>
    public bool IsDense { get => (bool)GetValue(IsDenseProperty); set => SetValue(IsDenseProperty, value); }
    /// <summary>CSV file name, without ".csv".</summary>
    public string ExportFileName { get => (string)GetValue(ExportFileNameProperty); set => SetValue(ExportFileNameProperty, value); }
    /// <summary>Shown when there are no rows at all (not when a search finds none).</summary>
    public string EmptyTitle { get => (string)GetValue(EmptyTitleProperty); set => SetValue(EmptyTitleProperty, value); }
    public string EmptyText { get => (string)GetValue(EmptyTextProperty); set => SetValue(EmptyTextProperty, value); }
    /// <summary>Property that identifies a row, so a selection survives paging and reloads. Default "Id"; the row itself if missing.</summary>
    public string RowIdPath { get => (string)GetValue(RowIdPathProperty); set => SetValue(RowIdPathProperty, value); }

    public TableState State => (TableState)GetValue(StateProperty);
    public bool IsLoading => (bool)GetValue(IsLoadingProperty);
    public bool HasSelection => (bool)GetValue(HasSelectionProperty);
    /// <summary>"3 selected".</summary>
    public string SelectionText => (string)GetValue(SelectionTextProperty);
    /// <summary>"Select all 248" while only some are picked; null otherwise.</summary>
    public string? SelectAllText => (string?)GetValue(SelectAllTextProperty);
    /// <summary>"1–10 of 248".</summary>
    public string RangeText => (string)GetValue(RangeTextProperty);
    public string ErrorText => (string)GetValue(ErrorTextProperty);
    public string NoMatchText => (string)GetValue(NoMatchTextProperty);
    /// <summary>Rows matching the search and filters.</summary>
    public int Total => (int)GetValue(TotalProperty);
    public int Page => _page;
    public int PageCount => Math.Max(1, (int)Math.Ceiling(_total / (double)Math.Max(1, PageSize)));

    /// <summary>The query as it stands (what FetchAsync gets).</summary>
    public TableQuery Query => new(_page, PageSize, _sortKey, _sortDir, _search, new Dictionary<string, object>(_filters));

    public event EventHandler<TableAction>? ActionInvoked;
    public event EventHandler<BulkActionEventArgs>? BulkAction;
    /// <summary>A click on a row (not on its checkbox or a button in it).</summary>
    public event EventHandler<object>? RowClicked;
    /// <summary>Page, sort, search or filters changed.</summary>
    public event EventHandler<TableQuery>? QueryChanged;

    /// <summary>Runs the query again (server: fetches; memory: re-reads ItemsSource).</summary>
    public void Reload() => Refresh();

    public void GoTo(int page) { _page = Math.Clamp(page, 1, PageCount); Refresh(); }

    public void SetSearch(string text)
    {
        if (_searchBox is not null) _searchBox.Text = text;
        _search = text.Trim();
        _page = 1;
        Refresh();
    }

    /// <summary>Sets a filter (null clears it).</summary>
    public void SetFilter(string key, object? value)
    {
        if (value is null || value is "") _filters.Remove(key); else _filters[key] = value;
        foreach (var s in FilterSelects()) if ((string)s.Tag == key) s.SelectedValue = value;
        _page = 1;
        Refresh();
    }

    /// <summary>The picked rows (with "all matching", only the ones loaded so far).</summary>
    public IReadOnlyList<object> GetSelection() => _selected.Values.ToList();

    public void ClearSelection()
    {
        _selected.Clear();
        _allMatching = false;
        _swapping = true;
        _grid?.UnselectAll();
        _swapping = false;
        UpdateSelection();
    }

    // ---------- template ----------

    public override void OnApplyTemplate()
    {
        base.OnApplyTemplate();
        if (_grid is not null)
        {
            _grid.Sorting -= OnSorting;
            _grid.SelectionChanged -= OnGridSelection;
            _grid.PreviewMouseLeftButtonDown -= OnGridMouseDown;
            _grid.Columns.Clear();
        }
        if (_searchBox is not null) _searchBox.TextChanged -= OnSearchText;
        if (_pageSizeBox is not null) _pageSizeBox.SelectionChanged -= OnPageSizePicked;

        _grid = GetTemplateChild("PART_Grid") as DataGrid;
        _searchBox = GetTemplateChild("PART_Search") as TextBox;
        _filtersPanel = GetTemplateChild("PART_Filters") as Panel;
        _actionsPanel = GetTemplateChild("PART_Actions") as Panel;
        _bulkPanel = GetTemplateChild("PART_BulkActions") as Panel;
        _pager = GetTemplateChild("PART_Pager") as Panel;
        _pageSizeBox = GetTemplateChild("PART_PageSize") as ComboBox;

        if (_grid is not null)
        {
            _grid.AutoGenerateColumns = false;
            _grid.IsReadOnly = true;
            _grid.Sorting += OnSorting;
            _grid.SelectionChanged += OnGridSelection;
            _grid.PreviewMouseLeftButtonDown += OnGridMouseDown;
        }
        if (_searchBox is not null) _searchBox.TextChanged += OnSearchText;
        if (_pageSizeBox is not null)
        {
            _pageSizeBox.ItemsSource = PageSizes;
            _pageSizeBox.SelectedItem = PageSize;
            _pageSizeBox.SelectionChanged += OnPageSizePicked;
        }
        SetupColumns();
        BuildToolbar();
        Refresh();
    }

    private void SetupColumns()
    {
        if (_grid is null) return;
        _grid.Columns.Clear();
        _checkColumn = null;
        if (IsSelectable)
        {
            _headerCheck = new CheckBox { IsThreeState = true, Focusable = false, ToolTip = "Select this page", HorizontalAlignment = HorizontalAlignment.Left };
            _headerCheck.Click += (_, _) =>
            {
                var all = _pageRows.Count > 0 && _pageRows.All(r => _selected.ContainsKey(Id(r)));
                if (all) _grid.UnselectAll(); else _grid.SelectAll();
            };
            _checkColumn = new DataGridTemplateColumn
            {
                Header = _headerCheck, Width = new DataGridLength(54), CanUserSort = false, CanUserResize = false, CanUserReorder = false,
                CellTemplate = (DataTemplate)FindResource("Megh.TableCheckCell"),
            };
            _grid.Columns.Add(_checkColumn);
        }
        foreach (var c in Columns) _grid.Columns.Add(c);
        _grid.SelectionMode = IsSelectable ? DataGridSelectionMode.Extended : DataGridSelectionMode.Single;
    }

    private void BuildToolbar()
    {
        if (_filtersPanel is not null)
        {
            _filtersPanel.Children.Clear();
            foreach (var f in Filters)
            {
                var select = new MeghSelect
                {
                    Placeholder = f.Label, IsClearable = true, Tag = f.Key, Width = 170, Margin = new Thickness(0, 0, 8, 0),
                    ItemsSource = f.Choices().ToList(), SelectedValue = _filters.GetValueOrDefault(f.Key),
                };
                select.IsSearchable = select.ItemsSource.Cast<object>().Count() > 7;
                Ui.SetSize(select, ControlSize.Small);
                select.SelectionChanged += (_, _) =>
                {
                    if (select.SelectedValue is { } v) _filters[f.Key] = v; else _filters.Remove(f.Key);
                    _page = 1;
                    Refresh();
                };
                _filtersPanel.Children.Add(select);
            }
        }
        if (_actionsPanel is not null)
        {
            _actionsPanel.Children.Clear();
            foreach (var a in Actions)
            {
                var b = new Button { Content = a.Label, Margin = new Thickness(8, 0, 0, 0) };
                if (a.Icon is not null) Ui.SetIcon(b, a.Icon);
                Ui.SetSize(b, ControlSize.Small);
                b.SetResourceReference(StyleProperty, a.IsPrimary ? "Megh.Button.Primary" : "Megh.Button");
                b.Click += (_, _) => ActionInvoked?.Invoke(this, a);
                _actionsPanel.Children.Add(b);
            }
        }
        if (_bulkPanel is not null)
        {
            _bulkPanel.Children.Clear();
            foreach (var a in BulkActions)
            {
                var b = new Button { Content = a.Label, Margin = new Thickness(0, 0, 8, 0) };
                if (a.Icon is not null) Ui.SetIcon(b, a.Icon);
                Ui.SetSize(b, ControlSize.Small);
                b.SetResourceReference(StyleProperty, a.IsDanger ? "Megh.Button.DangerLight" : "Megh.Button");
                b.Click += (_, _) => RaiseBulk(a);
                _bulkPanel.Children.Add(b);
            }
        }
    }

    private IEnumerable<MeghSelect> FilterSelects() => _filtersPanel?.Children.OfType<MeghSelect>() ?? [];

    // ---------- data ----------

    private void OnItemsSource(DependencyPropertyChangedEventArgs e)
    {
        if (_watched is not null) _watched.CollectionChanged -= OnSourceChanged;
        _watched = e.NewValue as INotifyCollectionChanged;
        if (_watched is not null) _watched.CollectionChanged += OnSourceChanged;
        Refresh();
    }

    private void OnSourceChanged(object? sender, NotifyCollectionChangedEventArgs e) => Refresh();

    private async void Refresh()
    {
        if (_grid is null) return;
        QueryChanged?.Invoke(this, Query);
        if (FetchAsync is { } fetch) await FetchPage(fetch);
        else RunInMemory();
    }

    private void RunInMemory()
    {
        var rows = ItemsSource?.Cast<object>().Where(r => r is not null).ToList() ?? new List<object>();
        _everHadRows = rows.Count > 0;
        IEnumerable<object> q = rows;
        foreach (var (key, value) in _filters)
            q = q.Where(r => string.Equals(Text(Get(r, key)), Text(value), StringComparison.OrdinalIgnoreCase));
        if (_search.Length > 0)
        {
            var words = Fold(_search).Split(' ', StringSplitOptions.RemoveEmptyEntries);
            var keys = SearchKeys().ToList();
            q = q.Where(r =>
            {
                var hay = Fold(string.Join(' ', keys.Select(k => Text(Get(r, k)))));
                return words.All(hay.Contains);
            });
        }
        var list = q.ToList();
        if (_sortKey is { } sk && _sortDir is { } dir)
        {
            var cmp = Comparer<object?>.Create(CompareValues);
            list = (dir == ListSortDirection.Ascending ? list.OrderBy(r => Get(r, sk), cmp) : list.OrderByDescending(r => Get(r, sk), cmp)).ToList();
        }
        _matching = list;
        _total = list.Count;
        _page = Math.Clamp(_page, 1, PageCount);
        ShowPage(list.Skip((_page - 1) * PageSize).Take(PageSize).ToList());
        SetValue(ErrorTextKey, "");
        SetState();
    }

    private async Task FetchPage(Func<TableQuery, CancellationToken, Task<TablePage>> fetch)
    {
        _cts?.Cancel();
        var cts = _cts = new CancellationTokenSource();
        SetValue(IsLoadingKey, true);
        try
        {
            var result = await fetch(Query, cts.Token);
            if (cts.IsCancellationRequested) return;
            _total = result.Total;
            if (_total > 0) _everHadRows = true;
            if (_page > PageCount && _total > 0)
            {
                _page = PageCount;
                await FetchPage(fetch);
                return;
            }
            ShowPage(result.Rows.ToList());
            SetValue(ErrorTextKey, "");
            SetState();
        }
        catch (OperationCanceledException) when (cts.IsCancellationRequested) { }
        catch (Exception ex)
        {
            if (cts.IsCancellationRequested) return;
            SetValue(ErrorTextKey, ex.Message);
            SetValue(StateKey, TableState.Error);
            // no stale rows under the message
            _swapping = true;
            _pageRows = new List<object>();
            _grid!.ItemsSource = _pageRows;
            _swapping = false;
            SetValue(RangeTextKey, "");
            _pager?.Children.Clear();
        }
        finally
        {
            if (_cts == cts) SetValue(IsLoadingKey, false);
        }
    }

    private void ShowPage(List<object> rows)
    {
        _pageRows = rows;
        _swapping = true;
        _grid!.ItemsSource = rows;
        // Auto columns only ever grow from what they first saw (often no rows while loading): fit them to this page
        foreach (var c in _grid.Columns.Where(c => c.Width.IsAuto && c != _checkColumn))
        {
            c.Width = 0;
            c.Width = DataGridLength.Auto;
        }
        _grid.UpdateLayout();
        foreach (var r in rows)
            if (_allMatching || _selected.ContainsKey(Id(r))) _grid.SelectedItems.Add(r);
        _swapping = false;
        // a picked row's object may be new after a reload: keep the newest
        foreach (var r in rows) if (_selected.ContainsKey(Id(r))) _selected[Id(r)] = r;

        var from = _total == 0 ? 0 : (_page - 1) * PageSize + 1;
        var to = Math.Min(_total, (_page - 1) * PageSize + rows.Count);
        SetValue(RangeTextKey, _total == 0 ? "0 results" : $"{from}–{to} of {_total:N0}");
        SetValue(TotalKey, _total);
        BuildPager();
        UpdateSelection();
    }

    private void SetState()
    {
        var filtered = _search.Length > 0 || _filters.Count > 0;
        SetValue(StateKey, _total > 0 ? TableState.Rows : filtered || _everHadRows ? TableState.NoMatches : TableState.Empty);
        SetValue(NoMatchTextKey, _search.Length > 0 ? $"Nothing matches “{_search}”." : "No rows match these filters.");
    }

    private void ClearFilters()
    {
        _filters.Clear();
        foreach (var s in FilterSelects()) s.SelectedValue = null;
        if (_searchBox is not null) _searchBox.Text = "";
        _search = "";
        _page = 1;
        Refresh();
    }

    private void OnSearchText(object sender, TextChangedEventArgs e)
    {
        _debounce.Stop();
        _debounce.Interval = TimeSpan.FromMilliseconds(FetchAsync is null ? 120 : 300);
        _debounce.Start();
    }

    private void OnPageSizePicked(object sender, SelectionChangedEventArgs e)
    {
        if (_pageSizeBox?.SelectedItem is int n && n != PageSize) PageSize = n;
    }

    // header click: ascending → descending → off
    private void OnSorting(object? sender, DataGridSortingEventArgs e)
    {
        e.Handled = true;
        var key = e.Column.SortMemberPath;
        if (string.IsNullOrEmpty(key)) return;
        if (_sortKey != key) { _sortKey = key; _sortDir = ListSortDirection.Ascending; }
        else if (_sortDir == ListSortDirection.Ascending) _sortDir = ListSortDirection.Descending;
        else { _sortKey = null; _sortDir = null; }
        foreach (var c in _grid!.Columns) c.SortDirection = c == e.Column ? _sortDir : null;
        _page = 1;
        Refresh();
    }

    private void BuildPager()
    {
        if (_pager is null) return;
        _pager.Children.Clear();
        var count = PageCount;
        Button Btn(object content, int page, bool current = false, string? icon = null)
        {
            var b = new Button { Content = content, Margin = new Thickness(2, 0, 2, 0), IsEnabled = page >= 1 && page <= count && !current, MinWidth = 32 };
            b.SetResourceReference(StyleProperty, current ? "Megh.Button.Primary" : "Megh.Button.Ghost");
            Ui.SetSize(b, ControlSize.Small);
            if (icon is not null) { Ui.SetIcon(b, icon); b.Content = null; b.ToolTip = content; }
            if (current) b.IsEnabled = true;
            b.Click += (_, _) => { if (!current) GoTo(page); };
            return b;
        }
        _pager.Children.Add(Btn("Previous page", _page - 1, icon: "chevron-left"));
        foreach (var p in PageWindow(_page, count))
        {
            if (p == 0)
            {
                var gap = new TextBlock { Text = "…", VerticalAlignment = VerticalAlignment.Center, Margin = new Thickness(4, 0, 4, 0) };
                gap.SetResourceReference(TextBlock.ForegroundProperty, "Megh.Muted");
                _pager.Children.Add(gap);
            }
            else _pager.Children.Add(Btn(p.ToString(CultureInfo.CurrentCulture), p, p == _page));
        }
        _pager.Children.Add(Btn("Next page", _page + 1, icon: "chevron-right"));
    }

    /// <summary>1 … 4 5 6 … 20 (0 marks a gap).</summary>
    internal static IEnumerable<int> PageWindow(int page, int count)
    {
        if (count <= 7) { for (var i = 1; i <= count; i++) yield return i; yield break; }
        var from = Math.Max(2, page - 1);
        var to = Math.Min(count - 1, page + 1);
        if (page <= 3) { from = 2; to = 5; }
        if (page >= count - 2) { from = count - 4; to = count - 1; }
        yield return 1;
        if (from > 2) yield return 0;
        for (var i = from; i <= to; i++) yield return i;
        if (to < count - 1) yield return 0;
        yield return count;
    }

    // ---------- selection ----------

    private object Id(object row) => Get(row, RowIdPath) ?? row;

    private void OnGridSelection(object sender, SelectionChangedEventArgs e)
    {
        if (_swapping) return;
        foreach (var r in e.RemovedItems) { _selected.Remove(Id(r)); _allMatching = false; }
        foreach (var r in e.AddedItems) _selected[Id(r)] = r;
        UpdateSelection();
    }

    private void UpdateSelection()
    {
        var count = _allMatching ? _total : _selected.Count;
        SetValue(HasSelectionKey, IsSelectable && count > 0);
        SetValue(SelectionTextKey, _allMatching ? $"All {_total:N0} selected" : $"{count:N0} selected");
        SetValue(SelectAllTextKey, !_allMatching && count > 0 && count < _total ? $"Select all {_total:N0}" : null);
        if (_headerCheck is not null)
        {
            var on = _pageRows.Count(r => _selected.ContainsKey(Id(r)) || _allMatching);
            _headerCheck.IsChecked = on == 0 ? false : on == _pageRows.Count ? true : null;
        }
    }

    private void SelectAllMatching()
    {
        if (FetchAsync is null)
        {
            foreach (var r in _matching) _selected[Id(r)] = r;   // in memory we know every row
            _swapping = true;
            _grid?.SelectAll();
            _swapping = false;
        }
        else
        {
            _allMatching = true;                                   // server: the query stands for them
            _swapping = true;
            _grid?.SelectAll();
            _swapping = false;
            foreach (var r in _pageRows) _selected[Id(r)] = r;
        }
        UpdateSelection();
    }

    private void RaiseBulk(TableAction action) =>
        BulkAction?.Invoke(this, new BulkActionEventArgs(action, _selected.Keys.ToList(), _selected.Values.ToList(), _allMatching, Query));

    // a click on a row: the RowClicked event, and no selection change (checkboxes select)
    private void OnGridMouseDown(object sender, MouseButtonEventArgs e)
    {
        var src = e.OriginalSource as DependencyObject;
        if (src is null || src.FindAncestor<DataGridColumnHeader>() is not null) return;
        // the checkbox column: one press toggles the row. DataGridCell also selects on mouse-down
        // (even when handled), so without this the press selects and the click unselects again.
        if (_checkColumn is not null && src.FindAncestor<DataGridCell>() is { } cell && cell.Column == _checkColumn
            && src.FindAncestor<DataGridRow>() is { } picked)
        {
            picked.IsSelected = !picked.IsSelected;
            e.Handled = true;
            return;
        }
        if (src.FindAncestor<ButtonBase>() is not null || src.FindAncestor<TextBoxBase>() is not null) return;
        if (src.FindAncestor<DataGridRow>() is not { } row) return;
        RowClicked?.Invoke(this, row.Item);
        e.Handled = true;
    }

    // ---------- columns menu ----------

    private void ShowColumnsMenu_()
    {
        if (_grid is null || GetTemplateChild("PART_ColumnsButton") is not FrameworkElement button) return;
        var menu = new ContextMenu { PlacementTarget = button, Placement = PlacementMode.Bottom, VerticalOffset = 6 };
        var label = new MenuItem { Header = "COLUMNS" };
        label.SetResourceReference(StyleProperty, "Megh.MenuLabel");
        menu.Items.Add(label);
        foreach (var c in Columns)
        {
            var item = new MenuItem
            {
                Header = HeaderText(c), IsCheckable = true, StaysOpenOnClick = true, IsChecked = c.Visibility == Visibility.Visible,
            };
            item.Click += (_, _) =>
            {
                // keep at least one column
                if (!item.IsChecked && Columns.Count(x => x.Visibility == Visibility.Visible) <= 1) { item.IsChecked = true; return; }
                c.Visibility = item.IsChecked ? Visibility.Visible : Visibility.Collapsed;
            };
            menu.Items.Add(item);
        }
        menu.IsOpen = true;
    }

    private static string HeaderText(DataGridColumn c) => c.Header switch
    {
        string s => s,
        TextBlock t => t.Text,
        ContentControl cc => cc.Content?.ToString() ?? "",
        null => "",
        var o => o.ToString() ?? "",
    };

    // ---------- CSV ----------

    /// <summary>CSV of the given rows (visible columns, in order). Values that look like formulas are quoted safe.</summary>
    public string ToCsv(IEnumerable<object> rows)
    {
        var cols = Columns.Where(c => c.Visibility == Visibility.Visible && !string.IsNullOrEmpty(c.SortMemberPath))
            .OrderBy(c => c.DisplayIndex).ToList();
        var sb = new StringBuilder();
        sb.AppendLine(string.Join(',', cols.Select(c => Csv(HeaderText(c)))));
        foreach (var r in rows) sb.AppendLine(string.Join(',', cols.Select(c => Csv(CellText(c, r)))));
        return sb.ToString();
    }

    private static string Csv(string s)
    {
        if (s.Length > 0 && "=+-@\t\r".Contains(s[0])) s = "'" + s;   // no formula injection in Excel
        return s.IndexOfAny([',', '"', '\n', '\r']) >= 0 ? $"\"{s.Replace("\"", "\"\"")}\"" : s;
    }

    private static string CellText(DataGridColumn c, object row)
    {
        var v = Get(row, c.SortMemberPath);
        if (c is DataGridBoundColumn { Binding: Binding { StringFormat: { } f } } && v is IFormattable fv)
            return f.Contains('{') ? string.Format(CultureInfo.CurrentCulture, f, v) : fv.ToString(f, CultureInfo.CurrentCulture);
        return Text(v);
    }

    /// <summary>Asks where to save, then writes every matching row (server mode: fetches them).</summary>
    public async Task ExportCsvAsync()
    {
        IEnumerable<object> rows = _matching;
        if (FetchAsync is { } fetch)
        {
            if (_total == 0) return;
            var all = await fetch(Query with { Page = 1, PageSize = _total }, CancellationToken.None);
            rows = all.Rows;
        }
        var dlg = new Microsoft.Win32.SaveFileDialog
        {
            FileName = ExportFileName + ".csv", DefaultExt = ".csv", Filter = "CSV (*.csv)|*.csv",
        };
        if (dlg.ShowDialog(Window.GetWindow(this)) != true) return;
        await File.WriteAllTextAsync(dlg.FileName, ToCsv(rows), new UTF8Encoding(true));
        MeghToast.Show($"Saved {Path.GetFileName(dlg.FileName)}", ToastType.Success, owner: Window.GetWindow(this));
    }

    // ---------- values ----------

    private IEnumerable<string> SearchKeys() =>
        Columns.Where(c => c.Visibility == Visibility.Visible && !string.IsNullOrEmpty(c.SortMemberPath)).Select(c => c.SortMemberPath);

    private static readonly ConcurrentDictionary<(Type, string), PropertyInfo?> Props = new();

    /// <summary>Reads a property path ("Customer.Name") from a row; dictionaries and DataRowView work too.</summary>
    public static object? Get(object? row, string? path)
    {
        if (row is null || string.IsNullOrEmpty(path)) return null;
        object? cur = row;
        foreach (var part in path.Split('.'))
        {
            if (cur is null) return null;
            if (cur is System.Data.DataRowView drv) { cur = drv.Row.Table.Columns.Contains(part) ? drv[part] : null; continue; }
            if (cur is IDictionary<string, object?> d) { cur = d.TryGetValue(part, out var v) ? v : null; continue; }
            var prop = Props.GetOrAdd((cur.GetType(), part), k => k.Item1.GetProperty(k.Item2, BindingFlags.Public | BindingFlags.Instance));
            cur = prop?.GetValue(cur);
        }
        return cur is DBNull ? null : cur;
    }

    private static string Text(object? v) => v switch
    {
        null => "",
        DateTime d => d.TimeOfDay == TimeSpan.Zero ? d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) : d.ToString("yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture),
        IFormattable f => f.ToString(null, CultureInfo.CurrentCulture),
        _ => v.ToString() ?? "",
    };

    // numbers as numbers, dates as dates, text naturally ("job 9" before "job 10"); empty last
    private static int CompareValues(object? a, object? b)
    {
        if (a is null || a is "") return b is null || b is "" ? 0 : 1;
        if (b is null || b is "") return -1;
        if (IsNumber(a) && IsNumber(b)) return Convert.ToDouble(a, CultureInfo.InvariantCulture).CompareTo(Convert.ToDouble(b, CultureInfo.InvariantCulture));
        if (a is string || b is string || a.GetType() != b.GetType())
            return CultureInfo.CurrentCulture.CompareInfo.Compare(Text(a), Text(b), CompareOptions.IgnoreCase | CompareOptions.NumericOrdering);
        return a is IComparable c ? c.CompareTo(b) : 0;
    }

    private static bool IsNumber(object o) => o is byte or sbyte or short or ushort or int or uint or long or ulong or float or double or decimal;

    private static string Fold(string s) => MeghSelect.Fold(s);

    private static void Bind(RoutedCommand command, Action<MeghDataTable> run) =>
        CommandManager.RegisterClassCommandBinding(typeof(MeghDataTable),
            new CommandBinding(command, (s, e) => { run((MeghDataTable)s); e.Handled = true; }));

    private static DependencyProperty Reg<T>(string name, T fallback, Action<MeghDataTable, DependencyPropertyChangedEventArgs>? changed = null) =>
        DependencyProperty.Register(name, typeof(T), typeof(MeghDataTable),
            new PropertyMetadata(fallback, changed is null ? null : (d, e) => changed((MeghDataTable)d, e)));

    private static DependencyPropertyKey RegRO<T>(string name, T fallback) =>
        DependencyProperty.RegisterReadOnly(name, typeof(T), typeof(MeghDataTable), new PropertyMetadata(fallback));
}
