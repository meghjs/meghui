using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;

namespace MeghUI;

/// <summary>
/// A modal dialog: a header, a body that scrolls, and a footer for buttons.
/// <code>
/// var dialog = new MeghDialog { Header = "Rename job", Content = form, Footer = buttons };
/// var result = await dialog.ShowAsync();          // what Close(result) got; null for Esc or backdrop
///
/// if (await MeghDialog.ConfirmAsync("Delete job?", "This can't be undone.", "Delete", danger: true)) …
/// </code>
/// In XAML, a button inside closes it with a result:
/// <c>Command="{x:Static megh:MeghDialog.CloseCommand}" CommandParameter="save"</c>
/// (like data-close="save" on the web).
/// </summary>
public class MeghDialog : HeaderedContentControl
{
    /// <summary>Closes the dialog the button is in; CommandParameter becomes the result.</summary>
    public static readonly RoutedCommand CloseCommand = new(nameof(CloseCommand), typeof(MeghDialog));

    public static readonly DependencyProperty FooterProperty = DependencyProperty.Register(
        nameof(Footer), typeof(object), typeof(MeghDialog), new PropertyMetadata(null));

    public static readonly DependencyProperty CloseOnBackdropProperty = DependencyProperty.Register(
        nameof(CloseOnBackdrop), typeof(bool), typeof(MeghDialog), new PropertyMetadata(true));

    public static readonly DependencyProperty CloseOnEscapeProperty = DependencyProperty.Register(
        nameof(CloseOnEscape), typeof(bool), typeof(MeghDialog), new PropertyMetadata(true));

    public static readonly DependencyProperty ShowCloseButtonProperty = DependencyProperty.Register(
        nameof(ShowCloseButton), typeof(bool), typeof(MeghDialog), new PropertyMetadata(true));

    private OverlayHandle? _handle;

    static MeghDialog()
    {
        CommandManager.RegisterClassCommandBinding(typeof(MeghDialog),
            new CommandBinding(CloseCommand, (s, e) => { ((MeghDialog)s).Close(e.Parameter); e.Handled = true; }));
        FocusableProperty.OverrideMetadata(typeof(MeghDialog), new FrameworkPropertyMetadata(false));
    }

    /// <summary>Buttons along the bottom, right-aligned.</summary>
    public object? Footer { get => GetValue(FooterProperty); set => SetValue(FooterProperty, value); }

    /// <summary>A click outside closes it with a null result. Default true.</summary>
    public bool CloseOnBackdrop { get => (bool)GetValue(CloseOnBackdropProperty); set => SetValue(CloseOnBackdropProperty, value); }

    /// <summary>Esc closes it with a null result. Default true.</summary>
    public bool CloseOnEscape { get => (bool)GetValue(CloseOnEscapeProperty); set => SetValue(CloseOnEscapeProperty, value); }

    /// <summary>The × in the header. Default true.</summary>
    public bool ShowCloseButton { get => (bool)GetValue(ShowCloseButtonProperty); set => SetValue(ShowCloseButtonProperty, value); }

    public bool IsOpen => _handle?.IsOpen == true;

    /// <summary>Raised after it closes, with the result.</summary>
    public event EventHandler<object?>? Closed;

    protected virtual OverlayMotion Motion => OverlayMotion.Pop;

    /// <summary>Opens it over <paramref name="owner"/> (default: the active window) and waits until it closes.</summary>
    public async Task<object?> ShowAsync(Window? owner = null)
    {
        if (IsOpen) return await _handle!.Result;
        var host = OverlayHost.For(owner);
        _handle = host.Open(this, new OverlayOptions
        {
            Modal = true, CloseOnBackdrop = CloseOnBackdrop, CloseOnEscape = CloseOnEscape, Motion = Motion,
        });
        var result = await _handle.Result;
        Closed?.Invoke(this, result);
        return result;
    }

    /// <summary>Closes it; <see cref="ShowAsync"/> returns <paramref name="result"/>.</summary>
    public void Close(object? result = null) => _handle?.Close(result);

    /// <summary>
    /// A yes/no question. True when the confirm button is pressed; false for cancel, Esc or a click outside.
    /// </summary>
    public static async Task<bool> ConfirmAsync(string title, string message, string confirm = "OK", string cancel = "Cancel",
        bool danger = false, Window? owner = null)
    {
        var yes = new Button { Content = confirm, Command = CloseCommand, CommandParameter = true, IsDefault = true, Margin = new Thickness(8, 0, 0, 0) };
        yes.SetResourceReference(StyleProperty, danger ? "Megh.Button.Danger" : "Megh.Button.Primary");
        var no = new Button { Content = cancel, Command = CloseCommand, CommandParameter = false, IsCancel = true };
        no.SetResourceReference(StyleProperty, "Megh.Button.Ghost");
        var footer = new StackPanel { Orientation = Orientation.Horizontal };
        footer.Children.Add(no);
        footer.Children.Add(yes);
        var dialog = new MeghDialog
        {
            Header = title,
            Content = new TextBlock { Text = message, TextWrapping = TextWrapping.Wrap },
            Footer = footer,
        };
        if (danger)
        {
            Ui.SetIcon(dialog, "alert");
            dialog.SetResourceReference(Ui.GlowProperty, "Megh.Danger");
        }
        return await dialog.ShowAsync(owner) is true;
    }
}

/// <summary>
/// A panel that slides in from the right edge, full height (like &lt;dialog class="drawer"&gt;).
/// Same API as <see cref="MeghDialog"/>; Width defaults to 420.
/// </summary>
public class MeghDrawer : MeghDialog
{
    protected override OverlayMotion Motion => OverlayMotion.SlideFromRight;
}
