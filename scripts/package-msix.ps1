<#
.SYNOPSIS
  Builds the unsigned Microsoft Store MSIX package FormatRelay-Store-<version>.msix.

.DESCRIPTION
  Publishes FormatRelay.App and FormatRelay.Cli (win-x64, self-contained, ReadyToRun) with
  -p:FormatRelayStore=true so Store-packaged builds disable external .exe self-updating, bundles
  the small offline engines (rhwp, 7zip) and Visual C++ runtime DLLs, generates crisp Store
  tile PNGs (150x150, 44x44, 50x50, 310x150) from the Warm Cream & Flame app icon, writes a
  Partner Center AppxManifest.xml (Identity Name=CODECHAOS.FormatRelay, PublisherDisplayName=CODE & CHAOS),
  and packs an unsigned .msix using Windows SDK MakeAppx.exe (/o) when present (falling back
  to Windows AppxPackaging.dll via scripts/pack-msix.cs locally if the SDK is not installed).
#>
[CmdletBinding()]
param(
    [string]$Version,
    [string]$PublishDir,
    [string]$OutputDir,
    [string]$IdentityName = 'CODECHAOS.FormatRelay',
    [string]$Publisher = 'CN=1DEED09E-DE2B-4E04-B950-82B3ED197305',
    [string]$PublisherDisplayName = 'CODE & CHAOS'
)

$ErrorActionPreference = 'Stop'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$srcRoot = Join-Path $repoRoot 'src'
if (-not $OutputDir) {
    $OutputDir = Join-Path $repoRoot 'dist\release\windows'
}

$dotnetExe = Join-Path $env:USERPROFILE '.dotnet\dotnet.exe'
if (-not (Test-Path $dotnetExe)) {
    $cmd = Get-Command dotnet -ErrorAction SilentlyContinue
    if (-not $cmd) { throw 'dotnet CLI not found.' }
    $dotnetExe = $cmd.Source
}

function Invoke-Checked([string]$label, [scriptblock]$command) {
    & $command
    if ($LASTEXITCODE -ne 0) {
        throw "$label failed with exit code $LASTEXITCODE"
    }
}

function Resolve-MakeAppx {
    $inPath = Get-Command makeappx.exe -ErrorAction SilentlyContinue
    if ($inPath) { return $inPath.Source }

    $kitsBin = Join-Path ${env:ProgramFiles(x86)} 'Windows Kits\10\bin'
    if (Test-Path $kitsBin) {
        $candidate = Get-ChildItem $kitsBin -Filter 'makeappx.exe' -Recurse -ErrorAction SilentlyContinue |
            Where-Object { $_.DirectoryName -match '\\x64$' } |
            Sort-Object FullName -Descending |
            Select-Object -First 1
        if ($candidate) { return $candidate.FullName }
    }
    return $null
}

if (-not $Version) {
    $propsPath = Join-Path $srcRoot 'Directory.Build.props'
    $Version = ([xml](Get-Content $propsPath -Raw)).Project.PropertyGroup.Version | Where-Object { $_ } | Select-Object -First 1
}
$baseVersion = ($Version -split '[-+]')[0].Trim()
$parts = $baseVersion.Split('.')
if ($parts.Count -lt 3) {
    $parts = @($parts + @('0', '0', '0'))[0..2]
}
$msixVersion = "$($parts[0]).$($parts[1]).$($parts[2]).0"

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$OutputDir = (Resolve-Path $OutputDir).Path

$stagingDir = Join-Path $repoRoot 'scratch\msix-staging'
if (Test-Path $stagingDir) {
    Remove-Item $stagingDir -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $stagingDir | Out-Null

if ($PublishDir) {
    $resolvedPublish = (Resolve-Path $PublishDir).Path
    Write-Host "Copying prebuilt publish folder $resolvedPublish -> $stagingDir"
    Copy-Item (Join-Path $resolvedPublish '*') $stagingDir -Recurse -Force
}
else {
    Write-Host "Publishing FormatRelay.App (Store + Release, win-x64, v$baseVersion)..."
    Invoke-Checked 'dotnet publish FormatRelay.App' {
        & $dotnetExe publish (Join-Path $srcRoot 'src\FormatRelay.App\FormatRelay.App.csproj') `
            -c Release -r win-x64 --self-contained true `
            "-p:Version=$baseVersion" -p:PublishReadyToRun=true -p:FormatRelayRelease=true -p:FormatRelayStore=true `
            -o $stagingDir
    }

    Write-Host "Publishing FormatRelay.Cli (win-x64, v$baseVersion)..."
    Invoke-Checked 'dotnet publish FormatRelay.Cli' {
        & $dotnetExe publish (Join-Path $srcRoot 'src\FormatRelay.Cli\FormatRelay.Cli.csproj') `
            -c Release -r win-x64 --self-contained true `
            "-p:Version=$baseVersion" -p:PublishReadyToRun=true -p:FormatRelayRelease=true -p:FormatRelayStore=true `
            -o $stagingDir
    }

    Get-ChildItem $stagingDir -Filter 'lib*.pdb' -ErrorAction SilentlyContinue | Remove-Item -Force
    New-Item -ItemType Directory -Force -Path (Join-Path $stagingDir 'cli') | Out-Null
    Set-Content -Path (Join-Path $stagingDir 'cli\formatrelay.cmd') -Value '@"%~dp0..\formatrelay-cli.exe" %*' -Encoding ascii

    Write-Host "Bundling rhwp, 7-Zip, and Visual C++ runtime..."
    & (Join-Path $srcRoot 'build\fetch-engines.ps1') `
        -Runtime win-x64 -Only rhwp, 7zip `
        -Destination (Join-Path $stagingDir 'engines') `
        -RuntimeTo $stagingDir
}

# Store packages must never contain external installer or uninstaller executables.
foreach ($removeFile in 'uninstall.exe', 'uninstall.json', 'unins000.exe') {
    $candidate = Join-Path $stagingDir $removeFile
    if (Test-Path $candidate) { Remove-Item $candidate -Force }
}

if (-not (Test-Path (Join-Path $stagingDir 'FormatRelay.exe'))) {
    throw "FormatRelay.exe not found in $stagingDir"
}

# Generate Store tile PNGs cleanly from the transparent FR brand mark on Warm Cream (#F4EEE0).
$assetsDir = Join-Path $stagingDir 'Assets'
New-Item -ItemType Directory -Force -Path $assetsDir | Out-Null

$markIcon = Join-Path $repoRoot 'assets\brand\format-relay-mark-transparent.png'
if (-not (Test-Path $markIcon)) {
    $markIcon = Join-Path $repoRoot 'assets\brand\format-relay-app-icon-1024.png'
}
$appIcon = Join-Path $repoRoot 'assets\brand\format-relay-app-icon-1024.png'
if (-not (Test-Path $appIcon)) {
    $appIcon = $markIcon
}

$tileHelper = Join-Path $repoRoot 'scratch\render-msix-tiles.ps1'
@'
param(
    [string]$AppIconPath,
    [string]$MarkIconPath,
    [string]$OutDir
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

function Render-Tile([int]$width, [int]$height, [string]$srcPath, [string]$destPath, [bool]$wide) {
    $bmp = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

    $cream = [System.Drawing.Color]::FromArgb(255, 244, 238, 224) # #F4EEE0
    $g.Clear($cream)

    $img = [System.Drawing.Image]::FromFile($srcPath)
    if ($wide) {
        $padY = [int][Math]::Round($height * 0.14)
        $markSize = $height - ($padY * 2)
        $x = [int][Math]::Round(($width - $markSize) / 2.0)
        $g.DrawImage($img, $x, $padY, $markSize, $markSize)
        # Subtle Flame Red-Orange accent bar along the bottom edge (#EA4122).
        $accentBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 234, 65, 34))
        $g.FillRectangle($accentBrush, 0, $height - 5, $width, 5)
        $accentBrush.Dispose()
    }
    else {
        $g.DrawImage($img, 0, 0, $width, $height)
    }

    $img.Dispose()
    $g.Dispose()
    $bmp.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
}

Render-Tile 150 150 $AppIconPath (Join-Path $OutDir 'Square150x150Logo.png') $false
Render-Tile 44 44 $AppIconPath (Join-Path $OutDir 'Square44x44Logo.png') $false
Render-Tile 50 50 $AppIconPath (Join-Path $OutDir 'StoreLogo.png') $false
Render-Tile 310 150 $MarkIconPath (Join-Path $OutDir 'Wide310x150Logo.png') $true
'@ | Set-Content -Path $tileHelper -Encoding utf8

Write-Host 'Generating Microsoft Store tile PNGs (150x150, 44x44, 50x50, 310x150)...'
& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $tileHelper -AppIconPath $appIcon -MarkIconPath $markIcon -OutDir $assetsDir
if ($LASTEXITCODE -ne 0) {
    throw "Store tile rendering failed with exit code $LASTEXITCODE"
}

$escapedPublisherDisplay = [System.Security.SecurityElement]::Escape($PublisherDisplayName)
$escapedIdentityName = [System.Security.SecurityElement]::Escape($IdentityName)
$escapedPublisher = [System.Security.SecurityElement]::Escape($Publisher)

$manifestXml = @"
<?xml version="1.0" encoding="utf-8"?>
<Package
  xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
  xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
  xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
  IgnorableNamespaces="uap rescap">

  <Identity
    Name="$escapedIdentityName"
    Publisher="$escapedPublisher"
    Version="$msixVersion"
    ProcessorArchitecture="x64" />

  <Properties>
    <DisplayName>Format Relay</DisplayName>
    <PublisherDisplayName>$escapedPublisherDisplay</PublisherDisplayName>
    <Logo>Assets\StoreLogo.png</Logo>
  </Properties>

  <Dependencies>
    <TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.17763.0" MaxVersionTested="10.0.26100.0" />
  </Dependencies>

  <Resources>
    <Resource Language="en-us" />
  </Resources>

  <Applications>
    <Application
      Id="FormatRelay"
      Executable="FormatRelay.exe"
      EntryPoint="Windows.FullTrustApplication">
      <uap:VisualElements
        DisplayName="Format Relay"
        Description="Local-first file converter with a cursor-driven Format Wheel, Watch Folders, and built-in media and PDF editors."
        BackgroundColor="#F4EEE0"
        Square150x150Logo="Assets\Square150x150Logo.png"
        Square44x44Logo="Assets\Square44x44Logo.png">
        <uap:DefaultTile Wide310x150Logo="Assets\Wide310x150Logo.png" />
      </uap:VisualElements>
    </Application>
  </Applications>

  <Capabilities>
    <rescap:Capability Name="runFullTrust" />
  </Capabilities>
</Package>
"@

$manifestPath = Join-Path $stagingDir 'AppxManifest.xml'
[System.IO.File]::WriteAllText($manifestPath, $manifestXml, [System.Text.UTF8Encoding]::new($false))

$msixName = "FormatRelay-Store-$baseVersion.msix"
$msixPath = Join-Path $OutputDir $msixName
if (Test-Path $msixPath) {
    Remove-Item $msixPath -Force
}

$makeAppx = Resolve-MakeAppx
if ($makeAppx) {
    Write-Host "Packing unsigned MSIX with Windows SDK MakeAppx.exe: $makeAppx"
    Invoke-Checked 'MakeAppx.exe pack' {
        & $makeAppx pack /d $stagingDir /p $msixPath /o
    }
}
else {
    Write-Host 'Windows SDK MakeAppx.exe not found locally; packing unsigned MSIX via AppxPackaging.dll (scripts/pack-msix.cs)...'
    Invoke-Checked 'scripts/pack-msix.cs' {
        & $dotnetExe run --no-cache (Join-Path $PSScriptRoot 'pack-msix.cs') -- $stagingDir $msixPath
    }
}

if (-not (Test-Path $msixPath)) {
    throw "MSIX output was not created at $msixPath"
}

$item = Get-Item $msixPath
Write-Host "`n[MSIX READY] $($item.FullName) ($($item.Length) bytes, Manifest Version $msixVersion)"
Get-ChildItem $assetsDir -Filter '*.png' | Select-Object Name, Length | Format-Table -AutoSize
