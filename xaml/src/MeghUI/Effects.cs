using System.Globalization;
using System.Windows.Data;
using System.Windows.Media;

namespace MeghUI;

/// <summary>
/// DropShadowEffect draws its Color fully opaque whatever the colour's alpha, so a translucent glow brush
/// (Megh.Glow, Megh.DangerBorder…) would come out at full strength. Bind the effect's Opacity through
/// <see cref="Opacity"/> to carry the brush's alpha (and the brush's own Opacity) over:
/// <c>Opacity="{Binding (megh:Ui.Glow), RelativeSource={RelativeSource TemplatedParent}, Converter={x:Static megh:EffectAlpha.Opacity}}"</c>.
/// ConverterParameter, if given, is a further factor (e.g. 0.6).
/// </summary>
public static class EffectAlpha
{
    public static readonly IValueConverter Opacity = new OpacityConverter();

    private sealed class OpacityConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            var factor = parameter switch
            {
                double d => d,
                string s when double.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out var d) => d,
                _ => 1.0,
            };
            return value is SolidColorBrush b ? b.Color.A / 255.0 * b.Opacity * factor : factor;
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture) => Binding.DoNothing;
    }
}
