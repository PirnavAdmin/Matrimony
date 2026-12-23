# One-time setup for a new Windows PC. From the repository root, run:
#   powershell -ExecutionPolicy Bypass -File .\setup.ps1
#
# Installs what is missing (.NET 10 SDK, SQL Server Express, dotnet-ef),
# trusts the local HTTPS certificate, then creates or updates MatrimonialDB.
# It is safe to run again: anything already installed is skipped.

param(
    # Leave the HTTPS certificate alone (the browser will show a warning).
    [switch]$SkipCertificate
)

$ErrorActionPreference = 'Stop'
$apiFolder = Join-Path $PSScriptRoot 'Backend\MatrimonyAPI'
$apiProject = Join-Path $apiFolder 'MatrimonyAPI.csproj'
$sqlService = 'MSSQL$SQLEXPRESS'

function Write-Step($text) {
    Write-Host "`n== $text" -ForegroundColor Cyan
}

function Update-SessionPath {
    # Installers change the saved PATH, not the PATH of this window.
    $env:Path = @(
        [Environment]::GetEnvironmentVariable('Path', 'Machine')
        [Environment]::GetEnvironmentVariable('Path', 'User')
        "$env:USERPROFILE\.dotnet\tools"
    ) -join ';'
}

function Install-WingetPackage($id, $manualUrl) {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        throw "winget was not found. Install this yourself, then run setup again: $manualUrl"
    }
    winget install --id $id --exact --source winget --accept-source-agreements --accept-package-agreements
    if ($LASTEXITCODE -ne 0) {
        Write-Warning "winget returned exit code $LASTEXITCODE for $id. Manual download: $manualUrl"
    }
    Update-SessionPath
}

function Test-DotNet10 {
    if (-not (Get-Command dotnet -ErrorAction SilentlyContinue)) { return $false }
    return [bool](dotnet --list-sdks | Where-Object { $_ -match '^10\.' })
}

try {
    Update-SessionPath

    Write-Step '.NET 10 SDK'
    if (-not (Test-DotNet10)) {
        Install-WingetPackage 'Microsoft.DotNet.SDK.10' 'https://dotnet.microsoft.com/download/dotnet/10.0'
        if (-not (Test-DotNet10)) {
            throw 'The .NET 10 SDK is still missing. Open a new PowerShell window and run setup again.'
        }
    }
    Write-Host 'Ready.'

    Write-Step 'SQL Server Express'
    if (-not (Get-Service -Name $sqlService -ErrorAction SilentlyContinue)) {
        Write-Host 'Installing. This is a large download.'
        Install-WingetPackage 'Microsoft.SQLServer.2025.Express' 'https://www.microsoft.com/sql-server/sql-server-downloads'
    }
    $service = Get-Service -Name $sqlService -ErrorAction SilentlyContinue
    if (-not $service) {
        throw 'The SQLEXPRESS instance is missing. Install SQL Server Express with the instance name SQLEXPRESS, then run setup again.'
    }
    if ($service.Status -ne 'Running') {
        try { Start-Service -Name $sqlService }
        catch { throw 'SQL Server (SQLEXPRESS) is stopped. Start it in Windows Services, then run setup again.' }
    }
    Write-Host 'Ready.'

    Write-Step 'Entity Framework tool (dotnet-ef)'
    if (-not (Get-Command dotnet-ef -ErrorAction SilentlyContinue)) {
        dotnet tool install --global dotnet-ef --version 10.0.16
        if ($LASTEXITCODE -ne 0) { throw 'Could not install dotnet-ef.' }
    }
    Write-Host 'Ready.'

    if (-not $SkipCertificate) {
        Write-Step 'HTTPS certificate for localhost'
        dotnet dev-certs https --check --trust | Out-Null
        if ($LASTEXITCODE -ne 0) {
            Write-Host 'Click Yes if Windows asks to install the certificate.'
            dotnet dev-certs https --trust
            if ($LASTEXITCODE -ne 0) {
                Write-Warning 'The certificate is not trusted. The site will run, but the browser will show a warning.'
            }
        }
    }

    Write-Step 'Database'
    Push-Location $apiFolder
    try {
        dotnet ef database update --project $apiProject --startup-project $apiProject
        if ($LASTEXITCODE -ne 0) {
            throw 'Could not build the project or update the database. If the site is running, stop it with Ctrl+C and run setup again.'
        }
    }
    finally { Pop-Location }

    Write-Host "`nSetup finished. To start the site:" -ForegroundColor Green
    Write-Host 'If dotnet is not recognized in this terminal, restart PowerShell/VS Code or refresh PATH with:'
    Write-Host '  $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")'
    Write-Host '  cd Backend\MatrimonyAPI'
    Write-Host '  dotnet run --launch-profile https'
    Write-Host 'Then open https://localhost:7274/'
}
catch {
    Write-Host "`nSetup stopped: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
