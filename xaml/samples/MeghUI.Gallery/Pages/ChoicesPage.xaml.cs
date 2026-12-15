using System.Windows;
using System.Windows.Controls;

namespace MeghUI.Gallery.Pages;

public partial class ChoicesPage : UserControl
{
    public ChoicesPage()
    {
        InitializeComponent();
        // values can be set from code too; these match the HTML demo
        Queues.SelectedValues = new System.Collections.ObjectModel.ObservableCollection<string> { "email", "reports" };
    }

    private void RegionChanged(object? sender, EventArgs e) =>
        Ui.SetState(Region, Region.HasValue ? InputState.None : InputState.Danger);

    private void Submit(object sender, RoutedEventArgs e)
    {
        if (Region.SelectedValue is null)
        {
            Ui.SetState(Region, InputState.Danger);
            Posted.Text = "Pick a region first.";
            return;
        }
        Posted.Text = $"region={Region.SelectedValue}, queues={string.Join(",", Queues.SelectedValues!.Cast<object>())}";
        MeghToast.Show(Posted.Text, ToastType.Success);
    }
}
