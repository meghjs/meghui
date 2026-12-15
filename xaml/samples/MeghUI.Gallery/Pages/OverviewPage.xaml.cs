using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;

namespace MeghUI.Gallery.Pages;

public partial class OverviewPage : UserControl
{
    public OverviewPage()
    {
        InitializeComponent();
        Jobs.ItemsSource = SampleData.Jobs.Take(6).ToList();
    }
}

/// <summary>Turns a style key ("Megh.Badge.Success") into the Style, so a row can pick its badge.</summary>
public sealed class StyleKey : IValueConverter
{
    public static StyleKey Converter { get; } = new();

    public object? Convert(object value, Type targetType, object parameter, CultureInfo culture) =>
        value is string key ? Application.Current.TryFindResource(key) : null;

    public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture) => throw new NotSupportedException();
}
