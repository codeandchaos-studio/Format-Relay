// Detects whether the current process has a Windows app package identity (MSIX / Microsoft Store).

using System.Runtime.Versioning;

namespace FormatRelay.Platform.Windows;

/// <summary>Inspects the Windows package identity of the running process.</summary>
public static class StorePackage
{
    /// <summary>
    /// Returns <c>true</c> when running inside a packaged MSIX container (such as a Microsoft Store installation),
    /// where external self-updating must be disabled in favor of Store-managed updates.
    /// </summary>
    public static bool IsPackaged()
    {
        if (!OperatingSystem.IsWindows())
            return false;

        return ProbeWindowsPackageIdentity();
    }

    [SupportedOSPlatform("windows")]
    private static unsafe bool ProbeWindowsPackageIdentity()
    {
        try
        {
            uint length = 0;
            var rc = NativeMethods.GetCurrentPackageFullName(ref length, null);
            return rc is NativeMethods.ERROR_SUCCESS or NativeMethods.ERROR_INSUFFICIENT_BUFFER;
        }
        catch (EntryPointNotFoundException)
        {
            return false;
        }
        catch (DllNotFoundException)
        {
            return false;
        }
    }
}
