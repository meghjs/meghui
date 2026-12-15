using System.Collections.ObjectModel;
using System.ComponentModel;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Input;
using System.Windows.Markup;

namespace MeghUI;

/// <summary>One entry in a <see cref="CommandPalette"/>.</summary>
public class CommandItem
{
    /// <summary>What the row says.</summary>
    public string Title { get; set; } = "";
    /// <summary>Icon name, e.g. "dashboard".</summary>
    public string? Icon { get; set; }
    /// <summary>Section the row is listed under ("Pages", "Actions").</summary>
    public string? Group { get; set; }
    /// <summary>Extra words that match the row (like data-keywords).</summary>
    public string? Keywords { get; set; }
    /// <summary>Shortcut hint on the right, e.g. "G D". Display only.</summary>
    public string? Shortcut { get; set; }
    /// <summary>Run when the row is picked.</summary>
    public ICommand? Command { get; set; }
    public object? CommandParameter { get; set; }
    /// <summary>Run when the row is picked (from code).</summary>
    public Action? Action { get; set; }
    /// <summary>Anything you want back in <see cref="CommandPalette.ItemInvoked"/>.</summary>
    public object? Tag { get; set; }

    internal string Haystack => $"{Title} {Keywords} {Group}".ToLowerInvariant();
}

/// <summary>
/// Ctrl+K command palette: type to filter, arrows to move, Enter to run, Esc to close.
/// <code>
/// &lt;Window …&gt;
///   &lt;megh:CommandPalette.Palette&gt;
///     &lt;megh:CommandPalette ItemInvoked="OnCommand"&gt;
///       &lt;megh:CommandItem Group="Pages" Title="Dashboard" Icon="dashboard" Keywords="home overview" Shortcut="G D"/&gt;
///     &lt;/megh:CommandPalette&gt;
///   &lt;/megh:CommandPalette.Palette&gt;
/// </code>
/// Attaching it to a window binds the hotkey (<see cref="Hotkey"/>, default Ctrl+K); <see cref="Open"/> shows it from code.
/// </summary>
[ContentProperty(nameof(Items))]
public class CommandPalette : Control
{
    public static readonly DependencyProperty PlaceholderProperty = DependencyProperty.Register(
        nameof(Placeholder), typeof(string), typeof(CommandPalette), new PropertyMetadata("Type a command or search…"));

    public static readonly DependencyProperty EmptyTextProperty = DependencyProperty.Register(
        nameof(EmptyText), typeof(string), typeof(CommandPalette), new PropertyMetadata("No matches."));

    public static readonly DependencyProperty QueryProperty = DependencyProperty.Register(
        nameof(Query), typeof(string), typeof(CommandPalette), new PropertyMetadata("", (d, _) => ((CommandPalette)d).Refilter()));

    private static readonly DependencyPropertyKey HasResultsKey = DependencyProperty.RegisterReadOnly(
        nameof(HasResults), typeof(bool), typeof(CommandPalette), new PropertyMetadata(true));
    public static readonly DependencyProperty HasResultsProperty = HasResultsKey.DependencyProperty;

    /// <summary>Put a palette on a window: binds its hotkey there.</summary>
    public static readonly DependencyProperty PaletteProperty = DependencyProperty.RegisterAttached(
        "Palette", typeof(CommandPalette), typeof(CommandPalette), new PropertyMetadata(null, OnPaletteChanged));
    public static CommandPalette? GetPalette(DependencyObject o) => (CommandPalette?)o.GetValue(PaletteProperty);
    public static void SetPalette(DependencyObject o, CommandPalette? v) => o.SetValue(PaletteProperty, v);

    private ListBox? _list;
    private TextBox? _input;
    private OverlayHandle? _handle;
    private Window? _window;

    static CommandPalette()
    {
        FocusableProperty.OverrideMetadata(typeof(CommandPalette), new FrameworkPropertyMetadata(false));
    }

    public CommandPalette()
    {
        View = CollectionViewSource.GetDefaultView(Items);
        View.GroupDescriptions.Add(new PropertyGroupDescription(nameof(CommandItem.Group)));
        View.Filter = Matches;
    }

    public ObservableCollection<CommandItem> Items { get; } = new();

    /// <summary>The filtered, grouped rows the template lists.</summary>
    public ICollectionView View { get; }

    public string Placeholder { get => (string)GetValue(PlaceholderProperty); set => SetValue(PlaceholderProperty, value); }
    public string EmptyText { get => (string)GetValue(EmptyTextProperty); set => SetValue(EmptyTextProperty, value); }
    /// <summary>The search text.</summary>
    public string Query { get => (string)GetValue(QueryProperty); set => SetValue(QueryProperty, value); }
    public bool HasResults => (bool)GetValue(HasResultsProperty);

    /// <summary>Key that opens it on the window it's attached to. Default Ctrl+K.</summary>
    public KeyGesture Hotkey { get; set; } = new(Key.K, ModifierKeys.Control);

    /// <summary>Raised when a row is picked, after the palette closes.</summary>
    public event EventHandler<CommandItem>? ItemInvoked;

    public bool IsOpen => _handle?.IsOpen == true;

    /// <summary>Shows the palette over <paramref name="owner"/> (default: the window it's attached to, else the active one).</summary>
    public void Open(Window? owner = null)
    {
        if (IsOpen) return;
        Query = "";
        Refilter();
        _handle = OverlayHost.For(owner ?? _window).Open(this, new OverlayOptions { Motion = OverlayMotion.Pop });
        Dispatcher.BeginInvoke(() => { _input?.Focus(); Keyboard.Focus(_input); }, System.Windows.Threading.DispatcherPriority.Input);
    }

    public void Close() => _handle?.Close();

    public override void OnApplyTemplate()
    {
        base.OnApplyTemplate();
        if (_input is not null) _input.PreviewKeyDown -= OnKey;
        if (_list is not null) _list.MouseLeftButtonUp -= OnClick;
        _input = GetTemplateChild("PART_Input") as TextBox;
        _list = GetTemplateChild("PART_List") as ListBox;
        if (_input is not null) _input.PreviewKeyDown += OnKey;
        if (_list is not null)
        {
            _list.ItemsSource = View;
            _list.MouseLeftButtonUp += OnClick;
            _list.MouseMove += (_, e) =>
            {
                // the row under the mouse becomes the active one, as on the web
                if ((e.OriginalSource as DependencyObject)?.FindAncestor<ListBoxItem>() is { } row) row.IsSelected = true;
            };
            SelectFirst();
        }
    }

    private bool Matches(object o)
    {
        if (o is not CommandItem item) return false;
        var words = (Query ?? "").ToLowerInvariant().Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return words.All(item.Haystack.Contains);
    }

    private void Refilter()
    {
        View.Refresh();
        SetValue(HasResultsKey, !View.IsEmpty);
        SelectFirst();
    }

    private void SelectFirst()
    {
        if (_list is null) return;
        _list.SelectedIndex = View.IsEmpty ? -1 : 0;
        if (_list.SelectedItem is not null) _list.ScrollIntoView(_list.SelectedItem);
    }

    private void OnKey(object sender, KeyEventArgs e)
    {
        if (_list is null) return;
        switch (e.Key)
        {
            case Key.Down:
                if (_list.Items.Count > 0) _list.SelectedIndex = (_list.SelectedIndex + 1) % _list.Items.Count;
                break;
            case Key.Up:
                if (_list.Items.Count > 0) _list.SelectedIndex = (_list.SelectedIndex - 1 + _list.Items.Count) % _list.Items.Count;
                break;
            case Key.Enter:
                if (_list.SelectedItem is CommandItem item) Invoke(item);
                break;
            default:
                return;
        }
        if (_list.SelectedItem is not null) _list.ScrollIntoView(_list.SelectedItem);
        e.Handled = true;
    }

    private void OnClick(object sender, MouseButtonEventArgs e)
    {
        if ((e.OriginalSource as DependencyObject)?.FindAncestor<ListBoxItem>()?.DataContext is CommandItem item) Invoke(item);
    }

    private void Invoke(CommandItem item)
    {
        Close();
        item.Action?.Invoke();
        if (item.Command?.CanExecute(item.CommandParameter) == true) item.Command.Execute(item.CommandParameter);
        ItemInvoked?.Invoke(this, item);
    }

    private static void OnPaletteChanged(DependencyObject d, DependencyPropertyChangedEventArgs e)
    {
        if (d is not Window w) return;
        if (e.OldValue is CommandPalette old)
            foreach (var b in w.InputBindings.OfType<KeyBinding>().Where(b => b.CommandParameter == old).ToList()) w.InputBindings.Remove(b);
        if (e.NewValue is CommandPalette palette)
        {
            palette._window = w;
            w.InputBindings.Add(new KeyBinding(new OpenCommand(), palette.Hotkey) { CommandParameter = palette });
        }
    }

    private sealed class OpenCommand : ICommand
    {
        public event EventHandler? CanExecuteChanged { add { } remove { } }
        public bool CanExecute(object? parameter) => parameter is CommandPalette;
        public void Execute(object? parameter) => (parameter as CommandPalette)?.Open();
    }
}

internal static class TreeExtensions
{
    public static T? FindAncestor<T>(this DependencyObject d) where T : DependencyObject
    {
        for (var p = d; p is not null; p = p is System.Windows.Media.Visual ? System.Windows.Media.VisualTreeHelper.GetParent(p) : LogicalTreeHelper.GetParent(p))
            if (p is T t) return t;
        return null;
    }
}
