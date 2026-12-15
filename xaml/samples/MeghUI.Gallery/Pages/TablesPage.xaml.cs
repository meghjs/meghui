using System.Windows.Controls;

namespace MeghUI.Gallery.Pages;

public partial class TablesPage : UserControl
{
    public TablesPage()
    {
        InitializeComponent();
        Striped.ItemsSource = SampleData.Jobs.Take(5).ToList();
        Filter(null, null);
    }

    private void Filter(object? sender, TextChangedEventArgs? e)
    {
        var q = Search.Text.Trim();
        var rows = SampleData.Jobs.Where(j => q.Length == 0
            || j.Name.Contains(q, StringComparison.OrdinalIgnoreCase)
            || j.Queue.Contains(q, StringComparison.OrdinalIgnoreCase)
            || j.State.Contains(q, StringComparison.OrdinalIgnoreCase)).ToList();
        Grid.ItemsSource = rows;
        Count.Text = $"{rows.Count} of {SampleData.Jobs.Count} jobs";
    }
}
