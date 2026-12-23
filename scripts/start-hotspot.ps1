#Requires -Version 5.1
<#
  Host Peak Circuit Breakers from a Windows laptop over its Mobile Hotspot.

  Double-click Start-Peak-Hotspot.cmd in the project folder. The launcher:
    1. Checks Node.js, installs packages if needed, and builds the site.
    2. Makes sure the Team HQ sign-in codes exist in .env.
    3. Turns on Windows Mobile Hotspot, or opens Settings if Windows needs help.
    4. Adds a firewall rule for the hotspot subnet only.
    5. Runs the website, Team HQ, and uploads on this laptop.

  The server stops when you press Ctrl+C or close the window.
#>
[CmdletBinding()]
param(
    [ValidateRange(1, 65535)]
    [int]$Port = 3000
)

$ErrorActionPreference = "Stop"
$script:Root = Split-Path -Parent $PSScriptRoot
$script:NodePath = $null
$script:NpmPath = $null
$script:IsAdmin = $false
$script:KeepAwakeEnabled = $false
$script:HotspotSsid = $null
$script:HotspotPassword = $null

# --------------------------------------------------------------- small helpers

function Test-Administrator {
    $identity = [System.Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object System.Security.Principal.WindowsPrincipal($identity)
    return $principal.IsInRole([System.Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Read-DotEnv {
    param([string]$Path)

    $map = @{}
    if (-not (Test-Path -LiteralPath $Path)) {
        return $map
    }

    foreach ($line in [System.IO.File]::ReadAllLines($Path)) {
        $trimmed = $line.Trim()
        if (-not $trimmed -or $trimmed.StartsWith("#")) {
            continue
        }
        $index = $trimmed.IndexOf("=")
        if ($index -lt 1) {
            continue
        }
        $key = $trimmed.Substring(0, $index).Trim()
        $value = $trimmed.Substring($index + 1).Trim()
        if ($value.Length -ge 2) {
            $first = $value.Substring(0, 1)
            $last = $value.Substring($value.Length - 1, 1)
            if (($first -eq '"' -and $last -eq '"') -or ($first -eq "'" -and $last -eq "'")) {
                $value = $value.Substring(1, $value.Length - 2)
            }
        }
        $map[$key] = $value
    }
    return $map
}

function Test-ConfiguredValue {
    param([string]$Value)

    if ([string]::IsNullOrWhiteSpace($Value)) {
        return $false
    }
    if ($Value -match "^change-this-") {
        return $false
    }
    return $true
}

function ConvertTo-DotEnvValue {
    param([string]$Value)

    # Node's .env parser keeps the text inside quotes literally. Pick a quote
    # character that is not in the value, so spaces, #, $, and slashes survive.
    if ($Value.IndexOf("'") -lt 0) { return "'" + $Value + "'" }
    if ($Value.IndexOf('"') -lt 0) { return '"' + $Value + '"' }
    if ($Value.IndexOf('`') -lt 0) { return '`' + $Value + '`' }
    throw "A sign-in code contains too many quote characters to save automatically. Edit .env by hand, then run the launcher again."
}

function Save-DotEnvValues {
    param(
        [string]$Path,
        [System.Collections.IDictionary]$Values
    )

    if (Test-Path -LiteralPath $Path) {
        $lines = @([System.IO.File]::ReadAllLines($Path))
    } else {
        $lines = @("# Team HQ sign-in codes. Keep this file private.", "")
    }

    foreach ($key in @($Values.Keys)) {
        $newLine = "$key=" + (ConvertTo-DotEnvValue ([string]$Values[$key]))
        $found = $false
        for ($i = 0; $i -lt $lines.Count; $i++) {
            if ($lines[$i] -match ("^\s*" + [regex]::Escape($key) + "\s*=")) {
                $lines[$i] = $newLine
                $found = $true
                break
            }
        }
        if (-not $found) {
            $lines += $newLine
        }
    }

    $text = ($lines -join "`r`n") + "`r`n"
    [System.IO.File]::WriteAllText($Path, $text, [System.Text.UTF8Encoding]::new($false))
}

function Read-SecretValue {
    param([string]$Prompt)

    $secure = Read-Host -Prompt $Prompt -AsSecureString
    $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try {
        return [System.Runtime.InteropServices.Marshal]::PtrToStringUni($bstr)
    } finally {
        [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    }
}

function Confirm-LoginCodes {
    $envFile = Join-Path $script:Root ".env"
    $values = Read-DotEnv -Path $envFile
    $missingTeam = -not (Test-ConfiguredValue ([string]$values["TEAM_CODE"]))
    $missingExec = -not (Test-ConfiguredValue ([string]$values["EXEC_CODE"]))

    if (-not $missingTeam -and -not $missingExec) {
        return
    }

    Write-Host ""
    Write-Host "Team sign-in codes are not set in .env yet."
    Write-Host "The codes are saved only in .env on this laptop. Typing is hidden and the codes are not printed."
    $updates = [ordered]@{}
    if ($missingTeam) {
        $team = Read-SecretValue "Enter the Team Code"
        $team = ([string]$team).Trim()
        if ([string]::IsNullOrWhiteSpace($team)) {
            throw "No Team Code was entered. Nothing was saved."
        }
        $updates["TEAM_CODE"] = $team
    }
    if ($missingExec) {
        $exec = Read-SecretValue "Enter the Executive Code"
        $exec = ([string]$exec).Trim()
        if ([string]::IsNullOrWhiteSpace($exec)) {
            throw "No Executive Code was entered. Nothing was saved."
        }
        $updates["EXEC_CODE"] = $exec
    }

    Save-DotEnvValues -Path $envFile -Values $updates
    Write-Host "Saved the sign-in codes to .env."
}

# ------------------------------------------------------------- Node and build

function Assert-Node {
    $node = Get-Command node.exe -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $node) {
        throw "Node.js 20.12 or newer was not found. Install Node.js LTS from https://nodejs.org/ (use the default options), then run Start-Peak-Hotspot.cmd again."
    }

    $versionText = (& $node.Source -p "process.versions.node" 2>$null | Select-Object -First 1)
    $version = $null
    try {
        $version = [version]([string]$versionText).Trim()
    } catch {
        $version = $null
    }
    if (-not $version -or $version -lt [version]"20.12.0") {
        throw "Node.js 20.12 or newer is required. Found: $versionText. Install Node.js LTS from https://nodejs.org/, then run Start-Peak-Hotspot.cmd again."
    }

    $npm = Get-Command npm.cmd -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $npm) {
        throw "npm was not found. Reinstall Node.js LTS from https://nodejs.org/ and include npm, then try again."
    }

    $script:NodePath = $node.Source
    $script:NpmPath = $npm.Source
}

function Test-NodeModulesReady {
    $vite = Join-Path $script:Root "node_modules\vite\bin\vite.js"
    $express = Join-Path $script:Root "node_modules\express\package.json"
    if (-not (Test-Path -LiteralPath $vite) -or -not (Test-Path -LiteralPath $express)) {
        return $false
    }

    $lock = Join-Path $script:Root "package-lock.json"
    $installedLock = Join-Path $script:Root "node_modules\.package-lock.json"
    if ((Test-Path -LiteralPath $lock) -and (Test-Path -LiteralPath $installedLock)) {
        $lockTime = (Get-Item -LiteralPath $lock).LastWriteTimeUtc
        $installedTime = (Get-Item -LiteralPath $installedLock).LastWriteTimeUtc
        if ($lockTime -gt $installedTime) {
            return $false
        }
    }
    return $true
}

function Install-ProjectDependencies {
    if (Test-NodeModulesReady) {
        return
    }

    Write-Host "Installing project packages (first run only, needs internet)..."
    & $script:NpmPath ci --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) {
        throw "Could not install the project packages. Check your internet connection and try again."
    }
}

function Build-Site {
    Write-Host "Building the site..."
    # Force a same-laptop build, so the browser calls this laptop for the API.
    # A single space is used for the URL values because an empty environment
    # variable can be removed by Windows PowerShell. The app trims it to empty.
    $env:VITE_STATIC_HOST = "false"
    $env:VITE_API_URL = " "
    $env:VITE_BASE = "/"
    $env:VITE_REPO_URL = " "

    & $script:NpmPath run build
    if ($LASTEXITCODE -ne 0) {
        throw "The site build failed. Read the error above, fix it, and try again."
    }
}

# ------------------------------------------------------------------- hotspot

function Get-HotspotIp {
    try {
        $row = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop |
            Where-Object { $_.IPAddress -eq "192.168.137.1" } |
            Select-Object -First 1
        if ($row) {
            return [string]$row.IPAddress
        }
    } catch { }

    try {
        $adapters = Get-NetAdapter -ErrorAction Stop | Where-Object {
            $_.Status -eq "Up" -and $_.InterfaceDescription -match "Wi-Fi Direct|Hosted Network|Mobile Hotspot"
        }
        foreach ($adapter in @($adapters)) {
            $row = Get-NetIPAddress -InterfaceIndex $adapter.ifIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue |
                Where-Object { $_.IPAddress -notlike "169.254.*" } |
                Select-Object -First 1
            if ($row) {
                return [string]$row.IPAddress
            }
        }
    } catch { }

    return $null
}

function Initialize-WinRt {
    Add-Type -AssemblyName System.Runtime.WindowsRuntime -ErrorAction Stop
    [Windows.Networking.Connectivity.NetworkInformation, Windows.Networking.Connectivity, ContentType = WindowsRuntime] | Out-Null
    [Windows.Networking.NetworkOperators.NetworkOperatorTetheringManager, Windows.Networking.NetworkOperators, ContentType = WindowsRuntime] | Out-Null
    [Windows.Networking.NetworkOperators.NetworkOperatorTetheringOperationResult, Windows.Networking.NetworkOperators, ContentType = WindowsRuntime] | Out-Null

    if (-not $script:AwaitMethod) {
        $script:AwaitMethod = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
            $_.Name -eq "AsTask" -and
            $_.GetParameters().Count -eq 1 -and
            $_.GetParameters()[0].ParameterType.Name -eq "IAsyncOperation``1"
        } | Select-Object -First 1
    }
    if (-not $script:AwaitMethod) {
        throw "Windows did not provide the async helper for hotspot control."
    }
}

function Await-WinRt {
    param($Operation, [Type]$ResultType)

    $task = $script:AwaitMethod.MakeGenericMethod($ResultType).Invoke($null, @($Operation))
    $task.Wait(-1) | Out-Null
    return $task.Result
}

function Get-TetheringProfile {
    $profiles = [Windows.Networking.Connectivity.NetworkInformation]::GetConnectionProfiles()
    $candidates = @()

    foreach ($profile in $profiles) {
        if (-not $profile) { continue }
        $adapter = $profile.NetworkAdapter
        if (-not $adapter) { continue }
        # 53 is a VPN tunnel. Do not share a VPN adapter.
        if ($adapter.IanaInterfaceType -eq 53) { continue }

        $level = "None"
        try { $level = [string]$profile.GetNetworkConnectivityLevel() } catch { }

        # Prefer a connection with internet, then Ethernet, then Wi-Fi. Keep a
        # profile without internet as a last resort: some Windows builds can
        # start an offline hotspot from it.
        $score = 0
        if ($level -eq "InternetAccess") { $score += 100 }
        elseif ($level -eq "ConstrainedInternetAccess") { $score += 50 }
        if ($adapter.IanaInterfaceType -eq 6) { $score += 20 }
        elseif ($adapter.IanaInterfaceType -eq 71) { $score += 10 }

        $candidates += [pscustomobject]@{
            Profile = $profile
            Score   = $score
        }
    }

    if ($candidates.Count -eq 0) {
        return $null
    }
    $best = $candidates | Sort-Object -Property Score -Descending | Select-Object -First 1
    return $best.Profile
}

function Start-WindowsHotspot {
    if (Get-HotspotIp) {
        return $true
    }

    Write-Host "Turning on Windows Mobile Hotspot..."
    try {
        Initialize-WinRt
        $profile = Get-TetheringProfile
        if (-not $profile) {
            Write-Host "Windows did not find a network profile to start the hotspot from." -ForegroundColor Yellow
            return $false
        }

        $manager = [Windows.Networking.NetworkOperators.NetworkOperatorTetheringManager]::CreateFromConnectionProfile($profile)
        try { $manager.IsNoConnectionsTimeoutEnabled = $false } catch { }

        if ([string]$manager.TetheringOperationalState -ne "On") {
            $result = Await-WinRt ($manager.StartTetheringAsync()) ([Windows.Networking.NetworkOperators.NetworkOperatorTetheringOperationResult])
            $status = [string]$result.Status
            if ($status -ne "Success" -and $status -ne "AlreadyOn") {
                $extra = ""
                try {
                    if ($result.AdditionalErrorMessage) { $extra = " " + [string]$result.AdditionalErrorMessage }
                } catch { }
                Write-Host "Windows could not turn on the hotspot ($status).$extra" -ForegroundColor Yellow
                return $false
            }
        }

        for ($i = 0; $i -lt 150; $i++) {
            if (Get-HotspotIp) {
                try {
                    $config = $manager.GetCurrentAccessPointConfiguration()
                    if ($config.Ssid) { $script:HotspotSsid = [string]$config.Ssid }
                    if ($config.Passphrase) { $script:HotspotPassword = [string]$config.Passphrase }
                } catch { }
                return $true
            }
            Start-Sleep -Milliseconds 200
        }

        Write-Host "Windows turned on the hotspot, but no hotspot address was found after 30 seconds." -ForegroundColor Yellow
        return $false
    } catch {
        Write-Host "Windows could not turn on the hotspot automatically: $($_.Exception.Message)" -ForegroundColor Yellow
        return $false
    }
}

function Wait-ForHotspot {
    if (Get-HotspotIp) {
        return $true
    }
    if (Start-WindowsHotspot) {
        return $true
    }

    Write-Host ""
    Write-Host "Windows needs you to turn on the hotspot by hand." -ForegroundColor Yellow
    Write-Host "Opening Settings > Network & internet > Mobile hotspot..."
    try { Start-Process "ms-settings:network-mobilehotspot" | Out-Null } catch { }
    Write-Host "Turn on Mobile hotspot. Set the network name and password if you want."
    Write-Host "This window will continue by itself when the hotspot is ready (waiting up to 2 minutes)."

    $deadline = (Get-Date).AddSeconds(120)
    while ((Get-Date) -lt $deadline) {
        if (Get-HotspotIp) {
            return $true
        }
        Start-Sleep -Milliseconds 500
    }
    return $false
}

# -------------------------------------------------------- firewall and server

function Initialize-FirewallRule {
    param(
        [int]$Port,
        [string]$HotspotIp
    )

    if (-not $script:IsAdmin) {
        Write-Host "Firewall: skipped because this window is not running as administrator." -ForegroundColor Yellow
        Write-Host "If friends cannot open the site, allow Node.js when Windows Firewall asks, or run Start-Peak-Hotspot.cmd as administrator."
        return
    }

    $ruleName = "PeakCircuitBreakersHotspot-$Port"
    $displayName = "Peak Circuit Breakers Hotspot (TCP $Port)"
    $subnet = $HotspotIp -replace "\.\d+$", ".0/24"

    try {
        $existing = Get-NetFirewallRule -Name $ruleName -ErrorAction SilentlyContinue
        if ($existing) {
            Remove-NetFirewallRule -Name $ruleName -ErrorAction Stop | Out-Null
        }
        New-NetFirewallRule `
            -Name $ruleName `
            -DisplayName $displayName `
            -Description "Allow devices on the laptop hotspot to open the Peak Circuit Breakers site." `
            -Direction Inbound `
            -Action Allow `
            -Protocol TCP `
            -LocalPort $Port `
            -RemoteAddress $subnet `
            -Profile Any `
            -Enabled True `
            -ErrorAction Stop | Out-Null
        Write-Host "Firewall: allowed the site from hotspot devices (TCP $Port, $subnet)."
    } catch {
        Write-Host "Firewall: could not add the rule. $($_.Exception.Message)" -ForegroundColor Yellow
        Write-Host "Allow Node.js if Windows Firewall asks. Friends may not connect until you do."
    }
}

function Enable-KeepAwake {
    try {
        if (-not ("PeakHotspot.Power" -as [type])) {
            Add-Type -Namespace PeakHotspot -Name Power -ErrorAction Stop -MemberDefinition @'
[System.Runtime.InteropServices.DllImport("kernel32.dll", SetLastError = true)]
public static extern uint SetThreadExecutionState(uint esFlags);
public static void KeepAwake() { SetThreadExecutionState(0x80000001u); }
public static void AllowSleep() { SetThreadExecutionState(0x80000000u); }
'@
        }
        [PeakHotspot.Power]::KeepAwake()
        $script:KeepAwakeEnabled = $true
    } catch {
        # Keeping awake is a convenience. The server still works without it.
    }
}

function Test-PortFree {
    param([int]$Port)

    $listener = $null
    try {
        $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Port)
        $listener.Start()
        return $true
    } catch {
        return $false
    } finally {
        if ($listener) {
            try { $listener.Stop() } catch { }
        }
    }
}

function Test-CleanServerExit {
    param([long]$Code)

    # 0 is a normal exit. 130, -1073741510, and 3221225786 are common results
    # when the user stops the server with Ctrl+C.
    return $Code -eq 0 -or $Code -eq 130 -or $Code -eq -1073741510 -or $Code -eq 3221225786
}

function Write-HostBanner {
    param(
        [int]$Port,
        [string]$HotspotIp
    )

    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  PEAK CIRCUIT BREAKERS - HOTSPOT HOST" -ForegroundColor Cyan
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host ""
    if ($script:HotspotSsid) {
        Write-Host "Hotspot name:     $($script:HotspotSsid)"
    }
    if ($script:HotspotPassword) {
        Write-Host "Hotspot password: $($script:HotspotPassword)"
    }
    Write-Host "1. Ask your friends to join your Windows hotspot."
    Write-Host "2. Ask them to open this address in a browser:"
    Write-Host ""
    Write-Host "   http://${HotspotIp}:${Port}" -ForegroundColor Green
    Write-Host "   Team HQ: http://${HotspotIp}:${Port}/hq" -ForegroundColor Green
    Write-Host ""
    Write-Host "On this laptop: http://localhost:${Port}"
    Write-Host "Use the hotspot address above on this laptop too when copying share links."
    Write-Host "Keep this window open. Press Ctrl+C to stop hosting."
    Write-Host ""
}

# ------------------------------------------------------------------ main

$windowsPowerShell = Join-Path $env:SystemRoot "System32\WindowsPowerShell\v1.0\powershell.exe"

# WinRT hotspot control needs Windows PowerShell 5.1. Relaunch if started from PowerShell 7.
if ($PSVersionTable.PSEdition -eq "Core") {
    if (Test-Path -LiteralPath $windowsPowerShell) {
        $arguments = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ('"' + $PSCommandPath + '"'), "-Port", [string]$Port)
        $child = Start-Process -FilePath $windowsPowerShell -ArgumentList $arguments -Wait -NoNewWindow -PassThru
        exit $child.ExitCode
    }
    throw "Windows PowerShell 5.1 is required to control the Windows hotspot."
}

if ($env:OS -ne "Windows_NT") {
    throw "This launcher works on Windows 10 or Windows 11 only."
}

# Start-Peak-Hotspot.cmd asks for administrator permission before it runs this
# script. If this script is run directly without that permission, the firewall
# step below prints a warning and the site still starts if port 3000 is allowed.
$script:IsAdmin = Test-Administrator

Push-Location -LiteralPath $script:Root
$exitCode = 1
try {
    Assert-Node
    Install-ProjectDependencies
    Build-Site
    Confirm-LoginCodes

    if (-not (Test-PortFree -Port $Port)) {
        throw "Port $Port is already in use. Close the other Peak Circuit Breakers window or the app using that port, then try again. For another port, run scripts\start-hotspot.ps1 -Port 3001 as administrator."
    }

    if (-not (Wait-ForHotspot)) {
        throw "The hotspot is still off. Turn on Windows Mobile Hotspot, then run Start-Peak-Hotspot.cmd again."
    }

    $hotspotIp = Get-HotspotIp
    if (-not $hotspotIp) {
        throw "No hotspot address was found. Turn Mobile Hotspot off and on, then try again."
    }

    Enable-KeepAwake
    Initialize-FirewallRule -Port $Port -HotspotIp $hotspotIp
    $env:PORT = [string]$Port

    Write-HostBanner -Port $Port -HotspotIp $hotspotIp
    & $script:NodePath "server/index.mjs"
    $nodeExit = $LASTEXITCODE
    if (Test-CleanServerExit $nodeExit) {
        $exitCode = 0
    } else {
        $exitCode = $nodeExit
        Write-Host "The server stopped with code $nodeExit." -ForegroundColor Yellow
    }
} catch {
    Write-Host ""
    Write-Host $_.Exception.Message -ForegroundColor Red
    $exitCode = 1
} finally {
    if ($script:KeepAwakeEnabled) {
        try { [PeakHotspot.Power]::AllowSleep() } catch { }
    }
    Pop-Location
}

exit $exitCode
