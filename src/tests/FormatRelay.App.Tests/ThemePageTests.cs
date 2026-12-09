using Avalonia;
using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Controls.Primitives;
using Avalonia.Headless;
using Avalonia.Headless.XUnit;
using Avalonia.Input;
using Avalonia.Media;
using Avalonia.VisualTree;
using FormatRelay.App.Services;
using FormatRelay.App.ViewModels.Pages;
using FormatRelay.App.Views.Pages;
using FormatRelay.Core.Localization;
using FormatRelay.Core.Platform;
using FormatRelay.Core.Settings;

namespace FormatRelay.App.Tests;

public class ThemePageTests
{
    [AvaloniaTheory]
    [InlineData("en", ThemeMode.Light)]
    [InlineData("en", ThemeMode.Dark)]
    [InlineData("ar", ThemeMode.Light)]
    [InlineData("ar", ThemeMode.Dark)]
    public void Ergonomics_controls_persist_while_brand_palette_stays_locked(string language, ThemeMode mode)
    {
        TestServices.EnsureInitialized(language);
        var directory = Directory.CreateTempSubdirectory("format-relay-theme-").FullName;
        var store = new UserDataStore(directory);
        store.Load();
        store.Settings.Theme.Mode = mode;
        store.Settings.Theme.Style = ThemeStyle.MaterialYou;
        store.Settings.Theme.Accent = "#6366F1";
        AppHost.Get<ThemeService>().Apply(store.Settings.Theme, language);
        Assert.Equal(ThemeMode.Light, store.Settings.Theme.Mode);
        Assert.Equal(ThemeStyle.Soft, store.Settings.Theme.Style);
        Assert.Equal("#EA4122", store.Settings.Theme.Accent);

        var vm = new ThemePageViewModel(store, AppHost.Get<ILocalizer>(), AppHost.Get<IPlatformServices>());
        var page = new ThemePage { DataContext = vm };
        var window = new Window { Content = page, Width = 940, Height = 700 };
        try
        {
            window.Show();
            RenderTests.Pump();
            Assert.Null(page.FindControl<ColorPicker>("AccentPicker"));
            Assert.Null(page.FindControl<ListBox>("AccentSwatches"));
            var donutOpacity = page.FindControl<Slider>("DonutOpacitySlider")!;
            Assert.NotNull(donutOpacity);

            vm.CornerRadius = 18;
            vm.DonutOpacity = 80;
            vm.ReduceMotion = true;
            RenderTests.Pump();

            var restored = new UserDataStore(directory);
            restored.Load();
            Assert.Equal(18, restored.Settings.Theme.CornerRadius);
            Assert.Equal(0.8, restored.Settings.Donut.Opacity, 2);
            Assert.True(restored.Settings.Theme.ReduceMotion);
            Assert.Equal("#EA4122", restored.Settings.Theme.Accent);
        }
        finally
        {
            window.Close();
            TestServices.EnsureInitialized("en");
            Directory.Delete(directory, true);
        }
    }

    [AvaloniaFact]
    public void Preview_toggle_is_interactive_but_does_not_change_settings()
    {
        TestServices.EnsureInitialized();
        var directory = Directory.CreateTempSubdirectory("format-relay-theme-preview-").FullName;
        var store = new UserDataStore(directory);
        store.Load();
        AppHost.Get<ThemeService>().Apply(store.Settings.Theme, "en");
        var vm = new ThemePageViewModel(store, AppHost.Get<ILocalizer>(), AppHost.Get<IPlatformServices>());
        var page = new ThemePage { DataContext = vm };
        var window = new Window { Content = page, Width = 940, Height = 700 };

        try
        {
            window.Show();
            RenderTests.Pump();

            var toggle = page.FindControl<ToggleSwitch>("PreviewToggle")!;
            Assert.NotNull(toggle);
            Assert.False(toggle.IsChecked);
            Assert.Contains("sample", AutomationProperties.GetName(toggle) ?? string.Empty, StringComparison.OrdinalIgnoreCase);

            var settingsBefore = System.Text.Json.JsonSerializer.Serialize(store.Settings);
            var point = toggle.TranslatePoint(
                new Point(toggle.Bounds.Width / 2, toggle.Bounds.Height / 2), window)!.Value;
            window.MouseDown(point, MouseButton.Left);
            window.MouseUp(point, MouseButton.Left);
            RenderTests.Pump();

            Assert.True(toggle.IsChecked);
            Assert.Equal(settingsBefore, System.Text.Json.JsonSerializer.Serialize(store.Settings));

            Assert.True(toggle.Focus());
            window.KeyPress(Key.Space, RawInputModifiers.None, PhysicalKey.Space, " ");
            window.KeyRelease(Key.Space, RawInputModifiers.None, PhysicalKey.Space, " ");
            RenderTests.Pump();

            Assert.False(toggle.IsChecked);
            Assert.Equal(settingsBefore, System.Text.Json.JsonSerializer.Serialize(store.Settings));

            foreach (var name in new[] { "PreviewPrimaryButton", "PreviewSecondaryButton" })
            {
                var button = page.FindControl<Button>(name)!;
                Assert.NotNull(button);
                Assert.False(button.Focusable);
                Assert.False(button.IsTabStop);
            }
        }
        finally
        {
            window.Close();
            TestServices.EnsureInitialized("en");
            Directory.Delete(directory, true);
        }
    }

}
