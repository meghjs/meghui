using System.Windows;
using System.Windows.Documents;
using System.Windows.Media;

namespace MeghUI;

/// <summary>
/// A kit icon: a 24x24 stroke drawing scaled to <see cref="Size"/>, in the
/// inherited <see cref="Foreground"/> (like <c>currentColor</c> on the web).
/// <code>&lt;megh:Icon Glyph="users"/&gt;  &lt;megh:Icon Glyph="bell" Size="20" Foreground="{DynamicResource Megh.Accent}"/&gt;</code>
/// The stroke scales with the size, as in the HTML kit (2px at 24px).
/// </summary>
public class Icon : FrameworkElement
{
    private static ResourceDictionary? _icons;

    /// <summary>The generated icon geometries (Themes/Icons.xaml), keyed "Icon.name".</summary>
    public static ResourceDictionary Library => _icons ??= new ResourceDictionary
    {
        Source = new Uri("pack://application:,,,/MeghUI;component/Themes/Icons.xaml", UriKind.Absolute),
    };

    /// <summary>Every icon name, sorted ("activity", "alert", ...).</summary>
    public static IReadOnlyList<string> Names =>
        Library.Keys.OfType<string>().Select(k => k[5..]).OrderBy(k => k, StringComparer.Ordinal).ToList();

    /// <summary>The geometry for an icon name, or null if the kit has no such icon.</summary>
    public static Geometry? Find(string? name) =>
        string.IsNullOrEmpty(name) ? null : Library["Icon." + name] as Geometry;

    public static readonly DependencyProperty GlyphProperty = DependencyProperty.Register(
        nameof(Glyph), typeof(string), typeof(Icon),
        new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.AffectsRender));

    public static readonly DependencyProperty DataProperty = DependencyProperty.Register(
        nameof(Data), typeof(Geometry), typeof(Icon),
        new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.AffectsRender));

    public static readonly DependencyProperty SizeProperty = DependencyProperty.Register(
        nameof(Size), typeof(double), typeof(Icon),
        new FrameworkPropertyMetadata(16.0, FrameworkPropertyMetadataOptions.AffectsMeasure | FrameworkPropertyMetadataOptions.AffectsRender));

    public static readonly DependencyProperty StrokeThicknessProperty = DependencyProperty.Register(
        nameof(StrokeThickness), typeof(double), typeof(Icon),
        new FrameworkPropertyMetadata(2.0, FrameworkPropertyMetadataOptions.AffectsRender));

    /// <summary>Inherited, like text colour: an icon in a button takes the button's foreground.</summary>
    public static readonly DependencyProperty ForegroundProperty = TextElement.ForegroundProperty.AddOwner(
        typeof(Icon),
        new FrameworkPropertyMetadata(Brushes.Gray, FrameworkPropertyMetadataOptions.Inherits | FrameworkPropertyMetadataOptions.AffectsRender));

    static Icon()
    {
        SnapsToDevicePixelsProperty.OverrideMetadata(typeof(Icon), new FrameworkPropertyMetadata(false));
        FocusableProperty.OverrideMetadata(typeof(Icon), new FrameworkPropertyMetadata(false));
    }

    /// <summary>Icon name from the kit, e.g. "users" for i-users.</summary>
    public string? Glyph { get => (string?)GetValue(GlyphProperty); set => SetValue(GlyphProperty, value); }

    /// <summary>A geometry in a 24x24 box, used instead of <see cref="Glyph"/> for your own icon.</summary>
    public Geometry? Data { get => (Geometry?)GetValue(DataProperty); set => SetValue(DataProperty, value); }

    /// <summary>Width and height in device-independent pixels. Default 16.</summary>
    public double Size { get => (double)GetValue(SizeProperty); set => SetValue(SizeProperty, value); }

    /// <summary>Stroke width in the 24x24 box. Default 2, as in the HTML kit.</summary>
    public double StrokeThickness { get => (double)GetValue(StrokeThicknessProperty); set => SetValue(StrokeThicknessProperty, value); }

    public Brush Foreground { get => (Brush)GetValue(ForegroundProperty); set => SetValue(ForegroundProperty, value); }

    protected override System.Windows.Size MeasureOverride(System.Windows.Size availableSize) => new(Size, Size);

    protected override void OnRender(DrawingContext dc)
    {
        var geometry = Data ?? Find(Glyph);
        if (geometry is null || Size <= 0) return;
        var pen = new Pen(Foreground, StrokeThickness)
        {
            StartLineCap = PenLineCap.Round, EndLineCap = PenLineCap.Round,
            DashCap = PenLineCap.Round, LineJoin = PenLineJoin.Round,
        };
        dc.PushTransform(new ScaleTransform(Size / 24, Size / 24));
        dc.DrawGeometry(null, pen, geometry);
        dc.Pop();
    }
}
