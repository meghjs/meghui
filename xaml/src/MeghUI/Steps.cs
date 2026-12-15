using System.Windows;
using System.Windows.Controls;

namespace MeghUI;

public enum StepState { Upcoming, Active, Done }

/// <summary>
/// Numbered progress through a flow (like &lt;ol class="steps"&gt;).
/// Steps before <see cref="Current"/> are done (✓), Current is active, the rest are upcoming.
/// <code>&lt;megh:Steps Current="1"&gt;&lt;sys:String&gt;Account&lt;/sys:String&gt;…&lt;/megh:Steps&gt;</code>
/// or <c>ItemsSource="{Binding StepNames}"</c>.
/// </summary>
public class Steps : ItemsControl
{
    public static readonly DependencyProperty CurrentProperty = DependencyProperty.Register(
        nameof(Current), typeof(int), typeof(Steps), new PropertyMetadata(0, (d, _) => ((Steps)d).Sync()));

    /// <summary>Index of the active step, from 0. Set it to the count to mark every step done.</summary>
    public int Current { get => (int)GetValue(CurrentProperty); set => SetValue(CurrentProperty, value); }

    static Steps()
    {
        FocusableProperty.OverrideMetadata(typeof(Steps), new FrameworkPropertyMetadata(false));
    }

    protected override bool IsItemItsOwnContainerOverride(object item) => item is StepItem;
    protected override DependencyObject GetContainerForItemOverride() => new StepItem();

    protected override void PrepareContainerForItemOverride(DependencyObject element, object item)
    {
        base.PrepareContainerForItemOverride(element, item);
        Dispatcher.BeginInvoke(Sync);
    }

    protected override void OnItemsChanged(System.Collections.Specialized.NotifyCollectionChangedEventArgs e)
    {
        base.OnItemsChanged(e);
        Dispatcher.BeginInvoke(Sync);
    }

    private void Sync()
    {
        for (var i = 0; i < Items.Count; i++)
        {
            if (ItemContainerGenerator.ContainerFromIndex(i) is not StepItem s) continue;
            s.SetValue(StepItem.NumberKey, i + 1);
            s.SetValue(StepItem.StateKey, i < Current ? StepState.Done : i == Current ? StepState.Active : StepState.Upcoming);
            s.SetValue(StepItem.IsFirstKey, i == 0);
            s.SetValue(StepItem.IsLastKey, i == Items.Count - 1);
            // the line into a step lights up once the step before it is done
            s.SetValue(StepItem.LeftLitKey, i > 0 && i <= Current);
            s.SetValue(StepItem.RightLitKey, i < Current);
        }
    }
}

/// <summary>One step. The <see cref="Steps"/> control sets its number and state.</summary>
public class StepItem : ContentControl
{
    internal static readonly DependencyPropertyKey NumberKey = DependencyProperty.RegisterReadOnly(nameof(Number), typeof(int), typeof(StepItem), new PropertyMetadata(1));
    internal static readonly DependencyPropertyKey StateKey = DependencyProperty.RegisterReadOnly(nameof(State), typeof(StepState), typeof(StepItem), new PropertyMetadata(StepState.Upcoming));
    internal static readonly DependencyPropertyKey IsFirstKey = DependencyProperty.RegisterReadOnly(nameof(IsFirst), typeof(bool), typeof(StepItem), new PropertyMetadata(false));
    internal static readonly DependencyPropertyKey IsLastKey = DependencyProperty.RegisterReadOnly(nameof(IsLast), typeof(bool), typeof(StepItem), new PropertyMetadata(false));
    internal static readonly DependencyPropertyKey LeftLitKey = DependencyProperty.RegisterReadOnly(nameof(LeftLit), typeof(bool), typeof(StepItem), new PropertyMetadata(false));
    internal static readonly DependencyPropertyKey RightLitKey = DependencyProperty.RegisterReadOnly(nameof(RightLit), typeof(bool), typeof(StepItem), new PropertyMetadata(false));

    public static readonly DependencyProperty NumberProperty = NumberKey.DependencyProperty;
    public static readonly DependencyProperty StateProperty = StateKey.DependencyProperty;
    public static readonly DependencyProperty IsFirstProperty = IsFirstKey.DependencyProperty;
    public static readonly DependencyProperty IsLastProperty = IsLastKey.DependencyProperty;
    public static readonly DependencyProperty LeftLitProperty = LeftLitKey.DependencyProperty;
    public static readonly DependencyProperty RightLitProperty = RightLitKey.DependencyProperty;

    static StepItem()
    {
        FocusableProperty.OverrideMetadata(typeof(StepItem), new FrameworkPropertyMetadata(false));
    }

    public int Number => (int)GetValue(NumberProperty);
    public StepState State => (StepState)GetValue(StateProperty);
    public bool IsFirst => (bool)GetValue(IsFirstProperty);
    public bool IsLast => (bool)GetValue(IsLastProperty);
    public bool LeftLit => (bool)GetValue(LeftLitProperty);
    public bool RightLit => (bool)GetValue(RightLitProperty);
}

public enum TimelineTone { Default, Success, Danger, Muted }

/// <summary>
/// A vertical list of events on a glowing rail (like &lt;ul class="timeline"&gt;).
/// <code>
/// &lt;megh:Timeline&gt;
///   &lt;megh:TimelineItem Header="09:14" Tone="Success"&gt;Deployed shop-events&lt;/megh:TimelineItem&gt;
/// &lt;/megh:Timeline&gt;
/// </code>
/// Header is the small time line above the content.
/// </summary>
public class Timeline : ItemsControl
{
    static Timeline()
    {
        FocusableProperty.OverrideMetadata(typeof(Timeline), new FrameworkPropertyMetadata(false));
    }

    protected override bool IsItemItsOwnContainerOverride(object item) => item is TimelineItem;
    protected override DependencyObject GetContainerForItemOverride() => new TimelineItem();
}

/// <summary>One event on a <see cref="Timeline"/>.</summary>
public class TimelineItem : HeaderedContentControl
{
    public static readonly DependencyProperty ToneProperty = DependencyProperty.Register(
        nameof(Tone), typeof(TimelineTone), typeof(TimelineItem), new PropertyMetadata(TimelineTone.Default));

    static TimelineItem()
    {
        FocusableProperty.OverrideMetadata(typeof(TimelineItem), new FrameworkPropertyMetadata(false));
    }

    /// <summary>Dot colour: Default (blue glow), Success, Danger or Muted.</summary>
    public TimelineTone Tone { get => (TimelineTone)GetValue(ToneProperty); set => SetValue(ToneProperty, value); }
}
