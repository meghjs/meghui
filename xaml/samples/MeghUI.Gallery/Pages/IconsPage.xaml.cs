using System.Windows;
using System.Windows.Controls;

namespace MeghUI.Gallery.Pages;

public partial class IconsPage : UserControl
{
    public static readonly DependencyProperty IconSizeProperty =
        DependencyProperty.Register(nameof(IconSize), typeof(double), typeof(IconsPage), new PropertyMetadata(20.0));

    /// <summary>Preview size, bound by every tile.</summary>
    public double IconSize { get => (double)GetValue(IconSizeProperty); set => SetValue(IconSizeProperty, value); }

    private readonly IReadOnlyList<string> _all = Icon.Names;

    public IconsPage()
    {
        InitializeComponent();
        Filter(null, null);
    }

    private void Filter(object? sender, TextChangedEventArgs? e)
    {
        if (Grid is null) return;
        var words = Search.Text.Trim().ToLowerInvariant().Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var shown = _all.Where(n => words.All(n.Contains)).ToList();
        Grid.ItemsSource = shown;
        Count.Text = words.Length == 0 ? $"{_all.Count} icons" : $"{shown.Count} of {_all.Count} icons";
    }

    private void Resize(object sender, RoutedEventArgs e) =>
        IconSize = double.Parse((string)((RadioButton)sender).Content);

    private void Copy(object sender, RoutedEventArgs e)
    {
        var name = (string)((FrameworkElement)sender).Tag;
        var xaml = $"<megh:Icon Glyph=\"{name}\"/>";
        try { Clipboard.SetText(xaml); Status.Text = $"Copied {xaml}"; }
        catch { Status.Text = $"Couldn't reach the clipboard: {xaml}"; }
    }
}
