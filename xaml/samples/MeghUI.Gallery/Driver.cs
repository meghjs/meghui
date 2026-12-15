using System.IO;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Media.Imaging;

namespace MeghUI.Gallery;

/// <summary>
/// --drive DIR: clicks and types with the real mouse and keyboard (SendInput), so popups,
/// capture and focus behave as they do for a person. Logs to DIR/drive.txt and captures the screen.
/// </summary>
internal static class Driver
{
    [DllImport("user32.dll")] private static extern bool SetCursorPos(int x, int y);
    [DllImport("user32.dll")] private static extern void mouse_event(uint flags, int dx, int dy, uint data, IntPtr extra);
    [DllImport("user32.dll")] private static extern void keybd_event(byte vk, byte scan, uint flags, IntPtr extra);
    [DllImport("user32.dll")] private static extern IntPtr GetDC(IntPtr hwnd);
    [DllImport("user32.dll")] private static extern int ReleaseDC(IntPtr hwnd, IntPtr dc);
    [DllImport("gdi32.dll")] private static extern IntPtr CreateCompatibleDC(IntPtr dc);
    [DllImport("gdi32.dll")] private static extern IntPtr CreateCompatibleBitmap(IntPtr dc, int w, int h);
    [DllImport("gdi32.dll")] private static extern IntPtr SelectObject(IntPtr dc, IntPtr obj);
    [DllImport("gdi32.dll")] private static extern bool BitBlt(IntPtr dst, int x, int y, int w, int h, IntPtr src, int sx, int sy, int rop);
    [DllImport("gdi32.dll")] private static extern bool DeleteObject(IntPtr obj);
    [DllImport("gdi32.dll")] private static extern bool DeleteDC(IntPtr dc);
    [DllImport("user32.dll")] private static extern bool GetWindowRect(IntPtr hwnd, out RECT r);
    [StructLayout(LayoutKind.Sequential)] private struct RECT { public int L, T, R, B; }

    public static string Dir = "";
    public static readonly List<string> Log = new();

    public static void Note(string line) { Log.Add(line); File.WriteAllLines(Path.Combine(Dir, "drive.txt"), Log); }

    public static async Task Click(FrameworkElement el, Point? at = null)
    {
        el.BringIntoView();
        await Task.Delay(150);
        var p = el.PointToScreen(at ?? new Point(el.ActualWidth / 2, el.ActualHeight / 2));
        SetCursorPos((int)p.X, (int)p.Y);
        await Task.Delay(120);
        mouse_event(0x02, 0, 0, 0, IntPtr.Zero);
        await Task.Delay(60);
        mouse_event(0x04, 0, 0, 0, IntPtr.Zero);
        await Task.Delay(450);
    }

    public static async Task Key(byte vk)
    {
        keybd_event(vk, 0, 0, IntPtr.Zero);
        keybd_event(vk, 0, 2, IntPtr.Zero);
        await Task.Delay(250);
    }

    public static async Task Type(string text)
    {
        foreach (var c in text.ToUpperInvariant()) { keybd_event((byte)c, 0, 0, IntPtr.Zero); keybd_event((byte)c, 0, 2, IntPtr.Zero); await Task.Delay(40); }
        await Task.Delay(300);
    }

    public const byte Esc = 0x1B, Enter = 0x0D, Down = 0x28, Back = 0x08;

    /// <summary>Saves what's on screen over the window, popups included.</summary>
    public static void Shot(Window w, string name)
    {
        GetWindowRect(new WindowInteropHelper(w).Handle, out var r);
        int width = r.R - r.L, height = r.B - r.T;
        var screen = GetDC(IntPtr.Zero);
        var mem = CreateCompatibleDC(screen);
        var bmp = CreateCompatibleBitmap(screen, width, height);
        var old = SelectObject(mem, bmp);
        BitBlt(mem, 0, 0, width, height, screen, r.L, r.T, 0x00CC0020);
        SelectObject(mem, old);
        var src = Imaging.CreateBitmapSourceFromHBitmap(bmp, IntPtr.Zero, Int32Rect.Empty, BitmapSizeOptions.FromEmptyOptions());
        DeleteObject(bmp); DeleteDC(mem); ReleaseDC(IntPtr.Zero, screen);
        var png = new PngBitmapEncoder();
        png.Frames.Add(BitmapFrame.Create(src));
        using var f = File.Create(Path.Combine(Dir, name + ".png"));
        png.Save(f);
    }
}
