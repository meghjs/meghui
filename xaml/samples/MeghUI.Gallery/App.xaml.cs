using System.Windows;
using MeghUI;

namespace MeghUI.Gallery;

public partial class App : Application
{
    /// <summary>
    /// --shots DIR      render every page in both themes to DIR/theme-page.png and exit
    /// --theme light    start in the light theme
    /// --page icons     start on a page
    /// </summary>
    public static Dictionary<string, string> Args { get; } = new(StringComparer.OrdinalIgnoreCase);

    protected override void OnStartup(StartupEventArgs e)
    {
        for (var i = 0; i + 1 < e.Args.Length; i += 2)
            Args[e.Args[i].TrimStart('-')] = e.Args[i + 1];
        if (Args.TryGetValue("shots", out var dir))
            DispatcherUnhandledException += (_, ex) =>
            {
                System.IO.Directory.CreateDirectory(dir);
                System.IO.File.WriteAllText(System.IO.Path.Combine(dir, "crash.txt"), ex.Exception.ToString());
                ex.Handled = true;
                Shutdown(1);
            };
        if (Args.TryGetValue("theme", out var t) && Enum.TryParse<MeghTheme>(t, true, out var theme))
            MeghResources.Current!.Theme = theme;
        base.OnStartup(e);
    }
}
