using System.Windows.Controls;

namespace MeghUI.Gallery.Pages;

public partial class PickersPage : UserControl
{
    public PickersPage()
    {
        InitializeComponent();
        var today = DateTime.Today;
        Stay.MinDate = today;
        Period.Value = today.AddDays(-6);
        Period.EndValue = today;
        Starts.Value = today.AddDays(2).AddHours(9).AddMinutes(30);
        Show();
    }

    private void Changed(object? sender, EventArgs e) => Show();

    private void Show()
    {
        static string F(DateTime? d, string f) => d?.ToString(f) ?? "null";
        Values.Text =
            $"Due.Value      = {F(Due.Value, "yyyy-MM-dd")}\n" +
            $"Starts.Value   = {F(Starts.Value, "yyyy-MM-dd HH:mm")}\n" +
            $"At.Value       = {F(At.Value, "HH:mm")}\n" +
            $"Quiet.Value    = {F(Quiet.Value, "HH:mm")}\n" +
            $"Period         = {F(Period.Value, "yyyy-MM-dd")} → {F(Period.EndValue, "yyyy-MM-dd")}\n" +
            $"Stay           = {F(Stay.Value, "yyyy-MM-dd")} → {F(Stay.EndValue, "yyyy-MM-dd")}\n" +
            $"Inline.Value   = {F(Inline.Value, "yyyy-MM-dd")}";
    }
}
