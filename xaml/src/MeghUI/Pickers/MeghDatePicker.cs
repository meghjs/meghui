using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;

namespace MeghUI;

public enum PickerMode { Date, DateTime, Time, Range }
public enum PickerPresets { None, Past, Future }
public enum RangeUnit { Days, Nights }

/// <summary>A selected minute or hour in the time columns. Drives the Megh.TimeOption style.</summary>
public class TimeOption : Button
{
    public static readonly DependencyProperty IsPickedProperty = DependencyProperty.Register(
        nameof(IsPicked), typeof(bool), typeof(TimeOption), new PropertyMetadata(false));
    public bool IsPicked { get => (bool)GetValue(IsPickedProperty); set => SetValue(IsPickedProperty, value); }
}

/// <summary>
/// Date, date + time, time, or date-range picker (like input[data-picker]).
/// <code>
/// &lt;megh:MeghDatePicker Value="{Binding Due}" IsClearable="True"/&gt;
/// &lt;megh:MeghDatePicker Mode="DateTime" MinuteStep="15" Value="{Binding StartsAt}"/&gt;
/// &lt;megh:MeghDatePicker Mode="Time" Is12Hour="True" Value="{Binding At}"/&gt;               (date part: today)
/// &lt;megh:MeghDatePicker Mode="Range" Presets="Past" Value="{Binding From}" EndValue="{Binding To}"/&gt;
/// &lt;megh:MeghDatePicker IsInline="True"/&gt;                                               (calendar always open)
/// </code>
/// </summary>
public class MeghDatePicker : DropDownControl
{
    public static readonly DependencyProperty ModeProperty = Reg(nameof(Mode), PickerMode.Date);
    public static readonly DependencyProperty ValueProperty = RegTwoWay(nameof(Value));
    public static readonly DependencyProperty EndValueProperty = RegTwoWay(nameof(EndValue));
    public static readonly DependencyProperty PlaceholderProperty = Reg<string?>(nameof(Placeholder), null);
    public static readonly DependencyProperty IsClearableProperty = Reg(nameof(IsClearable), false);
    public static readonly DependencyProperty IsInlineProperty = Reg(nameof(IsInline), false);
    public static readonly DependencyProperty PresetsProperty = Reg(nameof(Presets), PickerPresets.None);
    public static readonly DependencyProperty UnitProperty = Reg(nameof(Unit), RangeUnit.Days);
    public static readonly DependencyProperty MonthCountProperty = Reg<int?>(nameof(MonthCount), null);
    public static readonly DependencyProperty MinuteStepProperty = Reg(nameof(MinuteStep), 5);
    public static readonly DependencyProperty Is12HourProperty = Reg(nameof(Is12Hour), false);
    public static readonly DependencyProperty MinDateProperty = Reg<DateTime?>(nameof(MinDate), null);
    public static readonly DependencyProperty MaxDateProperty = Reg<DateTime?>(nameof(MaxDate), null);
    public static readonly DependencyProperty DisableWeekendsProperty = Reg(nameof(DisableWeekends), false);
    public static readonly DependencyProperty FirstDayOfWeekProperty = Reg(nameof(FirstDayOfWeek), DayOfWeek.Monday);

    private static readonly DependencyPropertyKey DisplayTextKey = RegRO(nameof(DisplayText), "");
    private static readonly DependencyPropertyKey HasValueKey = RegRO(nameof(HasValue), false);
    private static readonly DependencyPropertyKey CountTextKey = RegRO<string?>(nameof(CountText), null);
    private static readonly DependencyPropertyKey GlyphKey = RegRO(nameof(Glyph), "calendar");
    public static readonly DependencyProperty DisplayTextProperty = DisplayTextKey.DependencyProperty;
    public static readonly DependencyProperty HasValueProperty = HasValueKey.DependencyProperty;
    public static readonly DependencyProperty CountTextProperty = CountTextKey.DependencyProperty;
    public static readonly DependencyProperty GlyphProperty = GlyphKey.DependencyProperty;

    public static readonly RoutedCommand ClearCommand = new(nameof(ClearCommand), typeof(MeghDatePicker));

    // what's picked so far: a day (or range start), a range end, a time of day
    private DateTime? _day, _end;
    private TimeSpan? _time;
    private bool _syncing;
    private MeghCalendar? _calendar;
    private Border? _popupHost, _inlineHost;
    private FrameworkElement? _body;

    static MeghDatePicker()
    {
        CommandManager.RegisterClassCommandBinding(typeof(MeghDatePicker),
            new CommandBinding(ClearCommand, (s, e) => { ((MeghDatePicker)s).Clear(); e.Handled = true; }));
    }

    public PickerMode Mode { get => (PickerMode)GetValue(ModeProperty); set => SetValue(ModeProperty, value); }
    /// <summary>The date, date + time, time (on today's date), or a range's start. Binds two-way.</summary>
    public DateTime? Value { get => (DateTime?)GetValue(ValueProperty); set => SetValue(ValueProperty, value); }
    /// <summary>Range: the last day. Binds two-way.</summary>
    public DateTime? EndValue { get => (DateTime?)GetValue(EndValueProperty); set => SetValue(EndValueProperty, value); }
    /// <summary>Text while empty. Default by mode: "Pick a date", "Start – end"…</summary>
    public string? Placeholder { get => (string?)GetValue(PlaceholderProperty); set => SetValue(PlaceholderProperty, value); }
    public bool IsClearable { get => (bool)GetValue(IsClearableProperty); set => SetValue(IsClearableProperty, value); }
    /// <summary>No field: the calendar is always open on the page.</summary>
    public bool IsInline { get => (bool)GetValue(IsInlineProperty); set => SetValue(IsInlineProperty, value); }
    /// <summary>Range shortcuts. Past: Today, Last 7 days, This month… Future: Tonight, This weekend, Next week.</summary>
    public PickerPresets Presets { get => (PickerPresets)GetValue(PresetsProperty); set => SetValue(PresetsProperty, value); }
    /// <summary>Range count: "7 days" (inclusive) or "6 nights".</summary>
    public RangeUnit Unit { get => (RangeUnit)GetValue(UnitProperty); set => SetValue(UnitProperty, value); }
    /// <summary>Months side by side. Default 2 for a range, else 1.</summary>
    public int? MonthCount { get => (int?)GetValue(MonthCountProperty); set => SetValue(MonthCountProperty, value); }
    public int MinuteStep { get => (int)GetValue(MinuteStepProperty); set => SetValue(MinuteStepProperty, value); }
    public bool Is12Hour { get => (bool)GetValue(Is12HourProperty); set => SetValue(Is12HourProperty, value); }
    public DateTime? MinDate { get => (DateTime?)GetValue(MinDateProperty); set => SetValue(MinDateProperty, value); }
    public DateTime? MaxDate { get => (DateTime?)GetValue(MaxDateProperty); set => SetValue(MaxDateProperty, value); }
    public bool DisableWeekends { get => (bool)GetValue(DisableWeekendsProperty); set => SetValue(DisableWeekendsProperty, value); }
    public DayOfWeek FirstDayOfWeek { get => (DayOfWeek)GetValue(FirstDayOfWeekProperty); set => SetValue(FirstDayOfWeekProperty, value); }
    /// <summary>Return false to block a day.</summary>
    public Func<DateTime, bool>? DateFilter { get; set; }

    public string DisplayText => (string)GetValue(DisplayTextProperty);
    public bool HasValue => (bool)GetValue(HasValueProperty);
    /// <summary>Range: "7 days", shown as a chip in the field.</summary>
    public string? CountText => (string?)GetValue(CountTextProperty);
    /// <summary>The field's icon: calendar or clock.</summary>
    public string Glyph => (string)GetValue(GlyphProperty);

    /// <summary>Raised when the user picks or clears.</summary>
    public event EventHandler? ValueChanged;

    private CultureInfo Culture => CultureInfo.CurrentCulture;
    private bool IsRange => Mode == PickerMode.Range;

    // ---------- template ----------

    public override void OnApplyTemplate()
    {
        base.OnApplyTemplate();
        _popupHost = GetTemplateChild("PART_PopupHost") as Border;
        _inlineHost = GetTemplateChild("PART_InlineHost") as Border;
        Pull();
        Build();
    }

    protected override void OnPropertyChanged(DependencyPropertyChangedEventArgs e)
    {
        base.OnPropertyChanged(e);
        if (e.Property.OwnerType != typeof(MeghDatePicker) || e.Property.ReadOnly) return;
        if (e.Property == ValueProperty || e.Property == EndValueProperty)
        {
            if (_syncing) return;
            Pull();
            Build();
        }
        else if (e.Property == ModeProperty || e.Property == IsInlineProperty || e.Property == PresetsProperty || e.Property == MinuteStepProperty
                 || e.Property == Is12HourProperty || e.Property == MonthCountProperty || e.Property == MinDateProperty || e.Property == MaxDateProperty
                 || e.Property == DisableWeekendsProperty || e.Property == FirstDayOfWeekProperty || e.Property == PlaceholderProperty)
        {
            Show();
            Build();
        }
    }

    // ---------- values ----------

    // Value / EndValue → picked state
    private void Pull()
    {
        _day = Mode == PickerMode.Time ? null : Value?.Date;
        _end = IsRange ? EndValue?.Date : null;
        _time = Mode is PickerMode.DateTime or PickerMode.Time && Value is { } v ? v.TimeOfDay : null;
        Show();
    }

    // picked state → Value / EndValue
    private void Push()
    {
        _syncing = true;
        try
        {
            switch (Mode)
            {
                case PickerMode.Date: SetCurrentValue(ValueProperty, _day); break;
                case PickerMode.DateTime: SetCurrentValue(ValueProperty, _day is { } d ? d + (_time ?? TimeSpan.Zero) : null); break;
                case PickerMode.Time: SetCurrentValue(ValueProperty, _time is { } t ? DateTime.Today + t : null); break;
                case PickerMode.Range:
                    SetCurrentValue(EndValueProperty, _end);   // end first, so a listener on Value sees a whole pair
                    SetCurrentValue(ValueProperty, _day);
                    break;
            }
        }
        finally { _syncing = false; }
        Show();
        ValueChanged?.Invoke(this, EventArgs.Empty);
    }

    private string TimeText(TimeSpan t) => (DateTime.Today + t).ToString(Is12Hour ? "h:mm tt" : "HH:mm", Culture);
    private string Short(DateTime d) => d.ToString("d MMM yyyy", Culture);

    private string? Count() =>
        _day is { } a && _end is { } b ? Plural((b - a).Days + (Unit == RangeUnit.Nights ? 0 : 1), Unit == RangeUnit.Nights ? "night" : "day") : null;

    private static string Plural(int n, string word) => $"{n} {word}{(n == 1 ? "" : "s")}";

    // the field's text, count chip and icon
    private void Show()
    {
        var text = Mode switch
        {
            PickerMode.Date when _day is { } d => Short(d),
            PickerMode.DateTime when _day is { } d => Short(d) + (_time is { } t ? " · " + TimeText(t) : ""),
            PickerMode.Time when _time is { } t => TimeText(t),
            PickerMode.Range when _day is { } a => _end is { } b
                ? $"{a.ToString(a.Year == b.Year ? "d MMM" : "d MMM yyyy", Culture)} – {Short(b)}"
                : $"{Short(a)} – …",
            _ => "",
        };
        SetValue(HasValueKey, text.Length > 0);
        SetValue(DisplayTextKey, text.Length > 0 ? text : Placeholder ?? Mode switch
        {
            PickerMode.DateTime => "Pick date & time",
            PickerMode.Time => "Pick a time",
            PickerMode.Range => "Start – end",
            _ => "Pick a date",
        });
        SetValue(CountTextKey, IsRange ? Count() : null);
        SetValue(GlyphKey, Mode == PickerMode.Time ? "clock" : "calendar");
    }

    private void Clear()
    {
        if (!IsEnabled) return;
        _day = _end = null;
        _time = null;
        Push();
        Build();
    }

    // ---------- the panel: presets | calendar | time, footer ----------

    private void Build()
    {
        if (_popupHost is null || _inlineHost is null) return;
        _popupHost.Child = null;
        _inlineHost.Child = null;
        _body = Body();
        (IsInline ? _inlineHost : _popupHost).Child = _body;
    }

    private FrameworkElement Body()
    {
        var root = new DockPanel();
        root.Children.Add(Footer());
        DockPanel.SetDock(root.Children[^1], Dock.Bottom);

        var row = new StackPanel { Orientation = Orientation.Horizontal };
        if (IsRange && Presets != PickerPresets.None) row.Children.Add(PresetList());
        _calendar = null;
        if (Mode != PickerMode.Time)
        {
            _calendar = new MeghCalendar
            {
                SelectionMode = IsRange ? CalendarSelection.Range : CalendarSelection.Single,
                MonthCount = MonthCount ?? (IsRange ? 2 : 1),
                FirstDayOfWeek = FirstDayOfWeek, MinDate = MinDate, MaxDate = MaxDate, DisableWeekends = DisableWeekends, DateFilter = DateFilter,
                DisplayDate = new DateTime((_day ?? DateTime.Today).Year, (_day ?? DateTime.Today).Month, 1),
            };
            if (IsRange) { _calendar.RangeStart = _day; _calendar.RangeEnd = _end; }
            else _calendar.SelectedDate = _day;
            _calendar.DatePicked += OnDatePicked;
            // a range's start alone is a change too: the field shows "9 Dec 2026 – …"
            _calendar.RangeStartPicked += (_, _) =>
            {
                _day = _calendar.RangeStart; _end = null;
                Push();
                RefreshFooter();
            };
            row.Children.Add(_calendar);
        }
        if (Mode is PickerMode.DateTime or PickerMode.Time) row.Children.Add(TimePanel(withRule: Mode == PickerMode.DateTime));
        root.Children.Add(row);
        return root;
    }

    private void OnDatePicked(object? sender, DateTime d)
    {
        if (IsRange)
        {
            _day = _calendar!.RangeStart;
            _end = _calendar.RangeEnd;
            Push();
            if (!IsInline) IsDropDownOpen = false; else Build();
            return;
        }
        _day = d;
        Push();
        if (Mode == PickerMode.Date && !IsInline) IsDropDownOpen = false;
        else Build();   // datetime: now the footer says "Now pick a time"
    }

    private UIElement PresetList()
    {
        var t = DateTime.Today;
        var sat = t.AddDays(((int)DayOfWeek.Saturday - (int)t.DayOfWeek + 7) % 7);
        var first = new DateTime(t.Year, t.Month, 1);
        (string, DateTime, DateTime)[] defs = Presets == PickerPresets.Future
            ? [("Tonight", t, t.AddDays(1)), ("This weekend", sat, sat.AddDays(2)), ("Next week", t.AddDays(7), t.AddDays(14)), ("Two weeks", t, t.AddDays(14))]
            : [("Today", t, t), ("Yesterday", t.AddDays(-1), t.AddDays(-1)), ("Last 7 days", t.AddDays(-6), t), ("Last 30 days", t.AddDays(-29), t),
               ("This month", first, first.AddMonths(1).AddDays(-1)), ("Last month", first.AddMonths(-1), first.AddDays(-1))];
        var list = new StackPanel { MinWidth = 128 };
        foreach (var (name, a, b) in defs)
        {
            var btn = new TimeOption { Content = name, IsPicked = _day == a && _end == b };
            btn.SetResourceReference(StyleProperty, "Megh.PickerPreset");
            btn.Click += (_, _) =>
            {
                _day = a; _end = b;
                Push();
                if (!IsInline) IsDropDownOpen = false; else Build();
            };
            list.Children.Add(btn);
        }
        var wrap = new Border { Child = list, Margin = new Thickness(0, 0, 14, 0), Padding = new Thickness(0, 0, 12, 0), BorderThickness = new Thickness(0, 0, 1, 0) };
        wrap.SetResourceReference(Border.BorderBrushProperty, "Megh.Border");
        return wrap;
    }

    private UIElement TimePanel(bool withRule)
    {
        var panel = new DockPanel { MinWidth = 150 };
        var display = new TextBlock { Text = _time is { } t ? TimeText(t) : "– – : – –", HorizontalAlignment = HorizontalAlignment.Center, Margin = new Thickness(0, 0, 0, 8) };
        display.SetResourceReference(StyleProperty, "Megh.TimeDisplay");
        DockPanel.SetDock(display, Dock.Top);
        panel.Children.Add(display);

        var cols = new StackPanel { Orientation = Orientation.Horizontal, HorizontalAlignment = HorizontalAlignment.Center };
        var h = _time?.Hours;
        var m = _time?.Minutes;
        void Set(int hour, int minute)
        {
            _time = new TimeSpan(hour, minute, 0);
            if (Mode == PickerMode.Time || _day is not null) Push(); else Show();
            Build();
            if (!IsInline) Dispatcher.BeginInvoke(() => _body?.MoveFocus(new TraversalRequest(FocusNavigationDirection.First)));
        }
        var step = Math.Clamp(MinuteStep, 1, 60);
        var minutes = Enumerable.Range(0, (59 / step) + 1).Select(i => i * step).ToList();
        if (Is12Hour)
        {
            var pm = (h ?? 0) >= 12;
            cols.Children.Add(Column(new[] { 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11 }, v => v.ToString(), v => h is { } x && (x % 12 == 0 ? 12 : x % 12) == v,
                v => Set(v % 12 + (pm ? 12 : 0), m ?? 0)));
            cols.Children.Add(Column(minutes, v => v.ToString("00"), v => m == v, v => Set(h ?? 9, v)));
            cols.Children.Add(Column(new[] { 0, 12 }, v => v == 0 ? "AM" : "PM", v => h is { } x && (x >= 12) == (v == 12),
                v => Set((h ?? 9) % 12 + v, m ?? 0)));
        }
        else
        {
            cols.Children.Add(Column(Enumerable.Range(0, 24).ToList(), v => v.ToString("00"), v => h == v, v => Set(v, m ?? 0)));
            cols.Children.Add(Column(minutes, v => v.ToString("00"), v => m == v, v => Set(h ?? 9, v)));
        }
        panel.Children.Add(cols);

        if (!withRule) return panel;
        var wrap = new Border { Child = panel, Margin = new Thickness(14, 0, 0, 0), Padding = new Thickness(14, 0, 0, 0), BorderThickness = new Thickness(1, 0, 0, 0) };
        wrap.SetResourceReference(Border.BorderBrushProperty, "Megh.Border");
        return wrap;
    }

    private FrameworkElement Column(IList<int> values, Func<int, string> text, Func<int, bool> isOn, Action<int> pick)
    {
        var stack = new StackPanel();
        TimeOption? on = null;
        foreach (var v in values)
        {
            var b = new TimeOption { Content = text(v), IsPicked = isOn(v) };
            b.SetResourceReference(StyleProperty, "Megh.TimeOption");
            b.Click += (_, _) => pick(v);
            stack.Children.Add(b);
            if (b.IsPicked) on = b;
        }
        var scroll = new ScrollViewer
        {
            Content = stack, Height = 236, Margin = new Thickness(2, 0, 2, 0), Focusable = false,
            VerticalScrollBarVisibility = ScrollBarVisibility.Hidden, CanContentScroll = false,
            OpacityMask = new LinearGradientBrush(new GradientStopCollection
            {
                new(Colors.Transparent, 0), new(Colors.Black, 0.07), new(Colors.Black, 0.93), new(Colors.Transparent, 1),
            }, 90),
        };
        // the picked value starts near the top of its column
        if (on is not null) scroll.Loaded += (_, _) => scroll.ScrollToVerticalOffset(Math.Max(0, on.TranslatePoint(new Point(), stack).Y - 80));
        return scroll;
    }

    private TextBlock? _info;

    private UIElement Footer()
    {
        var foot = new DockPanel { Margin = new Thickness(0, 10, 0, 0) };
        var rule = new Border { BorderThickness = new Thickness(0, 1, 0, 0), Padding = new Thickness(0, 9, 0, 0), Child = foot };
        rule.SetResourceReference(Border.BorderBrushProperty, "Megh.Border");

        var buttons = new StackPanel { Orientation = Orientation.Horizontal };
        DockPanel.SetDock(buttons, Dock.Right);
        void Btn(string text, string style, Action run)
        {
            var b = new Button { Content = text, Margin = new Thickness(6, 0, 0, 0) };
            b.SetResourceReference(StyleProperty, style);
            Ui.SetSize(b, ControlSize.Small);
            b.Click += (_, _) => run();
            buttons.Children.Add(b);
        }
        if (Mode == PickerMode.Time)
            Btn("Now", "Megh.Button.Ghost", () =>
            {
                var n = DateTime.Now;
                var step = Math.Clamp(MinuteStep, 1, 60);
                var mm = (int)Math.Round(n.Minute / (double)step) * step;
                _time = mm >= 60 ? new TimeSpan((n.Hour + 1) % 24, 0, 0) : new TimeSpan(n.Hour, mm, 0);
                Push(); Build();
            });
        else if (!IsRange && _calendar?.IsBlocked(DateTime.Today) != true && !(MinDate > DateTime.Today || MaxDate < DateTime.Today))
            Btn("Today", "Megh.Button.Ghost", () =>
            {
                _day = DateTime.Today;
                Push();
                if (Mode == PickerMode.Date && !IsInline) IsDropDownOpen = false; else Build();
            });
        Btn("Clear", "Megh.Button.Ghost", Clear);
        if (!IsInline && Mode is PickerMode.DateTime or PickerMode.Time) Btn("Done", "Megh.Button.Primary", () => IsDropDownOpen = false);
        foot.Children.Add(buttons);

        _info = new TextBlock { VerticalAlignment = VerticalAlignment.Center, FontSize = 12.5, Margin = new Thickness(0, 0, 10, 0) };
        _info.SetResourceReference(TextBlock.ForegroundProperty, "Megh.Muted");
        foot.Children.Add(_info);
        RefreshFooter();
        return rule;
    }

    private void RefreshFooter()
    {
        if (_info is null) return;
        _info.Inlines.Clear();
        if (IsRange)
        {
            if (Count() is { } c)
            {
                var run = new System.Windows.Documents.Run(c) { FontWeight = FontWeights.Bold };
                run.SetResourceReference(System.Windows.Documents.TextElement.FontFamilyProperty, "Megh.Mono");
                run.SetResourceReference(System.Windows.Documents.TextElement.ForegroundProperty, "Megh.Accent");
                _info.Inlines.Add(run);
            }
            else _info.Text = _day is null ? "Pick the start date" : "Now pick the end date";
        }
        else if (Mode == PickerMode.DateTime) _info.Text = _day is null ? "Pick a day, then a time" : _time is null ? "Now pick a time" : "";
    }

    // ---------- open / close, keys ----------

    protected override void OnDropDownOpened()
    {
        // after the popup has laid out its buttons, or Focus() has nothing to land on
        Dispatcher.BeginInvoke(() =>
        {
            if (!IsDropDownOpen) return;
            if (_calendar is not null) _calendar.FocusDay();
            else _body?.MoveFocus(new TraversalRequest(FocusNavigationDirection.First));
        }, System.Windows.Threading.DispatcherPriority.ContextIdle);
    }

    protected override bool OpensOnClick => !IsInline;

    protected override void OnDropDownOpenChanged(bool open)
    {
        if (open) Build();   // fresh view on the picked month
    }

    protected override void OnPreviewKeyDown(KeyEventArgs e)
    {
        base.OnPreviewKeyDown(e);
        if (e.Handled || !IsEnabled || IsInline) return;
        if (!IsDropDownOpen)
        {
            if (e.OriginalSource == this && e.Key is Key.Down or Key.Enter or Key.Space or Key.F4)
            {
                IsDropDownOpen = true;
                e.Handled = true;
            }
            else if (e.OriginalSource == this && e.Key is Key.Delete or Key.Back && IsClearable && HasValue)
            {
                Clear();
                e.Handled = true;
            }
        }
        else if (e.Key == Key.Escape)
        {
            IsDropDownOpen = false;   // handled, so a dialog around it stays open
            e.Handled = true;
        }
    }

    private static DependencyProperty Reg<T>(string name, T fallback) =>
        DependencyProperty.Register(name, typeof(T), typeof(MeghDatePicker), new PropertyMetadata(fallback));

    private static DependencyProperty RegTwoWay(string name) =>
        DependencyProperty.Register(name, typeof(DateTime?), typeof(MeghDatePicker),
            new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault));

    private static DependencyPropertyKey RegRO<T>(string name, T fallback) =>
        DependencyProperty.RegisterReadOnly(name, typeof(T), typeof(MeghDatePicker), new PropertyMetadata(fallback));
}
