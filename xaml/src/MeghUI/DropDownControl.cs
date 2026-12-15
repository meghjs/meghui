using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Input;

namespace MeghUI;

/// <summary>
/// A field that opens a popup (MeghSelect, MeghDatePicker). Like ComboBox, it holds the mouse while
/// open, so a click anywhere else closes it; a StaysOpen="False" popup would close itself as soon as
/// focus moved into it. The template needs a Popup named PART_Popup with StaysOpen="True" and
/// IsOpen bound two-way to IsDropDownOpen.
/// </summary>
[TemplatePart(Name = "PART_Popup", Type = typeof(Popup))]
public abstract class DropDownControl : Control
{
    public static readonly DependencyProperty IsDropDownOpenProperty = DependencyProperty.Register(
        nameof(IsDropDownOpen), typeof(bool), typeof(DropDownControl),
        new FrameworkPropertyMetadata(false, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault,
            (d, e) => ((DropDownControl)d).DropDownOpenChanged((bool)e.NewValue)));

    static DropDownControl()
    {
        FocusableProperty.OverrideMetadata(typeof(DropDownControl), new FrameworkPropertyMetadata(true));
        KeyboardNavigation.IsTabStopProperty.OverrideMetadata(typeof(DropDownControl), new FrameworkPropertyMetadata(true));
    }

    protected DropDownControl()
    {
        AddHandler(Mouse.PreviewMouseDownOutsideCapturedElementEvent, new MouseButtonEventHandler((_, _) => IsDropDownOpen = false));
    }

    public bool IsDropDownOpen { get => (bool)GetValue(IsDropDownOpenProperty); set => SetValue(IsDropDownOpenProperty, value); }

    /// <summary>The template's popup.</summary>
    protected Popup? DropDown { get; private set; }

    public override void OnApplyTemplate()
    {
        base.OnApplyTemplate();
        if (DropDown is not null) { DropDown.Opened -= PopupOpened; DropDown.Closed -= PopupClosed; }
        DropDown = GetTemplateChild("PART_Popup") as Popup;
        if (DropDown is not null) { DropDown.Opened += PopupOpened; DropDown.Closed += PopupClosed; }
    }

    /// <summary>Runs when IsDropDownOpen changes, before the popup shows.</summary>
    protected virtual void OnDropDownOpenChanged(bool open) { }

    /// <summary>Runs once the popup is on screen: focus something inside it here.</summary>
    protected virtual void OnDropDownOpened() { }

    private void DropDownOpenChanged(bool open)
    {
        OnDropDownOpenChanged(open);
        // closing: give focus back to the field if it was inside the popup
        if (!open && IsKeyboardFocusWithin && !IsFocused) Focus();
    }

    private void PopupOpened(object? sender, EventArgs e)
    {
        Mouse.Capture(this, CaptureMode.SubTree);
        OnDropDownOpened();
    }

    private void PopupClosed(object? sender, EventArgs e)
    {
        if (Mouse.Captured == this) ReleaseMouseCapture();
        if (IsDropDownOpen) IsDropDownOpen = false;
    }

    protected override void OnLostMouseCapture(MouseEventArgs e)
    {
        base.OnLostMouseCapture(e);
        if (!IsDropDownOpen || Mouse.Captured == this) return;
        var captured = Mouse.Captured as DependencyObject;
        if (captured is not null && OverlayHost.IsInside(captured, this)) return;     // a button or scrollbar inside took it for a moment
        if (captured is null && e.OriginalSource is DependencyObject src && src != this && OverlayHost.IsInside(src, this))
        {
            Mouse.Capture(this, CaptureMode.SubTree);                                   // ... and gave it back: take it again
            return;
        }
        IsDropDownOpen = false;                                                         // another window or app took it
    }

    /// <summary>False when the control has no field to click (an inline picker).</summary>
    protected virtual bool OpensOnClick => true;

    /// <summary>True when the click landed inside the open popup.</summary>
    protected bool IsInDropDown(object? source) =>
        DropDown?.Child is { } child && OverlayHost.IsInside(source as DependencyObject, child);

    protected override void OnMouseLeftButtonDown(MouseButtonEventArgs e)
    {
        base.OnMouseLeftButtonDown(e);
        if (e.Handled || !IsEnabled || !OpensOnClick || IsInDropDown(e.OriginalSource)) return;
        // while open we hold the mouse, so clicks anywhere arrive here: only one on the field toggles
        var p = e.GetPosition(this);
        if (p.X < 0 || p.Y < 0 || p.X > ActualWidth || p.Y > ActualHeight)
        {
            IsDropDownOpen = false;
            return;
        }
        Focus();
        IsDropDownOpen = !IsDropDownOpen;
        e.Handled = true;
    }
}
