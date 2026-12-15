using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Media.Effects;
using System.Windows.Shapes;

namespace MeghUI;

/// <summary>How an overlay comes in.</summary>
public enum OverlayMotion { Pop, SlideFromRight }

/// <summary>Options for <see cref="OverlayHost.Open"/>.</summary>
public sealed class OverlayOptions
{
    /// <summary>Dims and blurs the page, keeps focus inside, and blocks clicks on the page. Default true.</summary>
    public bool Modal { get; init; } = true;
    /// <summary>A click on the backdrop closes the overlay. Default true.</summary>
    public bool CloseOnBackdrop { get; init; } = true;
    /// <summary>Esc closes the overlay. Default true.</summary>
    public bool CloseOnEscape { get; init; } = true;
    public OverlayMotion Motion { get; init; } = OverlayMotion.Pop;
}

/// <summary>An open overlay: close it, or await its result.</summary>
public sealed class OverlayHandle
{
    private readonly TaskCompletionSource<object?> _done = new();
    internal OverlayHandle(OverlayHost host, Grid layer, FrameworkElement content, OverlayOptions options)
    {
        Host = host; Layer = layer; Content = content; Options = options;
    }

    internal OverlayHost Host { get; }
    internal Grid Layer { get; }
    internal IInputElement? RestoreFocus { get; set; }
    public FrameworkElement Content { get; }
    public OverlayOptions Options { get; }
    public bool IsOpen { get; internal set; } = true;

    /// <summary>Completes with the value passed to <see cref="Close"/> (null for Esc or the backdrop).</summary>
    public Task<object?> Result => _done.Task;

    public void Close(object? result = null) => Host.Close(this, result);

    internal void Complete(object? result) => _done.TrySetResult(result);
}

/// <summary>
/// The layer above a window's page where dialogs, drawers, the command palette and
/// toasts open. It's part of the Megh.Window template, so every window that uses
/// <c>Style="{StaticResource Megh.Window}"</c> has one; find it with <see cref="For(Window?)"/>.
/// </summary>
public sealed class OverlayHost : Grid
{
    private readonly StackPanel _toasts;
    private readonly List<OverlayHandle> _open = new();
    private Window? _window;

    /// <summary>The page under the overlays: it gets a light blur while a modal is open.</summary>
    internal UIElement? Page { get; set; }

    public OverlayHost()
    {
        _toasts = new StackPanel
        {
            HorizontalAlignment = HorizontalAlignment.Right,
            VerticalAlignment = VerticalAlignment.Bottom,
            Margin = new Thickness(16),
            MaxWidth = 380,
        };
        SetZIndex(_toasts, 10_000);
        Children.Add(_toasts);
        Loaded += (_, _) =>
        {
            if (_window is not null) return;
            _window = Window.GetWindow(this);
            if (_window is not null) _window.PreviewGotKeyboardFocus += KeepFocusInside;
        };
    }

    /// <summary>The overlay host of a window (default: the active window, else the main window).</summary>
    public static OverlayHost For(Window? window = null)
    {
        window ??= Application.Current?.Windows.OfType<Window>().FirstOrDefault(w => w.IsActive) ?? Application.Current?.MainWindow;
        if (window is null) throw new InvalidOperationException("There is no window to show the overlay in.");
        window.ApplyTemplate();
        if (window.Template?.FindName("PART_Overlays", window) is not OverlayHost host)
            throw new InvalidOperationException(
                "Dialogs, drawers, toasts and the command palette need the Megh.Window style on the window: Style=\"{StaticResource Megh.Window}\".");
        host.Page ??= window.Template.FindName("PART_Page", window) as UIElement;
        return host;
    }

    /// <summary>The overlay host of the window that holds <paramref name="element"/>.</summary>
    public static OverlayHost For(DependencyObject element) => For(Window.GetWindow(element));

    /// <summary>The overlays open now, oldest first.</summary>
    public IReadOnlyList<OverlayHandle> OpenOverlays => _open;

    /// <summary>Shows any element above the page.</summary>
    public OverlayHandle Open(FrameworkElement content, OverlayOptions? options = null)
    {
        options ??= new OverlayOptions();
        // the same dialog or palette can be opened again, even while its last close is still fading out
        if (content.Parent is Panel old) old.Children.Remove(content);
        content.BeginAnimation(OpacityProperty, null);
        var layer = new Grid();
        KeyboardNavigation.SetTabNavigation(layer, KeyboardNavigationMode.Cycle);
        KeyboardNavigation.SetControlTabNavigation(layer, KeyboardNavigationMode.Cycle);
        KeyboardNavigation.SetDirectionalNavigation(layer, KeyboardNavigationMode.Contained);
        var handle = new OverlayHandle(this, layer, content, options) { RestoreFocus = Keyboard.FocusedElement };

        Rectangle? backdrop = null;
        if (options.Modal)
        {
            backdrop = new Rectangle { Opacity = 0 };
            backdrop.SetResourceReference(Shape.FillProperty, "Megh.Backdrop");
            backdrop.MouseLeftButtonDown += (_, e) =>
            {
                if (options.CloseOnBackdrop) Close(handle, null);
                e.Handled = true;
            };
            layer.Children.Add(backdrop);
        }
        layer.Children.Add(content);
        layer.PreviewKeyDown += (_, e) =>
        {
            if (e.Key == Key.Escape && options.CloseOnEscape && _open.LastOrDefault() == handle)
            {
                Close(handle, null);
                e.Handled = true;
            }
        };

        SetZIndex(layer, _open.Count + 1);
        Children.Add(layer);
        _open.Add(handle);
        UpdatePage();

        // in: backdrop fades, content pops or slides
        if (backdrop is not null) backdrop.BeginAnimation(OpacityProperty, Fade(0, 1, 180));
        content.Opacity = 0;
        content.BeginAnimation(OpacityProperty, Fade(0, 1, 180));
        if (options.Motion == OverlayMotion.SlideFromRight)
        {
            var slide = new TranslateTransform(40, 0);
            content.RenderTransform = slide;
            slide.BeginAnimation(TranslateTransform.XProperty, Ease(40, 0, 220));
        }
        else
        {
            var pop = new TransformGroup();
            var scale = new ScaleTransform(0.98, 0.98);
            var lift = new TranslateTransform(0, -4);
            pop.Children.Add(scale);
            pop.Children.Add(lift);
            content.RenderTransformOrigin = new Point(0.5, 0.5);
            content.RenderTransform = pop;
            scale.BeginAnimation(ScaleTransform.ScaleXProperty, Ease(0.98, 1, 180));
            scale.BeginAnimation(ScaleTransform.ScaleYProperty, Ease(0.98, 1, 180));
            lift.BeginAnimation(TranslateTransform.YProperty, Ease(-4, 0, 180));
        }

        // focus the first field or button inside
        content.Dispatcher.BeginInvoke(() =>
        {
            if (!handle.IsOpen) return;
            if (!content.IsKeyboardFocusWithin)
                content.MoveFocus(new TraversalRequest(FocusNavigationDirection.First));
        }, System.Windows.Threading.DispatcherPriority.Input);
        return handle;
    }

    /// <summary>Closes an overlay; its <see cref="OverlayHandle.Result"/> completes with <paramref name="result"/>.</summary>
    public void Close(OverlayHandle handle, object? result = null)
    {
        if (!handle.IsOpen) return;
        handle.IsOpen = false;
        _open.Remove(handle);
        UpdatePage();
        handle.Complete(result);

        var fade = Fade(1, 0, 120);
        fade.Completed += (_, _) =>
        {
            Children.Remove(handle.Layer);
            handle.Layer.Children.Remove(handle.Content);
        };
        handle.Layer.IsHitTestVisible = false;
        handle.Layer.BeginAnimation(OpacityProperty, fade);

        if (handle.RestoreFocus is UIElement el && el.IsVisible) el.Focus();
        else if (_open.LastOrDefault() is { } top) top.Content.MoveFocus(new TraversalRequest(FocusNavigationDirection.First));
    }

    /// <summary>Adds a toast to the stack in the bottom-right corner.</summary>
    internal void AddToast(FrameworkElement toast) => _toasts.Children.Add(toast);
    internal void RemoveToast(FrameworkElement toast) => _toasts.Children.Remove(toast);

    // Modal open: blur the page and keep keyboard focus inside the top overlay.
    private void UpdatePage()
    {
        if (Page is null) return;
        var modal = _open.Any(o => o.Options.Modal);
        if (modal && Page.Effect is not BlurEffect)
        {
            var blur = new BlurEffect { Radius = 0, KernelType = KernelType.Gaussian };
            Page.Effect = blur;
            blur.BeginAnimation(BlurEffect.RadiusProperty, Fade(0, 3, 180));
        }
        else if (!modal && Page.Effect is BlurEffect)
        {
            Page.Effect = null;
        }
    }

    private void KeepFocusInside(object sender, KeyboardFocusChangedEventArgs e)
    {
        var top = _open.LastOrDefault(o => o.Options.Modal);
        if (top is null || e.NewFocus is not DependencyObject target) return;
        if (IsInside(target, top.Layer) || IsInside(target, _toasts)) return;
        e.Handled = true;
        top.Content.Dispatcher.BeginInvoke(() => top.Content.MoveFocus(new TraversalRequest(FocusNavigationDirection.First)));
    }

    // Walks up visual and logical parents, through popups and context menus.
    internal static bool IsInside(DependencyObject? d, DependencyObject root)
    {
        while (d is not null)
        {
            if (d == root) return true;
            d = d is ContextMenu menu ? menu.PlacementTarget
                : d is FrameworkElement { Parent: System.Windows.Controls.Primitives.Popup popup } ? popup   // out of a popup, to where it's declared
                : d is Visual or System.Windows.Media.Media3D.Visual3D ? VisualTreeHelper.GetParent(d) ?? LogicalTreeHelper.GetParent(d)
                : LogicalTreeHelper.GetParent(d);
        }
        return false;
    }

    private static DoubleAnimation Fade(double from, double to, int ms) => new(from, to, TimeSpan.FromMilliseconds(ms));

    private static DoubleAnimation Ease(double from, double to, int ms) =>
        new(from, to, TimeSpan.FromMilliseconds(ms)) { EasingFunction = new CubicEase { EasingMode = EasingMode.EaseOut } };
}
