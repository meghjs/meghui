using System.ComponentModel;
using System.Windows.Controls;

namespace MeghUI.Gallery.Pages;

public partial class DataTablePage : UserControl
{
    public DataTablePage()
    {
        InitializeComponent();
        Jobs.ItemsSource = SampleData.ManyJobs;
        Nothing.ItemsSource = Array.Empty<object>();
        Remote.FetchAsync = FakeServer;
    }

    // Stands in for an HTTP call: filters, sorts and pages on "the server".
    private async Task<TablePage> FakeServer(TableQuery q, CancellationToken token)
    {
        await Task.Delay(Slow.IsChecked == true ? 1500 : 150, token);
        if (Fail.IsChecked == true)
        {
            Fail.IsChecked = false;
            throw new InvalidOperationException("GET /api/jobs returned 503 Service Unavailable.");
        }
        IEnumerable<Job> rows = SampleData.ManyJobs;
        if (q.Filters.TryGetValue("State", out var state)) rows = rows.Where(r => r.State == (string)state);
        if (q.Search.Length > 0) rows = rows.Where(r => $"{r.Id} {r.Name} {r.Queue}".Contains(q.Search, StringComparison.OrdinalIgnoreCase));
        if (q.SortKey is { } key)
        {
            Func<Job, object> by = key switch { "TookMs" => r => r.TookMs, "State" => r => r.State, "Name" => r => r.Name, _ => r => r.Id };
            rows = q.SortDirection == ListSortDirection.Descending ? rows.OrderByDescending(by) : rows.OrderBy(by);
        }
        var list = rows.ToList();
        return new TablePage(list.Skip((q.Page - 1) * q.PageSize).Take(q.PageSize).ToList<object>(), list.Count);
    }

    private void OnAction(object? sender, TableAction a) => MeghToast.Show($"Action: {a.Label}");

    private void OnRow(object? sender, object row) => Said.Text = $"Clicked {((Job)row).Id} · {((Job)row).Name}";

    private void OnBulk(object? sender, BulkActionEventArgs e)
    {
        var what = e.AllMatching ? $"all {((MeghDataTable)sender!).Total} matching rows" : $"{e.Ids.Count} rows ({string.Join(", ", e.Ids.Take(3))}{(e.Ids.Count > 3 ? "…" : "")})";
        MeghToast.Show($"{e.Action.Label}: {what}", e.Action.IsDanger ? ToastType.Danger : ToastType.Success);
        ((MeghDataTable)sender!).ClearSelection();
    }
}
