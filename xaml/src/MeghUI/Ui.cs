using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Media;

namespace MeghUI;

/// <summary>
/// Attached properties the kit's templates read.
/// <code>
/// &lt;Button megh:Ui.Icon="plus" Content="New job"/&gt;
/// &lt;TextBox megh:Ui.Placeholder="Search jobs…" megh:Ui.Icon="search"/&gt;
/// &lt;TextBox megh:Ui.State="Danger"/&gt;
/// </code>
/// </summary>
public static class Ui
{
    /// <summary>Icon name shown before the content (buttons, inputs, tabs, menu items, sidebar links).</summary>
    public static readonly DependencyProperty IconProperty = DependencyProperty.RegisterAttached(
        "Icon", typeof(string), typeof(Ui), new FrameworkPropertyMetadata(null));
    public static string? GetIcon(DependencyObject o) => (string?)o.GetValue(IconProperty);
    public static void SetIcon(DependencyObject o, string? v) => o.SetValue(IconProperty, v);

    /// <summary>Grey hint text shown while a TextBox, PasswordBox or ComboBox is empty.</summary>
    public static readonly DependencyProperty PlaceholderProperty = DependencyProperty.RegisterAttached(
        "Placeholder", typeof(string), typeof(Ui), new FrameworkPropertyMetadata(null));
    public static string? GetPlaceholder(DependencyObject o) => (string?)o.GetValue(PlaceholderProperty);
    public static void SetPlaceholder(DependencyObject o, string? v) => o.SetValue(PlaceholderProperty, v);

    /// <summary>Validation look for inputs: Danger or Success (like .is-danger / .is-success).</summary>
    public static readonly DependencyProperty StateProperty = DependencyProperty.RegisterAttached(
        "State", typeof(InputState), typeof(Ui), new FrameworkPropertyMetadata(InputState.None));
    public static InputState GetState(DependencyObject o) => (InputState)o.GetValue(StateProperty);
    public static void SetState(DependencyObject o, InputState v) => o.SetValue(StateProperty, v);

    /// <summary>Corner radius used by the templates that support it (buttons, inputs, cards).</summary>
    public static readonly DependencyProperty CornerRadiusProperty = DependencyProperty.RegisterAttached(
        "CornerRadius", typeof(CornerRadius), typeof(Ui), new FrameworkPropertyMetadata(new CornerRadius(6)));
    public static CornerRadius GetCornerRadius(DependencyObject o) => (CornerRadius)o.GetValue(CornerRadiusProperty);
    public static void SetCornerRadius(DependencyObject o, CornerRadius v) => o.SetValue(CornerRadiusProperty, v);

    /// <summary>Shows a spinner in place of a button's content and stops clicks (like .is-loading).</summary>
    public static readonly DependencyProperty IsLoadingProperty = DependencyProperty.RegisterAttached(
        "IsLoading", typeof(bool), typeof(Ui), new FrameworkPropertyMetadata(false));
    public static bool GetIsLoading(DependencyObject o) => (bool)o.GetValue(IsLoadingProperty);
    public static void SetIsLoading(DependencyObject o, bool v) => o.SetValue(IsLoadingProperty, v);


    /// <summary>Small or Large buttons and inputs (like .btn-sm / .input-lg).</summary>
    public static readonly DependencyProperty SizeProperty = DependencyProperty.RegisterAttached(
        "Size", typeof(ControlSize), typeof(Ui), new FrameworkPropertyMetadata(ControlSize.Normal));
    public static ControlSize GetSize(DependencyObject o) => (ControlSize)o.GetValue(SizeProperty);
    public static void SetSize(DependencyObject o, ControlSize v) => o.SetValue(SizeProperty, v);

    /// <summary>Header text colour of cards (the dark and brand cards set their own).</summary>
    public static readonly DependencyProperty HeaderForegroundProperty = DependencyProperty.RegisterAttached(
        "HeaderForeground", typeof(Brush), typeof(Ui), new FrameworkPropertyMetadata(null));
    public static Brush? GetHeaderForeground(DependencyObject o) => (Brush?)o.GetValue(HeaderForegroundProperty);
    public static void SetHeaderForeground(DependencyObject o, Brush? v) => o.SetValue(HeaderForegroundProperty, v);

    /// <summary>Background on hover. The button variants set it; set it yourself for a custom button.</summary>
    public static readonly DependencyProperty HoverBackgroundProperty = DependencyProperty.RegisterAttached(
        "HoverBackground", typeof(Brush), typeof(Ui), new FrameworkPropertyMetadata(null));
    public static Brush? GetHoverBackground(DependencyObject o) => (Brush?)o.GetValue(HoverBackgroundProperty);
    public static void SetHoverBackground(DependencyObject o, Brush? v) => o.SetValue(HoverBackgroundProperty, v);

    /// <summary>Border on hover.</summary>
    public static readonly DependencyProperty HoverBorderBrushProperty = DependencyProperty.RegisterAttached(
        "HoverBorderBrush", typeof(Brush), typeof(Ui), new FrameworkPropertyMetadata(null));
    public static Brush? GetHoverBorderBrush(DependencyObject o) => (Brush?)o.GetValue(HoverBorderBrushProperty);
    public static void SetHoverBorderBrush(DependencyObject o, Brush? v) => o.SetValue(HoverBorderBrushProperty, v);

    /// <summary>Colour of the neon glow around a control (null: no glow).</summary>
    public static readonly DependencyProperty GlowProperty = DependencyProperty.RegisterAttached(
        "Glow", typeof(Brush), typeof(Ui), new FrameworkPropertyMetadata(null));
    public static Brush? GetGlow(DependencyObject o) => (Brush?)o.GetValue(GlowProperty);
    public static void SetGlow(DependencyObject o, Brush? v) => o.SetValue(GlowProperty, v);

    /// <summary>How much of the glow shows at rest, 0 to 1. Hover shows all of it.</summary>
    public static readonly DependencyProperty GlowOpacityProperty = DependencyProperty.RegisterAttached(
        "GlowOpacity", typeof(double), typeof(Ui), new FrameworkPropertyMetadata(0.0));
    public static double GetGlowOpacity(DependencyObject o) => (double)o.GetValue(GlowOpacityProperty);
    public static void SetGlowOpacity(DependencyObject o, double v) => o.SetValue(GlowOpacityProperty, v);

    /// <summary>
    /// Makes a button open its ContextMenu under itself on a left click, like the
    /// HTML kit's dropdowns:  &lt;Button megh:Ui.DropDown="True"&gt;&lt;Button.ContextMenu&gt;…
    /// </summary>
    public static readonly DependencyProperty DropDownProperty = DependencyProperty.RegisterAttached(
        "DropDown", typeof(bool), typeof(Ui), new FrameworkPropertyMetadata(false, OnDropDownChanged));
    public static bool GetDropDown(DependencyObject o) => (bool)o.GetValue(DropDownProperty);
    public static void SetDropDown(DependencyObject o, bool v) => o.SetValue(DropDownProperty, v);

    private static void OnDropDownChanged(DependencyObject d, DependencyPropertyChangedEventArgs e)
    {
        if (d is not ButtonBase b) return;
        b.Click -= OpenMenu;
        if ((bool)e.NewValue) b.Click += OpenMenu;
    }

    private static void OpenMenu(object sender, RoutedEventArgs e)
    {
        var b = (ButtonBase)sender;
        if (b.ContextMenu is not { } menu) return;
        menu.PlacementTarget = b;
        menu.Placement = PlacementMode.Bottom;
        menu.VerticalOffset = 6;
        menu.IsOpen = true;
    }

    /// <summary>
    /// True while a TextBox or PasswordBox has no text. Kept up to date by the
    /// kit so templates can show the placeholder; you don't set it.
    /// </summary>
    public static readonly DependencyProperty IsEmptyProperty = DependencyProperty.RegisterAttached(
        "IsEmpty", typeof(bool), typeof(Ui), new FrameworkPropertyMetadata(true));
    public static bool GetIsEmpty(DependencyObject o) => (bool)o.GetValue(IsEmptyProperty);

    static Ui()
    {
        EventManager.RegisterClassHandler(typeof(TextBox), TextBoxBase.TextChangedEvent,
            new TextChangedEventHandler((s, _) => Track((TextBox)s)));
        EventManager.RegisterClassHandler(typeof(TextBox), FrameworkElement.LoadedEvent,
            new RoutedEventHandler((s, _) => Track((TextBox)s)));
        EventManager.RegisterClassHandler(typeof(PasswordBox), PasswordBox.PasswordChangedEvent,
            new RoutedEventHandler((s, _) => Track((PasswordBox)s)));
        EventManager.RegisterClassHandler(typeof(PasswordBox), FrameworkElement.LoadedEvent,
            new RoutedEventHandler((s, _) => Track((PasswordBox)s)));
    }

    /// <summary>Runs the static constructor, which hooks the text-change handlers. Called by <see cref="MeghResources"/>.</summary>
    internal static void Init() { }

    private static void Track(TextBox t) => t.SetValue(IsEmptyProperty, string.IsNullOrEmpty(t.Text));
    private static void Track(PasswordBox p) => p.SetValue(IsEmptyProperty, p.SecurePassword.Length == 0);
}

public enum InputState { None, Danger, Success }

public enum ControlSize { Normal, Small, Large }
