using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Input;

namespace MeghUI;

public enum CalendarSelection { Single, Range }

/// <summary>One button in a calendar grid: a day, a month or a year. Its state drives the Megh.CalendarDay style.</summary>
public class CalendarCell : Button
{
    public static readonly DependencyProperty DateProperty = Reg<DateTime>(nameof(Date), default);
    public static readonly DependencyProperty IsTodayProperty = Reg(nameof(IsToday), false);
    public static readonly DependencyProperty IsPickedProperty = Reg(nameof(IsPicked), false);
    public static readonly DependencyProperty IsInRangeProperty = Reg(nameof(IsInRange), false);
    public static readonly DependencyProperty IsPreviewProperty = Reg(nameof(IsPreview), false);
    public static readonly DependencyProperty IsRangeStartProperty = Reg(nameof(IsRangeStart), false);
    public static readonly DependencyProperty IsRangeEndProperty = Reg(nameof(IsRangeEnd), false);
    public static readonly DependencyProperty IsOutsideProperty = Reg(nameof(IsOutside), false);

    public DateTime Date { get => (DateTime)GetValue(DateProperty); set => SetValue(DateProperty, value); }
    /// <summary>Today (days) or the current month / year.</summary>
    public bool IsToday { get => (bool)GetValue(IsTodayProperty); set => SetValue(IsTodayProperty, value); }
    /// <summary>Selected: the picked day, or a range's start or end.</summary>
    public bool IsPicked { get => (bool)GetValue(IsPickedProperty); set => SetValue(IsPickedProperty, value); }
    public bool IsInRange { get => (bool)GetValue(IsInRangeProperty); set => SetValue(IsInRangeProperty, value); }
    /// <summary>Between the start and the day under the mouse, before the end is picked.</summary>
    public bool IsPreview { get => (bool)GetValue(IsPreviewProperty); set => SetValue(IsPreviewProperty, value); }
    public bool IsRangeStart { get => (bool)GetValue(IsRangeStartProperty); set => SetValue(IsRangeStartProperty, value); }
    public bool IsRangeEnd { get => (bool)GetValue(IsRangeEndProperty); set => SetValue(IsRangeEndProperty, value); }
    /// <summary>A day of the month before or after.</summary>
    public bool IsOutside { get => (bool)GetValue(IsOutsideProperty); set => SetValue(IsOutsideProperty, value); }

    private static DependencyProperty Reg<T>(string name, T fallback) =>
        DependencyProperty.Register(name, typeof(T), typeof(CalendarCell), new PropertyMetadata(fallback));
}

/// <summary>
/// Month grid for picking a day or a range (the calendar inside MeghDatePicker; usable on its own).
/// Click the title for a month grid, again for a year grid. Keys: arrows move a day / week,
/// PageUp / PageDown a month (Shift: a year), Home / End the week, Enter picks.
/// </summary>
public class MeghCalendar : ContentControl
{
    public static readonly DependencyProperty SelectionModeProperty = Reg(nameof(SelectionMode), CalendarSelection.Single);
    public static readonly DependencyProperty SelectedDateProperty = RegTwoWay(nameof(SelectedDate));
    public static readonly DependencyProperty RangeStartProperty = RegTwoWay(nameof(RangeStart));
    public static readonly DependencyProperty RangeEndProperty = RegTwoWay(nameof(RangeEnd));
    public static readonly DependencyProperty DisplayDateProperty = Reg(nameof(DisplayDate), DateTime.Today);
    public static readonly DependencyProperty MonthCountProperty = Reg(nameof(MonthCount), 1);
    public static readonly DependencyProperty FirstDayOfWeekProperty = Reg(nameof(FirstDayOfWeek), DayOfWeek.Monday);
    public static readonly DependencyProperty MinDateProperty = Reg<DateTime?>(nameof(MinDate), null);
    public static readonly DependencyProperty MaxDateProperty = Reg<DateTime?>(nameof(MaxDate), null);
    public static readonly DependencyProperty DisableWeekendsProperty = Reg(nameof(DisableWeekends), false);

    private enum View { Days, Months, Years }
    private View _view = View.Days;
    private DateTime _focus = DateTime.Today;
    private DateTime? _hover;
    private readonly List<CalendarCell> _days = new();
    private bool _rendering;

    static MeghCalendar()
    {
        FocusableProperty.OverrideMetadata(typeof(MeghCalendar), new FrameworkPropertyMetadata(false));
    }

    public MeghCalendar()
    {
        Loaded += (_, _) => Render();
    }

    public CalendarSelection SelectionMode { get => (CalendarSelection)GetValue(SelectionModeProperty); set => SetValue(SelectionModeProperty, value); }
    /// <summary>Single mode: the picked day (date only). Binds two-way.</summary>
    public DateTime? SelectedDate { get => (DateTime?)GetValue(SelectedDateProperty); set => SetValue(SelectedDateProperty, value); }
    /// <summary>Range mode: first day. Binds two-way.</summary>
    public DateTime? RangeStart { get => (DateTime?)GetValue(RangeStartProperty); set => SetValue(RangeStartProperty, value); }
    /// <summary>Range mode: last day (null while only the start is picked). Binds two-way.</summary>
    public DateTime? RangeEnd { get => (DateTime?)GetValue(RangeEndProperty); set => SetValue(RangeEndProperty, value); }
    /// <summary>The (first) month on show.</summary>
    public DateTime DisplayDate { get => (DateTime)GetValue(DisplayDateProperty); set => SetValue(DisplayDateProperty, value); }
    /// <summary>Months side by side: 1 or 2.</summary>
    public int MonthCount { get => (int)GetValue(MonthCountProperty); set => SetValue(MonthCountProperty, value); }
    public DayOfWeek FirstDayOfWeek { get => (DayOfWeek)GetValue(FirstDayOfWeekProperty); set => SetValue(FirstDayOfWeekProperty, value); }
    public DateTime? MinDate { get => (DateTime?)GetValue(MinDateProperty); set => SetValue(MinDateProperty, value); }
    public DateTime? MaxDate { get => (DateTime?)GetValue(MaxDateProperty); set => SetValue(MaxDateProperty, value); }
    public bool DisableWeekends { get => (bool)GetValue(DisableWeekendsProperty); set => SetValue(DisableWeekendsProperty, value); }
    /// <summary>Return false to block a day (holidays, booked dates).</summary>
    public Func<DateTime, bool>? DateFilter { get; set; }

    /// <summary>A day was picked: single mode, or a range's end.</summary>
    public event EventHandler<DateTime>? DatePicked;

    /// <summary>Range mode: a new start was picked (the end is still to come).</summary>
    public event EventHandler<DateTime>? RangeStartPicked;

    public bool IsBlocked(DateTime d) =>
        (MinDate is { } min && d < min.Date) || (MaxDate is { } max && d > max.Date)
        || (DisableWeekends && d.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday)
        || (DateFilter is { } f && !f(d));

    /// <summary>Puts keyboard focus on the focused day (call after showing the calendar).</summary>
    public void FocusDay()
    {
        _view = View.Days;
        _focus = SelectionMode == CalendarSelection.Range ? (RangeEnd ?? RangeStart ?? DateTime.Today) : (SelectedDate ?? DateTime.Today);
        if (!InView(_focus)) DisplayDate = First(_focus);
        else Render();
        UpdateLayout();
        if (_days.FirstOrDefault(c => c.Date == _focus.Date && !c.IsOutside) is { } cell) Keyboard.Focus(cell);
    }

    protected override void OnPropertyChanged(DependencyPropertyChangedEventArgs e)
    {
        base.OnPropertyChanged(e);
        if (e.Property == ContentProperty || _rendering) return;
        if (e.Property == SelectedDateProperty || e.Property == RangeStartProperty || e.Property == RangeEndProperty)
        {
            if (_days.Count > 0 && _view == View.Days) Paint(); else Render();
        }
        else if (e.Property.OwnerType == typeof(MeghCalendar)) Render();
    }

    private static DateTime First(DateTime d) => new(d.Year, d.Month, 1);
    private bool InView(DateTime d) => d >= First(DisplayDate) && d < First(DisplayDate).AddMonths(Math.Max(1, MonthCount));
    private CultureInfo Culture => CultureInfo.CurrentCulture;

    // ---------- building ----------

    private void Render()
    {
        if (!IsLoaded && Content is not null) return;
        _rendering = true;
        _days.Clear();
        var root = new DockPanel();
        root.Children.Add(Header());
        DockPanel.SetDock(root.Children[^1], Dock.Top);
        root.Children.Add(_view switch { View.Months => Months(), View.Years => Years(), _ => DayGrids() });
        Content = root;
        _rendering = false;
        if (_view == View.Days) Paint();
    }

    private UIElement Header()
    {
        var head = new DockPanel { Margin = new Thickness(0, 0, 0, 7) };
        var prev = Nav("chevron-left", -1);
        var next = Nav("chevron-right", 1);
        DockPanel.SetDock(prev, Dock.Left);
        DockPanel.SetDock(next, Dock.Right);
        head.Children.Add(prev);
        head.Children.Add(next);
        var titles = new UniformGrid { Rows = 1, Margin = new Thickness(6, 0, 6, 0) };
        var count = _view == View.Days ? Math.Max(1, MonthCount) : 1;
        for (var m = 0; m < count; m++)
        {
            var month = First(DisplayDate).AddMonths(m);
            var text = _view switch
            {
                View.Months => month.Year.ToString(),
                View.Years => $"{YearStart} – {YearStart + 11}",
                _ => month.ToString("MMMM yyyy", Culture),
            };
            var title = new Button { Content = text, Focusable = true };
            title.SetResourceReference(StyleProperty, "Megh.CalendarTitle");
            title.Click += (_, _) => { _view = _view == View.Days ? View.Months : _view == View.Months ? View.Years : View.Days; Render(); };
            titles.Children.Add(title);
        }
        head.Children.Add(titles);
        return head;
    }

    private Button Nav(string icon, int dir)
    {
        var b = new Button { Focusable = true };
        Ui.SetIcon(b, icon);
        b.SetResourceReference(StyleProperty, "Megh.CalendarNav");
        b.Click += (_, _) => Shift(dir);
        return b;
    }

    private void Shift(int dir)
    {
        _rendering = true;
        DisplayDate = _view switch
        {
            View.Months => First(DisplayDate).AddYears(dir),
            View.Years => First(DisplayDate).AddYears(12 * dir),
            _ => First(DisplayDate).AddMonths(dir),
        };
        if (_view == View.Days) _focus = _focus.AddMonths(dir);
        _rendering = false;
        Render();
    }

    private UIElement DayGrids()
    {
        var grids = new StackPanel { Orientation = Orientation.Horizontal };
        var count = Math.Max(1, MonthCount);
        for (var m = 0; m < count; m++)
        {
            var grid = MonthGrid(First(DisplayDate).AddMonths(m), hideOutside: count > 1);
            if (m > 0) grid.Margin = new Thickness(20, 0, 0, 0);
            grids.Children.Add(grid);
        }
        return grids;
    }

    private FrameworkElement MonthGrid(DateTime month, bool hideOutside)
    {
        var g = new UniformGrid { Columns = 7 };
        KeyboardNavigation.SetDirectionalNavigation(g, KeyboardNavigationMode.None);
        for (var i = 0; i < 7; i++)
        {
            var dow = (DayOfWeek)(((int)FirstDayOfWeek + i) % 7);
            var wd = new TextBlock { Text = Culture.DateTimeFormat.GetShortestDayName(dow).ToUpper(Culture) };
            wd.SetResourceReference(StyleProperty, "Megh.CalendarWeekday");
            g.Children.Add(wd);
        }
        var start = month.AddDays(-(((int)month.DayOfWeek - (int)FirstDayOfWeek + 7) % 7));
        for (var i = 0; i < 42; i++)   // always six weeks, so the popup keeps its height
        {
            var d = start.AddDays(i);
            var outside = d.Month != month.Month;
            var cell = new CalendarCell
            {
                Date = d, Content = d.Day.ToString(Culture), IsOutside = outside, IsToday = d == DateTime.Today,
                IsEnabled = !IsBlocked(d), Focusable = true,
            };
            cell.SetResourceReference(StyleProperty, "Megh.CalendarDay");
            if (outside && hideOutside) cell.Visibility = Visibility.Hidden;
            cell.Click += (_, _) => Pick(cell.Date);
            cell.MouseEnter += (_, _) => { if (SelectionMode == CalendarSelection.Range && RangeStart is not null && RangeEnd is null) { _hover = cell.Date; Paint(); } };
            cell.GotKeyboardFocus += (_, _) => _focus = cell.Date;
            g.Children.Add(cell);
            if (!(outside && hideOutside)) _days.Add(cell);
        }
        g.MouseLeave += (_, _) => { if (_hover is not null) { _hover = null; Paint(); } };
        return g;
    }

    private int YearStart => DisplayDate.Year - ((DisplayDate.Year % 12) + 12) % 12;

    private UIElement Months()
    {
        var g = new UniformGrid { Columns = 3, Width = 252 };
        var picked = SelectionMode == CalendarSelection.Range ? RangeStart : SelectedDate;
        for (var m = 1; m <= 12; m++)
        {
            var month = new DateTime(DisplayDate.Year, m, 1);
            var cell = new CalendarCell
            {
                Date = month, Content = Culture.DateTimeFormat.GetAbbreviatedMonthName(m),
                IsToday = month.Year == DateTime.Today.Year && m == DateTime.Today.Month,
                IsPicked = picked is { } p && p.Year == month.Year && p.Month == m,
            };
            cell.SetResourceReference(StyleProperty, "Megh.CalendarPick");
            cell.Click += (_, _) => { _view = View.Days; _rendering = true; DisplayDate = cell.Date; _rendering = false; _focus = cell.Date; Render(); };
            g.Children.Add(cell);
        }
        return g;
    }

    private UIElement Years()
    {
        var g = new UniformGrid { Columns = 3, Width = 252 };
        var picked = SelectionMode == CalendarSelection.Range ? RangeStart : SelectedDate;
        for (var i = 0; i < 12; i++)
        {
            var year = YearStart + i;
            var cell = new CalendarCell
            {
                Date = new DateTime(year, DisplayDate.Month, 1), Content = year.ToString(Culture),
                IsToday = year == DateTime.Today.Year, IsPicked = picked?.Year == year,
            };
            cell.SetResourceReference(StyleProperty, "Megh.CalendarPick");
            cell.Click += (_, _) => { _view = View.Months; _rendering = true; DisplayDate = cell.Date; _rendering = false; Render(); };
            g.Children.Add(cell);
        }
        return g;
    }

    // ---------- state ----------

    // marks picked days, the range and the hover preview without rebuilding the grid
    private void Paint()
    {
        var single = SelectionMode == CalendarSelection.Single;
        var start = single ? SelectedDate?.Date : RangeStart?.Date;
        var end = single ? null : RangeEnd?.Date;
        var preview = !single && start is not null && end is null && _hover is { } h && h > start ? h : (DateTime?)null;
        var last = end ?? preview;
        foreach (var c in _days)
        {
            var d = c.Date;
            c.IsPicked = d == start || d == end;
            c.IsRangeStart = !single && d == start && last is not null;
            c.IsRangeEnd = !single && last is not null && d == last;
            c.IsInRange = end is not null && d > start && d < end;
            c.IsPreview = preview is not null && d > start && d <= preview;
        }
    }

    private void Pick(DateTime d)
    {
        if (IsBlocked(d)) return;
        _focus = d;
        if (SelectionMode == CalendarSelection.Single)
        {
            SelectedDate = d;
            DatePicked?.Invoke(this, d);
            return;
        }
        _hover = null;
        if (RangeStart is null || RangeEnd is not null || d < RangeStart.Value.Date)
        {
            RangeEnd = null;
            RangeStart = d;
            RangeStartPicked?.Invoke(this, d);
            return;
        }
        RangeEnd = d;
        DatePicked?.Invoke(this, d);
    }

    protected override void OnPreviewKeyDown(KeyEventArgs e)
    {
        base.OnPreviewKeyDown(e);
        if (_view != View.Days || e.OriginalSource is not CalendarCell) return;
        var shift = Keyboard.Modifiers.HasFlag(ModifierKeys.Shift);
        var col = ((int)_focus.DayOfWeek - (int)FirstDayOfWeek + 7) % 7;
        DateTime? to = e.Key switch
        {
            Key.Left => _focus.AddDays(-1),
            Key.Right => _focus.AddDays(1),
            Key.Up => _focus.AddDays(-7),
            Key.Down => _focus.AddDays(7),
            Key.PageUp => shift ? _focus.AddYears(-1) : _focus.AddMonths(-1),
            Key.PageDown => shift ? _focus.AddYears(1) : _focus.AddMonths(1),
            Key.Home => _focus.AddDays(-col),
            Key.End => _focus.AddDays(6 - col),
            _ => null,
        };
        if (to is null) return;
        e.Handled = true;
        _focus = to.Value;
        if (!InView(_focus))
        {
            _rendering = true;
            DisplayDate = _focus < First(DisplayDate) ? First(_focus) : First(_focus).AddMonths(1 - Math.Max(1, MonthCount));
            _rendering = false;
            Render();
        }
        _days.FirstOrDefault(c => c.Date == _focus)?.Focus();
    }

    private static DependencyProperty Reg<T>(string name, T fallback) =>
        DependencyProperty.Register(name, typeof(T), typeof(MeghCalendar), new PropertyMetadata(fallback));

    private static DependencyProperty RegTwoWay(string name) =>
        DependencyProperty.Register(name, typeof(DateTime?), typeof(MeghCalendar),
            new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault));
}
