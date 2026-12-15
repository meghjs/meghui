using System.Windows;
using System.Windows.Controls;

namespace MeghUI.Gallery.Pages;

public partial class OverlaysPage : UserControl
{
    public OverlaysPage() => InitializeComponent();

    private void Say(string text) => Result.Text = text;

    private async void OpenDialog(object sender, RoutedEventArgs e)
    {
        var name = new TextBox { Text = "SendWelcomeEmail" };
        Ui.SetIcon(name, "briefcase");
        var body = new StackPanel();
        body.Children.Add(new TextBlock { Text = "The new name shows in the dashboard and in logs.", Margin = new Thickness(0, 0, 0, 12) });
        body.Children.Add(name);

        var cancel = new Button { Content = "Cancel", Command = MeghDialog.CloseCommand, IsCancel = true };
        cancel.SetResourceReference(StyleProperty, "Megh.Button.Ghost");
        var save = new Button { Content = "Save", Command = MeghDialog.CloseCommand, CommandParameter = "save", IsDefault = true, Margin = new Thickness(8, 0, 0, 0) };
        save.SetResourceReference(StyleProperty, "Megh.Button.Primary");
        var footer = new StackPanel { Orientation = Orientation.Horizontal };
        footer.Children.Add(cancel);
        footer.Children.Add(save);

        var dialog = new MeghDialog { Header = "Rename job", Content = body, Footer = footer };
        Ui.SetIcon(dialog, "edit");
        var result = await dialog.ShowAsync();
        if (result is "save")
        {
            Say($"Renamed to \"{name.Text}\".");
            MeghToast.Show($"Renamed to {name.Text}", ToastType.Success);
        }
        else Say("Dialog closed without saving.");
    }

    private async void Confirm(object sender, RoutedEventArgs e)
    {
        var yes = await MeghDialog.ConfirmAsync("Delete job?", "SendWelcomeEmail and its 1,284 runs are deleted. This can't be undone.",
            "Delete", danger: true);
        Say(yes ? "Deleted (not really)." : "Kept.");
        if (yes) MeghToast.Show("Job deleted", ToastType.Danger);
    }

    private async void OpenDrawer(object sender, RoutedEventArgs e)
    {
        var body = new StackPanel();
        void Field(string label, Control input)
        {
            var l = new TextBlock { Text = label, Margin = new Thickness(0, 0, 0, 6) };
            l.SetResourceReference(StyleProperty, "Megh.Label");
            body.Children.Add(l);
            input.Margin = new Thickness(0, 0, 0, 16);
            body.Children.Add(input);
        }
        Field("NAME", new TextBox { Text = "ExportOrdersCsv" });
        var queue = new ComboBox { ItemsSource = new[] { "default", "emails", "exports" }, SelectedIndex = 2 };
        Field("QUEUE", queue);
        Field("RETRIES", new Slider { Minimum = 0, Maximum = 10, Value = 3 });
        var tl = new Timeline();
        tl.Items.Add(new TimelineItem { Header = "08:30", Tone = TimelineTone.Danger, Content = "Failed: timeout" });
        tl.Items.Add(new TimelineItem { Header = "08:31", Tone = TimelineTone.Success, Content = "Retried, finished" });
        body.Children.Add(tl);

        var done = new Button { Content = "Save", Command = MeghDialog.CloseCommand, CommandParameter = "save" };
        done.SetResourceReference(StyleProperty, "Megh.Button.Primary");
        var drawer = new MeghDrawer { Header = "Job settings", Content = body, Footer = done };
        Ui.SetIcon(drawer, "settings");
        Say(await drawer.ShowAsync() is "save" ? $"Saved, queue {queue.SelectedItem}." : "Drawer closed.");
    }

    private void OpenPalette(object sender, RoutedEventArgs e) =>
        CommandPalette.GetPalette(Window.GetWindow(this))?.Open();

    private void Toast(object sender, RoutedEventArgs e)
    {
        var type = Enum.Parse<ToastType>((string)((Button)sender).Tag);
        var text = type switch
        {
            ToastType.Success => "Deployed to 3 regions.",
            ToastType.Warning => "Queue is 80% full.",
            ToastType.Danger => "Payment failed: card declined. This one stays until you close it.",
            _ => "Settings saved.",
        };
        MeghToast.Show(text, type, timeout: type == ToastType.Danger ? 0 : 4000);
    }

    private void StepBack(object sender, RoutedEventArgs e) => Wizard.Current = Math.Max(0, Wizard.Current - 1);
    private void StepNext(object sender, RoutedEventArgs e) => Wizard.Current = Math.Min(Wizard.Items.Count, Wizard.Current + 1);
}
