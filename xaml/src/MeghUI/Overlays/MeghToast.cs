using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Threading;

namespace MeghUI;

public enum ToastType { Info, Success, Warning, Danger }

/// <summary>
/// A short message in the bottom-right corner that goes away by itself.
/// <code>
/// MeghToast.Show("Saved");
/// MeghToast.Show("Payment failed", ToastType.Danger, timeout: 0);   // stays until closed
/// </code>
/// Same as meghToast(message, { type, timeout }) on the web.
/// </summary>
public class MeghToast : ContentControl
{
    /// <summary>Closes the toast it's raised in (the × button uses it).</summary>
    public static readonly RoutedCommand DismissCommand = new(nameof(DismissCommand), typeof(MeghToast));

    public static readonly DependencyProperty TypeProperty = DependencyProperty.Register(
        nameof(Type), typeof(ToastType), typeof(MeghToast), new PropertyMetadata(ToastType.Info));

    private OverlayHost? _host;
    private DispatcherTimer? _timer;
    private bool _closing;

    static MeghToast()
    {
        CommandManager.RegisterClassCommandBinding(typeof(MeghToast),
            new CommandBinding(DismissCommand, (s, e) => { ((MeghToast)s).Dismiss(); e.Handled = true; }));
        FocusableProperty.OverrideMetadata(typeof(MeghToast), new FrameworkPropertyMetadata(false));
    }

    /// <summary>Info (default), Success, Warning or Danger: sets the icon and edge colour.</summary>
    public ToastType Type { get => (ToastType)GetValue(TypeProperty); set => SetValue(TypeProperty, value); }

    /// <summary>Shows a toast. <paramref name="timeout"/> in ms; 0 keeps it until closed. Returns it, so you can Dismiss() it.</summary>
    public static MeghToast Show(object message, ToastType type = ToastType.Info, int timeout = 4000, Window? owner = null)
    {
        var toast = new MeghToast { Content = message, Type = type };
        toast.Open(OverlayHost.For(owner), timeout);
        return toast;
    }

    private void Open(OverlayHost host, int timeout)
    {
        _host = host;
        Margin = new Thickness(0, 8, 0, 0);
        HorizontalAlignment = HorizontalAlignment.Right;
        Opacity = 0;
        var lift = new TranslateTransform(0, 8);
        RenderTransform = lift;
        host.AddToast(this);
        BeginAnimation(OpacityProperty, new DoubleAnimation(0, 1, TimeSpan.FromMilliseconds(200)));
        lift.BeginAnimation(TranslateTransform.YProperty,
            new DoubleAnimation(8, 0, TimeSpan.FromMilliseconds(220)) { EasingFunction = new CubicEase { EasingMode = EasingMode.EaseOut } });
        if (timeout > 0)
        {
            _timer = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(timeout) };
            _timer.Tick += (_, _) => Dismiss();
            _timer.Start();
            // hovering keeps it, so people can read it
            MouseEnter += (_, _) => _timer?.Stop();
            MouseLeave += (_, _) => _timer?.Start();
        }
    }

    /// <summary>Fades the toast out and removes it.</summary>
    public void Dismiss()
    {
        if (_closing || _host is null) return;
        _closing = true;
        _timer?.Stop();
        var fade = new DoubleAnimation(Opacity, 0, TimeSpan.FromMilliseconds(160));
        fade.Completed += (_, _) => _host.RemoveToast(this);
        BeginAnimation(OpacityProperty, fade);
    }
}
