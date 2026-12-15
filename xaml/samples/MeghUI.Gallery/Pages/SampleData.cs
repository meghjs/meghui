namespace MeghUI.Gallery.Pages;

public record Job(string Id, string Name, string Queue, string State, int Attempts, int TookMs, DateTime At)
{
    public string Took => TookMs < 1000 ? $"{TookMs} ms" : $"{TookMs / 1000.0:0.0} s";
    public string Finished => At.ToString("HH:mm:ss");
    /// <summary>Badge style key for the state.</summary>
    public string BadgeStyle => State switch
    {
        "DONE" => "Megh.Badge.Success",
        "FAILED" => "Megh.Badge.Danger",
        "RETRYING" => "Megh.Badge.Warning",
        _ => "Megh.Badge.Brand",
    };
}

public static class SampleData
{
    public static IReadOnlyList<Job> Jobs { get; } = Build();

    /// <summary>248 jobs, for the data table's paging, search and server demo.</summary>
    public static IReadOnlyList<Job> ManyJobs { get; } = BuildMany();

    private static List<Job> BuildMany()
    {
        string[] names = ["SendWelcomeEmail", "ResizeAvatar", "SyncInventory", "ChargeInvoice", "BuildSitemap", "ExportOrdersCsv", "PruneSessions",
            "IndexProducts", "SendReceipt", "RefreshTokens", "GenerateThumbnails", "NotifySlack"];
        string[] queues = ["mail", "media", "default", "billing", "default", "reports", "default", "search", "mail", "default", "media", "notifications"];
        string[] states = ["DONE", "DONE", "DONE", "FAILED", "DONE", "RETRYING", "DONE", "RUNNING", "DONE", "DONE", "QUEUED", "DONE"];
        var start = new DateTime(2026, 12, 9, 9, 14, 0);
        var rows = new List<Job>();
        for (var i = 0; i < 248; i++)
        {
            var k = (i * 7 + i / 12) % names.Length;
            var state = states[(k + i / 5) % states.Length];
            rows.Add(new Job($"job_{5068 - i}", names[k], queues[k], state,
                state == "RETRYING" ? 3 : state == "FAILED" ? 5 : 1, 80 + (i * 389) % 5200, start.AddSeconds(-i * 53)));
        }
        return rows;
    }

    private static List<Job> Build()
    {
        string[] names = ["SendWelcomeEmail", "ResizeAvatar", "SyncInventory", "ChargeInvoice", "BuildSitemap", "ExportOrdersCsv", "PruneSessions", "IndexProducts"];
        string[] queues = ["mail", "media", "default", "billing", "default", "reports", "default", "search"];
        string[] states = ["DONE", "DONE", "RUNNING", "FAILED", "DONE", "RETRYING", "DONE", "DONE"];
        var start = new DateTime(2026, 12, 9, 9, 14, 0);
        var rows = new List<Job>();
        for (var i = 0; i < 24; i++)
        {
            var k = i % names.Length;
            rows.Add(new Job($"job_{4821 - i}", names[k], queues[k], i > 7 && states[k] == "RUNNING" ? "DONE" : states[k],
                states[k] == "RETRYING" ? 3 : states[k] == "FAILED" ? 5 : 1, 120 + (i * 377) % 4200, start.AddSeconds(-i * 47)));
        }
        return rows;
    }
}
