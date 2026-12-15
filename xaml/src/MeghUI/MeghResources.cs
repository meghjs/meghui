using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Interop;
using Microsoft.Win32;

namespace MeghUI;

public enum MeghTheme { Dark, Light, System }

/// <summary>
/// The whole kit as one dictionary: a theme, the icons and the control styles.
/// Add it once in App.xaml:
/// <code>
/// &lt;Application.Resources&gt;
///   &lt;ResourceDictionary&gt;
///     &lt;ResourceDictionary.MergedDictionaries&gt;
///       &lt;megh:MeghResources Theme="Dark"/&gt;
///     &lt;/ResourceDictionary.MergedDictionaries&gt;
///   &lt;/ResourceDictionary&gt;
/// &lt;/Application.Resources&gt;
/// </code>
/// Switch at runtime with <c>MeghResources.Current.Theme = MeghTheme.Light</c>.
/// Dark is the default, as on the web. System follows the Windows app theme.
/// </summary>
public class MeghResources : ResourceDictionary
{
    private static Uri Pack(string path) => new($"pack://application:,,,/MeghUI;component/{path}", UriKind.Absolute);

    private readonly ResourceDictionary _theme = new();
    private MeghTheme _choice = MeghTheme.Dark;

    /// <summary>The instance in the app's resources (the last one created).</summary>
    public static MeghResources? Current { get; private set; }

    /// <summary>Raised after the theme changes, with the resolved theme (Dark or Light).</summary>
    public static event EventHandler<MeghTheme>? ThemeChanged;

    static MeghResources()
    {
        Ui.Init();
        // Dark title bars on dark windows (Windows 10 20H1+ / 11).
        EventManager.RegisterClassHandler(typeof(Window), FrameworkElement.LoadedEvent,
            new RoutedEventHandler((s, _) => { if (Current is { } c) TitleBar((Window)s, c.Resolved == MeghTheme.Dark); }));
    }

    public MeghResources()
    {
        Current = this;
        MergedDictionaries.Add(_theme);
        MergedDictionaries.Add(Icon.Library);
        MergedDictionaries.Add(new ResourceDictionary { Source = Pack("Themes/Logo.xaml") });
        MergedDictionaries.Add(new ResourceDictionary { Source = Pack("Themes/Controls.xaml") });
        Load();
    }

    /// <summary>Dark (default), Light or System.</summary>
    public MeghTheme Theme
    {
        get => _choice;
        set { if (_choice == value) return; _choice = value; Load(); }
    }

    /// <summary>The theme in use: Dark or Light, with System resolved.</summary>
    public MeghTheme Resolved => _choice == MeghTheme.System ? (WindowsUsesLight() ? MeghTheme.Light : MeghTheme.Dark) : _choice;

    /// <summary>Flips between Dark and Light.</summary>
    public void Toggle() => Theme = Resolved == MeghTheme.Dark ? MeghTheme.Light : MeghTheme.Dark;

    private void Load()
    {
        var resolved = Resolved;
        var next = new ResourceDictionary { Source = Pack($"Themes/{resolved}.xaml") };
        var i = MergedDictionaries.IndexOf(_themeCurrent ?? _theme);
        MergedDictionaries[i] = next;
        _themeCurrent = next;
        if (Application.Current is { } app)
            foreach (Window w in app.Windows) TitleBar(w, resolved == MeghTheme.Dark);
        ThemeChanged?.Invoke(this, resolved);
    }
    private ResourceDictionary? _themeCurrent;

    private static bool WindowsUsesLight()
    {
        try
        {
            using var key = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize");
            return key?.GetValue("AppsUseLightTheme") is int v && v == 1;
        }
        catch { return false; }
    }

    [DllImport("dwmapi.dll")]
    private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int size);

    private static void TitleBar(Window w, bool dark)
    {
        var hwnd = new WindowInteropHelper(w).Handle;
        if (hwnd == IntPtr.Zero) return;
        int on = dark ? 1 : 0;
        if (DwmSetWindowAttribute(hwnd, 20, ref on, sizeof(int)) != 0) // DWMWA_USE_IMMERSIVE_DARK_MODE
            DwmSetWindowAttribute(hwnd, 19, ref on, sizeof(int));      // older Windows 10 builds
    }
}
