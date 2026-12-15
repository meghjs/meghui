using System.Windows;
using System.Windows.Controls;

namespace MeghUI.Gallery.Pages;

public partial class ButtonsPage : UserControl
{
    public ButtonsPage() => InitializeComponent();

    private async void FakeSave(object sender, RoutedEventArgs e)
    {
        Ui.SetIsLoading(SaveButton, true);
        await Task.Delay(2000);
        Ui.SetIsLoading(SaveButton, false);
    }
}
