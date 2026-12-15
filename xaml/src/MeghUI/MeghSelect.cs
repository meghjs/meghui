using System.Collections;
using System.Collections.ObjectModel;
using System.Collections.Specialized;
using System.ComponentModel;
using System.Globalization;
using System.Runtime.CompilerServices;
using System.Text;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Input;
using System.Windows.Markup;

namespace MeghUI;

/// <summary>One choice in a <see cref="MeghSelect"/> (like an &lt;option&gt;).</summary>
public class SelectOption
{
    private object? _value;

    public SelectOption() { }
    public SelectOption(string text, object? value = null) { Text = text; _value = value; }

    /// <summary>What the row and the field show.</summary>
    public string Text { get; set; } = "";
    /// <summary>What SelectedValue(s) get. Defaults to <see cref="Text"/>.</summary>
    public object Value { get => _value ?? Text; set => _value = value; }
    /// <summary>Small mono text on the right of the row (data-hint); also matched by the search.</summary>
    public string? Hint { get; set; }
    /// <summary>Extra words the search matches (data-keywords).</summary>
    public string? Keywords { get; set; }
    /// <summary>Heading the option is listed under (an &lt;optgroup&gt;).</summary>
    public string? Group { get; set; }
    public bool IsDisabled { get; set; }

    public override string ToString() => Text;
}

/// <summary>A row in the dropdown: a group heading or an option, with its current state. Used by the template.</summary>
public sealed class SelectRow : INotifyPropertyChanged
{
    private bool _selected, _disabled, _active, _visible = true;
    private string _before = "", _match = "", _after = "";

    internal SelectRow(SelectOption? option, string? header, bool multiple)
    {
        Option = option;
        Header = header;
        IsMultiple = multiple;
        _before = option?.Text ?? "";
    }

    public SelectOption? Option { get; }
    public string? Header { get; }
    public bool IsHeader => Option is null;
    public bool IsMultiple { get; }
    public string Text => Option?.Text ?? "";
    public string? Hint => Option?.Hint;

    public bool IsSelected { get => _selected; set => Set(ref _selected, value); }
    public bool IsDisabled { get => _disabled; set => Set(ref _disabled, value); }
    public bool IsActive { get => _active; set => Set(ref _active, value); }
    public bool IsVisible { get => _visible; set => Set(ref _visible, value); }
    /// <summary>The label split around the search match, so the match can be highlighted.</summary>
    public string Before { get => _before; set => Set(ref _before, value); }
    public string Match { get => _match; set => Set(ref _match, value); }
    public string After { get => _after; set => Set(ref _after, value); }

    internal string Keys = "";
    internal SelectRow? GroupRow;

    public event PropertyChangedEventHandler? PropertyChanged;
    private void Set<T>(ref T field, T value, [CallerMemberName] string? name = null)
    {
        if (EqualityComparer<T>.Default.Equals(field, value)) return;
        field = value;
        PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
    }
}

/// <summary>
/// Searchable select, single or multiple (like select[data-select]).
/// <code>
/// &lt;megh:MeghSelect Placeholder="Pick a region" IsClearable="True" SelectedValue="{Binding Region}"&gt;
///   &lt;megh:SelectOption Group="Asia Pacific" Text="ap-southeast-5" Hint="Kuala Lumpur" Keywords="malaysia"/&gt;
/// &lt;/megh:MeghSelect&gt;
///
/// &lt;megh:MeghSelect IsMultiple="True" MaxSelected="2" ItemsSource="{Binding Queues}" SelectedValues="{Binding Watched}"/&gt;
/// </code>
/// Options come from the child SelectOptions, or from ItemsSource (SelectOptions, or any objects: their
/// ToString() is the label and the object is the value).
/// Keys: Enter, Space or ↓ opens; type to search; ↑↓ move; Enter picks; Esc closes;
/// Backspace in an empty search removes the last chip.
/// </summary>
[ContentProperty(nameof(Options))]
[TemplatePart(Name = "PART_Search", Type = typeof(TextBox))]
[TemplatePart(Name = "PART_List", Type = typeof(ItemsControl))]
public class MeghSelect : DropDownControl
{
    public static readonly RoutedCommand RemoveCommand = new(nameof(RemoveCommand), typeof(MeghSelect));
    public static readonly RoutedCommand ClearCommand = new(nameof(ClearCommand), typeof(MeghSelect));
    public static readonly RoutedCommand SelectAllCommand = new(nameof(SelectAllCommand), typeof(MeghSelect));

    public static readonly DependencyProperty IsMultipleProperty = Reg(nameof(IsMultiple), false, (s, _) => s.Rebuild());
    public static readonly DependencyProperty IsSearchableProperty = Reg(nameof(IsSearchable), true);
    public static readonly DependencyProperty IsClearableProperty = Reg(nameof(IsClearable), false);
    public static readonly DependencyProperty PlaceholderProperty = Reg(nameof(Placeholder), "Select…");
    public static readonly DependencyProperty SearchPlaceholderProperty = Reg(nameof(SearchPlaceholder), "Search…");
    public static readonly DependencyProperty EmptyTextProperty = Reg(nameof(EmptyText), "No matches");
    public static readonly DependencyProperty MaxSelectedProperty = Reg(nameof(MaxSelected), 0, (s, _) => s.Render());
    public static readonly DependencyProperty MaxChipsProperty = Reg(nameof(MaxChips), 3, (s, _) => s.Render());
    public static readonly DependencyProperty ItemsSourceProperty = Reg<IEnumerable?>(nameof(ItemsSource), null, (s, e) => s.OnItemsSource(e));
    public static readonly DependencyProperty QueryProperty = Reg(nameof(Query), "", (s, _) => s.OnQuery());

    public static readonly DependencyProperty SelectedValueProperty = DependencyProperty.Register(nameof(SelectedValue), typeof(object), typeof(MeghSelect),
        new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault, (d, _) => ((MeghSelect)d).PullValues()));
    public static readonly DependencyProperty SelectedValuesProperty = DependencyProperty.Register(nameof(SelectedValues), typeof(IList), typeof(MeghSelect),
        new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault, (d, e) => ((MeghSelect)d).OnSelectedValuesChanged(e)));

    private static readonly DependencyPropertyKey HasValueKey = RegRO(nameof(HasValue), false);
    private static readonly DependencyPropertyKey DisplayTextKey = RegRO(nameof(DisplayText), "");
    private static readonly DependencyPropertyKey MoreTextKey = RegRO<string?>(nameof(MoreText), null);
    private static readonly DependencyPropertyKey CountTextKey = RegRO(nameof(CountText), "");
    private static readonly DependencyPropertyKey HasResultsKey = RegRO(nameof(HasResults), true);
    public static readonly DependencyProperty HasValueProperty = HasValueKey.DependencyProperty;
    public static readonly DependencyProperty DisplayTextProperty = DisplayTextKey.DependencyProperty;
    public static readonly DependencyProperty MoreTextProperty = MoreTextKey.DependencyProperty;
    public static readonly DependencyProperty CountTextProperty = CountTextKey.DependencyProperty;
    public static readonly DependencyProperty HasResultsProperty = HasResultsKey.DependencyProperty;

    private readonly List<SelectRow> _options = new();
    private TextBox? _search;
    private ItemsControl? _list;
    private SelectRow? _active;
    private bool _syncing;
    private INotifyCollectionChanged? _watchedSource, _watchedValues;

    static MeghSelect()
    {
        Bind(RemoveCommand, (s, p) => { if (p is SelectRow r) s.Toggle(r, false); });
        Bind(ClearCommand, (s, _) => s.ClearAll());
        Bind(SelectAllCommand, (s, _) => s.SelectAllVisible());
    }

    public MeghSelect()
    {
        Options.CollectionChanged += (_, _) => Rebuild();
    }

    /// <summary>Options written as children in XAML.</summary>
    public ObservableCollection<SelectOption> Options { get; } = new();

    /// <summary>The dropdown rows (group headings and options). For the template.</summary>
    public ObservableCollection<SelectRow> Rows { get; } = new();

    /// <summary>Selected options shown as chips in the field (multiple). For the template.</summary>
    public ObservableCollection<SelectRow> Chips { get; } = new();

    /// <summary>The options picked now, in list order.</summary>
    public IReadOnlyList<SelectOption> SelectedOptions => _options.Where(r => r.IsSelected).Select(r => r.Option!).ToList();

    public bool IsMultiple { get => (bool)GetValue(IsMultipleProperty); set => SetValue(IsMultipleProperty, value); }
    /// <summary>Search box in the dropdown. Default true (data-search="false" turns it off).</summary>
    public bool IsSearchable { get => (bool)GetValue(IsSearchableProperty); set => SetValue(IsSearchableProperty, value); }
    /// <summary>An × in the field clears it (data-clearable).</summary>
    public bool IsClearable { get => (bool)GetValue(IsClearableProperty); set => SetValue(IsClearableProperty, value); }
    public string Placeholder { get => (string)GetValue(PlaceholderProperty); set => SetValue(PlaceholderProperty, value); }
    public string SearchPlaceholder { get => (string)GetValue(SearchPlaceholderProperty); set => SetValue(SearchPlaceholderProperty, value); }
    /// <summary>Shown when the search matches nothing (data-empty).</summary>
    public string EmptyText { get => (string)GetValue(EmptyTextProperty); set => SetValue(EmptyTextProperty, value); }
    /// <summary>Most options a multiple select takes; 0 = no limit (data-max).</summary>
    public int MaxSelected { get => (int)GetValue(MaxSelectedProperty); set => SetValue(MaxSelectedProperty, value); }
    /// <summary>Chips shown before "+N more" (data-chips). Default 3.</summary>
    public int MaxChips { get => (int)GetValue(MaxChipsProperty); set => SetValue(MaxChipsProperty, value); }
    public IEnumerable? ItemsSource { get => (IEnumerable?)GetValue(ItemsSourceProperty); set => SetValue(ItemsSourceProperty, value); }
    /// <summary>The search text.</summary>
    public string Query { get => (string)GetValue(QueryProperty); set => SetValue(QueryProperty, value); }

    /// <summary>Single select: the picked option's Value (null when empty). Binds two-way.</summary>
    public object? SelectedValue { get => GetValue(SelectedValueProperty); set => SetValue(SelectedValueProperty, value); }
    /// <summary>
    /// Multiple select: the picked Values. Binds two-way; a bound list you can change (an ObservableCollection)
    /// is updated in place, so its element type can be anything.
    /// </summary>
    public IList? SelectedValues { get => (IList?)GetValue(SelectedValuesProperty); set => SetValue(SelectedValuesProperty, value); }

    public bool HasValue => (bool)GetValue(HasValueProperty);
    /// <summary>Single select: the picked option's text.</summary>
    public string DisplayText => (string)GetValue(DisplayTextProperty);
    /// <summary>"+2 more" when there are more picks than chips.</summary>
    public string? MoreText => (string?)GetValue(MoreTextProperty);
    /// <summary>"2 of 3 selected", in the footer of a multiple select.</summary>
    public string CountText => (string)GetValue(CountTextProperty);
    public bool HasResults => (bool)GetValue(HasResultsProperty);

    /// <summary>Raised when the user (or Clear, Select all) changes the selection.</summary>
    public event EventHandler? SelectionChanged;

    // ---------- template ----------

    public override void OnApplyTemplate()
    {
        base.OnApplyTemplate();
        if (_list is not null) { _list.PreviewMouseLeftButtonUp -= OnListClick; _list.MouseMove -= OnListHover; }
        _search = GetTemplateChild("PART_Search") as TextBox;
        _list = GetTemplateChild("PART_List") as ItemsControl;
        if (_list is not null)
        {
            _list.ItemsSource = Rows;
            _list.PreviewMouseLeftButtonUp += OnListClick;
            _list.MouseMove += OnListHover;
        }
    }

    // ---------- building rows ----------

    private void OnItemsSource(DependencyPropertyChangedEventArgs e)
    {
        if (_watchedSource is not null) _watchedSource.CollectionChanged -= OnSourceChanged;
        _watchedSource = e.NewValue as INotifyCollectionChanged;
        if (_watchedSource is not null) _watchedSource.CollectionChanged += OnSourceChanged;
        Rebuild();
    }

    private void OnSourceChanged(object? sender, NotifyCollectionChangedEventArgs e) => Rebuild();

    private void Rebuild()
    {
        var source = ItemsSource is null
            ? Options.ToList()
            : ItemsSource.Cast<object?>().Where(o => o is not null).Select(o => o as SelectOption ?? new SelectOption(o!.ToString() ?? "", o)).ToList();

        Rows.Clear();
        _options.Clear();
        _active = null;
        // options of a group are listed together, groups in the order they first appear
        foreach (var group in source.GroupBy(o => o.Group))
        {
            SelectRow? head = null;
            if (!string.IsNullOrEmpty(group.Key)) Rows.Add(head = new SelectRow(null, group.Key, IsMultiple));
            foreach (var option in group)
            {
                var row = new SelectRow(option, null, IsMultiple)
                {
                    GroupRow = head,
                    Keys = Fold($"{option.Hint} {option.Keywords}"),
                };
                Rows.Add(row);
                _options.Add(row);
            }
        }
        PullValues();
    }

    // ---------- values in and out ----------

    private void OnSelectedValuesChanged(DependencyPropertyChangedEventArgs e)
    {
        if (_watchedValues is not null) _watchedValues.CollectionChanged -= OnValuesCollectionChanged;
        _watchedValues = e.NewValue as INotifyCollectionChanged;
        if (_watchedValues is not null) _watchedValues.CollectionChanged += OnValuesCollectionChanged;
        PullValues();
    }

    private void OnValuesCollectionChanged(object? sender, NotifyCollectionChangedEventArgs e) => PullValues();

    // SelectedValue(s) → rows
    private void PullValues()
    {
        if (_syncing) return;
        if (IsMultiple)
        {
            var values = SelectedValues?.Cast<object?>().ToList() ?? new List<object?>();
            foreach (var r in _options) r.IsSelected = values.Any(v => Equals(v, r.Option!.Value));
        }
        else
        {
            var first = true;
            foreach (var r in _options)
            {
                r.IsSelected = first && SelectedValue is not null && Equals(SelectedValue, r.Option!.Value);
                if (r.IsSelected) first = false;
            }
        }
        Render();
    }

    // rows → SelectedValue(s)
    private void Push()
    {
        _syncing = true;
        try
        {
            var picked = _options.Where(r => r.IsSelected).Select(r => r.Option!.Value).ToList();
            if (IsMultiple)
            {
                if (SelectedValues is { IsReadOnly: false, IsFixedSize: false } list)
                {
                    list.Clear();
                    foreach (var v in picked) list.Add(v);
                }
                else SetCurrentValue(SelectedValuesProperty, new ObservableCollection<object>(picked));
            }
            else SetCurrentValue(SelectedValueProperty, picked.FirstOrDefault());
        }
        finally { _syncing = false; }
        Render();
        SelectionChanged?.Invoke(this, EventArgs.Empty);
    }

    // ---------- state ----------

    private int Max => IsMultiple && MaxSelected > 0 ? MaxSelected : int.MaxValue;

    private void Render()
    {
        var on = _options.Where(r => r.IsSelected).ToList();
        var full = on.Count >= Max;
        var q = Fold(Query ?? "");
        foreach (var r in _options)
        {
            r.IsDisabled = r.Option!.IsDisabled || (full && !r.IsSelected);
            var text = r.Text;
            var at = q.Length > 0 ? Fold(text).IndexOf(q, StringComparison.Ordinal) : -1;
            if (at >= 0 && at + q.Length <= text.Length)
            {
                r.Before = text[..at];
                r.Match = text.Substring(at, q.Length);
                r.After = text[(at + q.Length)..];
            }
            else
            {
                r.Before = text;
                r.Match = r.After = "";
            }
            r.IsVisible = q.Length == 0 || at >= 0 || r.Keys.Contains(q);
        }
        foreach (var head in Rows.Where(r => r.IsHeader))
            head.IsVisible = _options.Any(r => r.GroupRow == head && r.IsVisible);
        SetValue(HasResultsKey, _options.Any(r => r.IsVisible));

        SetValue(HasValueKey, on.Count > 0);
        SetValue(DisplayTextKey, IsMultiple ? "" : on.FirstOrDefault()?.Text ?? "");
        var shown = Math.Max(1, MaxChips);
        var chips = IsMultiple ? on.Take(shown).ToList() : new List<SelectRow>();
        if (!chips.SequenceEqual(Chips))
        {
            Chips.Clear();
            foreach (var c in chips) Chips.Add(c);
        }
        SetValue(MoreTextKey, IsMultiple && on.Count > shown ? $"+{on.Count - shown} more" : null);
        SetValue(CountTextKey, Max < int.MaxValue ? $"{on.Count} of {Max} selected" : $"{on.Count} selected");

        if (_active is not null && (!_active.IsVisible || _active.IsDisabled)) SetActive(null);
    }

    private void OnQuery()
    {
        Render();
        SetActive(Visible().FirstOrDefault());
    }

    private IEnumerable<SelectRow> Visible() => _options.Where(r => r.IsVisible && !r.IsDisabled);

    private void SetActive(SelectRow? row)
    {
        if (_active is not null) _active.IsActive = false;
        _active = row;
        if (row is null) return;
        row.IsActive = true;
        if (_list?.ItemContainerGenerator.ContainerFromItem(row) is FrameworkElement el) el.BringIntoView();
    }

    private void Move(int delta)
    {
        var v = Visible().ToList();
        if (v.Count == 0) return;
        var i = _active is null ? -1 : v.IndexOf(_active);
        SetActive(v[i < 0 ? (delta > 0 ? 0 : v.Count - 1) : Math.Clamp(i + delta, 0, v.Count - 1)]);
    }

    private void Choose(SelectRow? row)
    {
        if (row is null || row.IsHeader || row.IsDisabled) return;
        if (IsMultiple)
        {
            Toggle(row, !row.IsSelected);
            return;
        }
        foreach (var r in _options) r.IsSelected = r == row;
        Push();
        IsDropDownOpen = false;
        Focus();
    }

    private void Toggle(SelectRow row, bool on)
    {
        if (!IsEnabled || row.Option!.IsDisabled || row.IsSelected == on) return;
        if (on && _options.Count(r => r.IsSelected) >= Max) return;
        row.IsSelected = on;
        Push();
    }

    private void ClearAll()
    {
        if (!IsEnabled) return;
        var changed = false;
        foreach (var r in _options.Where(r => r.IsSelected && !r.Option!.IsDisabled)) { r.IsSelected = false; changed = true; }
        if (changed) Push();
    }

    // Select all: what the search shows, up to the limit.
    private void SelectAllVisible()
    {
        var n = _options.Count(r => r.IsSelected);
        var changed = false;
        foreach (var r in _options)
        {
            if (n >= Max) break;
            if (r.IsVisible && !r.IsSelected && !r.Option!.IsDisabled) { r.IsSelected = true; n++; changed = true; }
        }
        if (changed) Push();
    }

    // ---------- open / close ----------

    protected override void OnDropDownOpenChanged(bool open)
    {
        if (!open) return;
        if (Query.Length > 0) Query = ""; else Render();
        SetActive(_options.FirstOrDefault(r => r.IsSelected && !r.IsDisabled) ?? Visible().FirstOrDefault());
    }

    protected override void OnDropDownOpened()
    {
        if (IsSearchable && _search is not null)
            Dispatcher.BeginInvoke(() => { _search.Focus(); Keyboard.Focus(_search); }, System.Windows.Threading.DispatcherPriority.Input);
        if (_active is not null) Dispatcher.BeginInvoke(() => SetActive(_active), System.Windows.Threading.DispatcherPriority.Loaded);
    }

    private void OnListClick(object sender, MouseButtonEventArgs e)
    {
        if ((e.OriginalSource as FrameworkElement)?.DataContext is SelectRow row) { Choose(row); e.Handled = true; }
    }

    private void OnListHover(object sender, MouseEventArgs e)
    {
        if ((e.OriginalSource as FrameworkElement)?.DataContext is SelectRow { IsHeader: false, IsDisabled: false } row && row != _active)
        {
            if (_active is not null) _active.IsActive = false;
            _active = row;
            row.IsActive = true; // no scrolling while the mouse moves
        }
    }

    protected override void OnPreviewKeyDown(KeyEventArgs e)
    {
        base.OnPreviewKeyDown(e);
        if (!IsEnabled) return;
        var key = e.Key == Key.System ? e.SystemKey : e.Key;
        if (!IsDropDownOpen)
        {
            if (key is Key.Down or Key.Up or Key.Enter or Key.Space or Key.F4 || (key == Key.Down && Keyboard.Modifiers == ModifierKeys.Alt))
            {
                IsDropDownOpen = true;
                e.Handled = true;
            }
            else if (key is Key.Delete or Key.Back && IsClearable && HasValue)
            {
                ClearAll();
                e.Handled = true;
            }
            return;
        }
        switch (key)
        {
            case Key.Down: Move(1); break;
            case Key.Up: Move(-1); break;
            case Key.PageDown: Move(8); break;
            case Key.PageUp: Move(-8); break;
            case Key.Home when !IsSearchable: SetActive(Visible().FirstOrDefault()); break;
            case Key.End when !IsSearchable: SetActive(Visible().LastOrDefault()); break;
            case Key.Enter: Choose(_active); break;
            case Key.Space when !IsSearchable: Choose(_active); break;
            case Key.Escape: IsDropDownOpen = false; Focus(); break; // handled, so a dialog around it stays open
            case Key.Back when IsMultiple && string.IsNullOrEmpty(Query):
                var last = _options.LastOrDefault(r => r.IsSelected && !r.Option!.IsDisabled);
                if (last is not null) Toggle(last, false);
                break;
            case Key.Tab: IsDropDownOpen = false; return;
            default: return;
        }
        e.Handled = true;
    }

    // ---------- helpers ----------

    /// <summary>Lowercase without accents, so "sao" finds "São Paulo".</summary>
    internal static string Fold(string s)
    {
        var sb = new StringBuilder(s.Length);
        foreach (var c in s.Normalize(NormalizationForm.FormD))
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark) sb.Append(char.ToLowerInvariant(c));
        return sb.ToString().Normalize(NormalizationForm.FormC);
    }

    private static void Bind(RoutedCommand command, Action<MeghSelect, object?> run) =>
        CommandManager.RegisterClassCommandBinding(typeof(MeghSelect),
            new CommandBinding(command, (s, e) => { run((MeghSelect)s, e.Parameter); e.Handled = true; }));

    private static DependencyProperty Reg<T>(string name, T fallback, Action<MeghSelect, DependencyPropertyChangedEventArgs>? changed = null) =>
        DependencyProperty.Register(name, typeof(T), typeof(MeghSelect),
            new PropertyMetadata(fallback, changed is null ? null : (d, e) => changed((MeghSelect)d, e)));

    private static DependencyPropertyKey RegRO<T>(string name, T fallback) =>
        DependencyProperty.RegisterReadOnly(name, typeof(T), typeof(MeghSelect), new PropertyMetadata(fallback));
}
