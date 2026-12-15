// Builds src/MeghUI/Themes/Dark.xaml and Light.xaml from one token table, so
// both themes always have the same keys. Values follow the tokens at the top of
// ../html/megh-ui-future.css. Run after changing a token:  node build-themes.mjs
//
// Every token X gives a Color "Megh.X.Color" and a SolidColorBrush "Megh.X".
// Controls use them with {DynamicResource}, so switching theme repaints the app.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "src", "MeghUI", "Themes");

// rgba() -> WPF #AARRGGBB
const hex2 = (v) => Math.round(v).toString(16).padStart(2, "0").toUpperCase();
const rgba = (r, g, b, a = 1) => `#${hex2(a * 255)}${hex2(r)}${hex2(g)}${hex2(b)}`;
const hex = (h, a = 1) => rgba(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), a);

// Brand colours: the same in both themes.
const brand = {
  Blue900: hex("#013f80"), Blue700: hex("#016ad3"), Blue500: hex("#0183ef"), Blue300: hex("#3ab3f4"),
  Cyan: hex("#5fd4ff"), Red: hex("#e40205"), RedGlow: hex("#ff2d4a"), Green: hex("#19e3a6"), Amber: hex("#ffb547"),
  White: hex("#ffffff"), Ink: hex("#050b14"), InkText: hex("#eaf6ff"),
};

// [dark, light]
const tokens = {
  Bg: [hex("#040a13"), hex("#eef4fa")],
  BgGrid: [rgba(58, 179, 244, .06), rgba(1, 106, 211, .06)],
  BgGlow1: [rgba(1, 131, 239, .22), rgba(58, 179, 244, .30)],
  BgGlow2: [rgba(228, 2, 5, .10), rgba(228, 2, 5, .06)],
  Header: [rgba(5, 12, 22, .72), rgba(255, 255, 255, .82)],
  HeaderText: [hex("#eaf6ff"), hex("#06121f")],
  HeaderMuted: [hex("#7f9bb5"), hex("#556b84")],
  HeaderBrand: [hex("#5fd4ff"), hex("#0160c0")],
  HeaderHover: [rgba(58, 179, 244, .08), rgba(1, 131, 239, .07)],
  HeaderHoverBorder: [rgba(95, 212, 255, .45), rgba(1, 106, 211, .22)],
  HeaderInputBg: [rgba(3, 9, 17, .6), rgba(1, 106, 211, .045)],
  HeaderInputBorder: [rgba(95, 212, 255, .3), rgba(1, 106, 211, .22)],
  Surface: [rgba(14, 26, 42, .62), rgba(255, 255, 255, .72)],
  SurfaceSolid: [hex("#0c1726"), hex("#ffffff")],
  Surface2: [rgba(58, 179, 244, .05), rgba(1, 106, 211, .045)],
  Overlay: [rgba(8, 18, 32, .96), rgba(255, 255, 255, .98)],
  OverlayBorder: [rgba(95, 212, 255, .32), rgba(1, 106, 211, .22)],
  Backdrop: [rgba(2, 6, 12, .72), rgba(6, 18, 31, .38)],
  Border: [rgba(58, 179, 244, .18), rgba(1, 106, 211, .15)],
  BorderStrong: [rgba(58, 179, 244, .32), rgba(1, 106, 211, .3)],
  Text: [hex("#c6d6e6"), hex("#22344b")],
  TextStrong: [hex("#f2f9ff"), hex("#06121f")],
  Muted: [hex("#7f9bb5"), hex("#556b84")],
  Hover: [rgba(58, 179, 244, .08), rgba(1, 131, 239, .07)],
  Link: [hex("#5fd4ff"), hex("#0160c0")],
  LinkHover: [hex("#ff2d4a"), hex("#e40205")],
  InputBg: [rgba(3, 9, 17, .7), rgba(255, 255, 255, .92)],
  Accent: [hex("#5fd4ff"), hex("#0160c0")],
  Tint: [rgba(58, 179, 244, .1), rgba(1, 131, 239, .08)],
  TintStrong: [rgba(58, 179, 244, .2), rgba(1, 131, 239, .15)],
  TintBorder: [rgba(95, 212, 255, .42), rgba(1, 106, 211, .32)],
  Info: [hex("#3ab3f4"), hex("#0167c6")],
  Success: [hex("#19e3a6"), hex("#04795a")],
  SuccessTint: [rgba(25, 227, 166, .09), rgba(4, 121, 90, .08)],
  SuccessBorder: [rgba(25, 227, 166, .4), rgba(4, 121, 90, .32)],
  Warning: [hex("#ffb547"), hex("#9a5800")],
  WarningTint: [rgba(255, 181, 71, .09), rgba(199, 119, 0, .09)],
  WarningBorder: [rgba(255, 181, 71, .4), rgba(199, 119, 0, .35)],
  Danger: [hex("#ff2d4a"), hex("#c40004")],
  DangerTint: [rgba(255, 45, 74, .1), rgba(228, 2, 5, .07)],
  DangerBorder: [rgba(255, 45, 74, .42), rgba(228, 2, 5, .32)],
  Skeleton: [rgba(58, 179, 244, .08), rgba(1, 106, 211, .11)],
  Selection: [rgba(58, 179, 244, .35), rgba(1, 131, 239, .25)],
  FocusBorder: [hex("#3ab3f4"), hex("#0183ef")],
  FocusRing: [rgba(58, 179, 244, .28), rgba(1, 131, 239, .22)],
  Glow: [rgba(58, 179, 244, .6), rgba(1, 131, 239, .35)],
  Shadow: [rgba(0, 0, 0, .55), rgba(1, 63, 128, .13)],
  ScrollThumb: [rgba(58, 179, 244, .45), rgba(1, 106, 211, .35)],
  ScrollThumbHover: [hex("#3ab3f4"), hex("#0183ef")],
};

// Tokens used as a DropShadowEffect colour. The effect draws the colour opaque whatever its alpha, so a
// shadow of rgba(1, 63, 128, .13) came out solid navy. Templates use Megh.X.EffectColor + Megh.X.Opacity.
const effectTokens = ["Shadow", "Glow"];

// Gradient brushes: [key, start, end, stops(theme index) => [[offset, color]...]]
const diag = ["0,0", "1,1"], horiz = ["0,0.5", "1,0.5"], vert = ["0.5,0", "0.5,1"];
const t = (k) => (i) => tokens[k][i];
const gradients = [
  ["Gradient", diag, () => [[0, brand.Blue700], [.45, brand.Blue500], [1, brand.Blue300]]],
  ["GradientHot", horiz, () => [[0, brand.Blue500], [.55, brand.Blue300], [1, brand.Cyan]]],
  ["GradientDanger", diag, () => [[0, hex("#b80104")], [.55, brand.Red], [1, brand.RedGlow]]],
  ["GradientSuccess", diag, () => [[0, hex("#067d62")], [1, hex("#0fbf8f")]]],
  ["ProgressRed", horiz, () => [[0, hex("#b80104")], [1, brand.RedGlow]]],
  ["ProgressGreen", horiz, () => [[0, hex("#067d62")], [1, brand.Green]]],
  ["Edge", diag, (i) => i === 0
    ? [[0, rgba(95, 212, 255, .55)], [.4, rgba(1, 106, 211, .15)], [.6, rgba(255, 255, 255, .04)], [1, rgba(58, 179, 244, .35)]]
    : [[0, rgba(58, 179, 244, .7)], [.45, rgba(255, 255, 255, .6)], [1, rgba(1, 106, 211, .3)]]],
  ["Beam", horiz, () => [[0, rgba(58, 179, 244, 0)], [.3, brand.Blue300], [.5, brand.Cyan], [.7, brand.Blue300], [1, rgba(58, 179, 244, 0)]]],
  ["SidebarActive", horiz, (i) => [[0, t("TintStrong")(i)], [1, rgba(0, 0, 0, 0)]]],
  ["RowHover", horiz, (i) => [[0, t("Tint")(i)], [.7, rgba(0, 0, 0, 0)]]],
  ["AlertInfoBg", horiz, (i) => [[0, t("TintStrong")(i)], [.6, t("Surface")(i)]]],
  ["AlertSuccessBg", horiz, (i) => [[0, t("SuccessTint")(i)], [.6, t("Surface")(i)]]],
  ["AlertWarningBg", horiz, (i) => [[0, t("WarningTint")(i)], [.6, t("Surface")(i)]]],
  ["AlertDangerBg", horiz, (i) => [[0, t("DangerTint")(i)], [.6, t("Surface")(i)]]],
  ["TimelineRail", vert, (i) => [[0, brand.Blue300], [1, t("Border")(i)]]],
];

function build(i, name) {
  const L = [];
  L.push(`<!-- GENERATED by build-themes.mjs: edit the token table there, not this file. -->`);
  L.push(`<!-- Megh UI, ${name} theme. -->`);
  L.push(`<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"`);
  L.push(`                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"`);
  L.push(`                    xmlns:sys="clr-namespace:System;assembly=mscorlib">`);
  L.push(`  <sys:String x:Key="Megh.ThemeName">${name}</sys:String>`);
  L.push(`  <sys:Double x:Key="Megh.BeamOpacity">${i === 0 ? 0.7 : 0.45}</sys:Double>`);
  L.push(`  <sys:Double x:Key="Megh.GlowBlur">${i === 0 ? 16 : 14}</sys:Double>`);
  L.push(``, `  <!-- brand: the same in both themes -->`);
  for (const [k, v] of Object.entries(brand)) L.push(`  <Color x:Key="Megh.${k}.Color">${v}</Color>`);
  for (const k of Object.keys(brand)) L.push(`  <SolidColorBrush x:Key="Megh.${k}" Color="{StaticResource Megh.${k}.Color}"/>`);
  L.push(``, `  <!-- semantic tokens -->`);
  for (const [k, v] of Object.entries(tokens)) L.push(`  <Color x:Key="Megh.${k}.Color">${v[i]}</Color>`);
  for (const k of Object.keys(tokens)) L.push(`  <SolidColorBrush x:Key="Megh.${k}" Color="{StaticResource Megh.${k}.Color}"/>`);
  L.push(``, `  <!-- for DropShadowEffect, which ignores a colour's alpha: the opaque colour + the alpha as Opacity -->`);
  for (const k of effectTokens) {
    const v = tokens[k][i];
    L.push(`  <Color x:Key="Megh.${k}.EffectColor">#FF${v.slice(3)}</Color>`);
    L.push(`  <sys:Double x:Key="Megh.${k}.Opacity">${+(parseInt(v.slice(1, 3), 16) / 255).toFixed(3)}</sys:Double>`);
  }
  L.push(``, `  <!-- gradients -->`);
  for (const [k, [s, e], stops] of gradients) {
    L.push(`  <LinearGradientBrush x:Key="Megh.${k}" StartPoint="${s}" EndPoint="${e}">`);
    for (const [o, c] of stops(i)) L.push(`    <GradientStop Offset="${o}" Color="${c}"/>`);
    L.push(`  </LinearGradientBrush>`);
  }
  L.push(`</ResourceDictionary>`, ``);
  return L.join("\n");
}

writeFileSync(join(dir, "Dark.xaml"), build(0, "Dark"));
writeFileSync(join(dir, "Light.xaml"), build(1, "Light"));
console.log(`Dark.xaml + Light.xaml written: ${Object.keys(brand).length + Object.keys(tokens).length} colours, ${gradients.length} gradients each`);
