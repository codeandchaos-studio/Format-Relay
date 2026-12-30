// Packs an entire staging directory into an unsigned .msix package using Windows' built-in
// AppxPackaging.dll (IAppxFactory / IAppxPackageWriter) when Windows SDK MakeAppx.exe is not installed locally.
// Validates AppxManifest.xml against the system APPX schema and writes AppxBlockMap.xml + [Content_Types].xml.
#:property AllowUnsafeBlocks=true
#:property PublishAot=false

using System.Runtime.InteropServices;

if (args.Length != 2)
{
    Console.Error.WriteLine("Usage: dotnet run scripts/pack-msix.cs -- <staging-dir> <output-msix>");
    return 2;
}

var stagingDir = Path.GetFullPath(args[0]);
var outputMsix = Path.GetFullPath(args[1]);
var manifestPath = Path.Combine(stagingDir, "AppxManifest.xml");

if (!Directory.Exists(stagingDir))
{
    Console.Error.WriteLine($"Staging directory not found: {stagingDir}");
    return 1;
}
if (!File.Exists(manifestPath))
{
    Console.Error.WriteLine($"AppxManifest.xml not found in {stagingDir}");
    return 1;
}

Directory.CreateDirectory(Path.GetDirectoryName(outputMsix)!);
if (File.Exists(outputMsix))
    File.Delete(outputMsix);

var payloadFiles = Directory.EnumerateFiles(stagingDir, "*", SearchOption.AllDirectories)
    .Where(f => !string.Equals(Path.GetFullPath(f), manifestPath, StringComparison.OrdinalIgnoreCase))
    .OrderBy(f => f, StringComparer.OrdinalIgnoreCase)
    .Select(f => (
        RelativePath: Path.GetRelativePath(stagingDir, f),
        FullPath: f,
        ContentType: ContentTypeFor(f)))
    .ToList();

Appx.Pack(outputMsix, manifestPath, payloadFiles);
Console.WriteLine($"Packed {payloadFiles.Count} files -> {outputMsix} ({new FileInfo(outputMsix).Length:N0} bytes)");
return 0;

static string ContentTypeFor(string path) => Path.GetExtension(path).ToLowerInvariant() switch
{
    ".png" => "image/png",
    ".jpg" or ".jpeg" => "image/jpeg",
    ".webp" => "image/webp",
    ".svg" => "image/svg+xml",
    ".ico" => "image/x-icon",
    ".xml" => "application/xml",
    ".json" => "application/json",
    ".txt" or ".md" or ".cmd" or ".ps1" => "text/plain",
    ".exe" or ".dll" => "application/x-msdownload",
    _ => "application/octet-stream",
};

internal static unsafe class Appx
{
    private static readonly Guid ClsidAppxFactory = new("5842a140-ff9f-4166-8f5c-62f5b7b0c781");
    private static readonly Guid IidAppxFactory = new("beb94909-e451-438b-b5a7-d79e767b75d8");
    private const uint ClsctxInprocServer = 1;
    private const uint CoinitMultithreaded = 0;
    private const int RpcEChangedMode = unchecked((int)0x80010106);
    private const uint StgmRead = 0, StgmWrite = 1, StgmShareDenyWrite = 0x20, StgmShareExclusive = 0x10, StgmCreate = 0x1000;
    private const int AppxCompressionNormal = 1;

    [StructLayout(LayoutKind.Sequential)]
    private struct PackageSettings
    {
        public int ForceZip32;
        public nint HashMethod;
    }

    public static void Pack(string packagePath, string manifestPath, IEnumerable<(string RelativePath, string FullPath, string ContentType)> payload)
    {
        var init = CoInitializeEx(0, CoinitMultithreaded);
        if (init != RpcEChangedMode && init < 0)
            Check(init, "CoInitializeEx");

        nint factory = 0, output = 0, hash = 0, writer = 0;
        try
        {
            var clsid = ClsidAppxFactory;
            var iid = IidAppxFactory;
            Check(CoCreateInstance(&clsid, 0, ClsctxInprocServer, &iid, out factory), "CoCreateInstance(AppxFactory)");
            Check(SHCreateStreamOnFileEx(packagePath, StgmCreate | StgmWrite | StgmShareExclusive, 0x80, 1, 0, out output), "Create " + packagePath);
            Check(CreateUri("http://www.w3.org/2001/04/xmlenc#sha256", 0, 0, out hash), "CreateUri");
            var settings = new PackageSettings { ForceZip32 = 1, HashMethod = hash };

            var create = (delegate* unmanaged[Stdcall]<nint, nint, PackageSettings*, nint*, int>)Slot(factory, 3);
            nint created;
            Check(create(factory, output, &settings, &created), "CreatePackageWriter");
            writer = created;

            var add = (delegate* unmanaged[Stdcall]<nint, char*, char*, int, nint, int>)Slot(writer, 3);
            foreach (var (relativePath, fullPath, contentType) in payload)
            {
                Check(SHCreateStreamOnFileEx(fullPath, StgmRead | StgmShareDenyWrite, 0, 0, 0, out var input), "Open " + relativePath);
                try
                {
                    fixed (char* n = relativePath)
                    fixed (char* t = contentType)
                        Check(add(writer, n, t, AppxCompressionNormal, input), "AddPayloadFile " + relativePath);
                }
                finally
                {
                    Release(input);
                }
            }

            Check(SHCreateStreamOnFileEx(manifestPath, StgmRead | StgmShareDenyWrite, 0, 0, 0, out var manifest), "Open AppxManifest.xml");
            try
            {
                var close = (delegate* unmanaged[Stdcall]<nint, nint, int>)Slot(writer, 4);
                Check(close(writer, manifest), "Close (manifest validation)");
            }
            finally
            {
                Release(manifest);
            }
        }
        finally
        {
            Release(writer);
            Release(hash);
            Release(output);
            Release(factory);
        }
    }

    private static nint Slot(nint instance, int index) => (*(nint**)instance)[index];

    private static void Release(nint instance)
    {
        if (instance != 0)
            ((delegate* unmanaged[Stdcall]<nint, uint>)Slot(instance, 2))(instance);
    }

    private static void Check(int hr, string what)
    {
        if (hr < 0)
            throw new InvalidOperationException($"{what} failed: 0x{hr:X8} {Marshal.GetExceptionForHR(hr)?.Message}");
    }

    [DllImport("ole32.dll")]
    private static extern int CoInitializeEx(nint reserved, uint coinit);

    [DllImport("ole32.dll")]
    private static extern int CoCreateInstance(Guid* clsid, nint outer, uint context, Guid* iid, out nint instance);

    [DllImport("shlwapi.dll", CharSet = CharSet.Unicode)]
    private static extern int SHCreateStreamOnFileEx(string file, uint mode, uint attributes, int create, nint template, out nint stream);

    [DllImport("urlmon.dll", CharSet = CharSet.Unicode)]
    private static extern int CreateUri(string uri, uint flags, nuint reserved, out nint result);
}
