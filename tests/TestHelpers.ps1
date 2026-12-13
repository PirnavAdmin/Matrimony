# Shared helpers for the API test scripts. Dot-source it:  . "$PSScriptRoot\TestHelpers.ps1"
# Works on Windows PowerShell 5.1.

if (-not $script:BaseUrl) { $script:BaseUrl = "http://localhost:5257" }
$script:Failures = 0
$script:Passes = 0
$script:RunId = (Get-Date).ToString("HHmmssfff")

# Calls the API and returns @{ Status = <int>; Body = <parsed JSON or $null>; Raw = <string> }. Never throws on HTTP errors.
function Invoke-Api {
    param([string]$Method, [string]$Path, $Body = $null, [string]$Token = $null)
    $req = [System.Net.HttpWebRequest]::Create("$script:BaseUrl$Path")
    $req.Method = $Method
    $req.Accept = "application/json"
    if ($Token) { $req.Headers.Add("Authorization", "Bearer $Token") }
    if ($null -ne $Body) {
        $json = $Body | ConvertTo-Json -Depth 8 -Compress
        $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
        $req.ContentType = "application/json"
        $req.ContentLength = $bytes.Length
        $stream = $req.GetRequestStream(); $stream.Write($bytes, 0, $bytes.Length); $stream.Close()
    } elseif ($Method -in @("POST", "PUT")) {
        $req.ContentLength = 0
    }
    try { $resp = $req.GetResponse() } catch [System.Net.WebException] { $resp = $_.Exception.Response }
    if ($null -eq $resp) { throw "No response from $Method $Path (is the API running?)" }
    $reader = New-Object System.IO.StreamReader($resp.GetResponseStream())
    $raw = $reader.ReadToEnd(); $reader.Close()
    $status = [int]$resp.StatusCode
    $resp.Close()
    $parsed = $null
    if ($raw) { try { $parsed = $raw | ConvertFrom-Json } catch { $parsed = $null } }
    return @{ Status = $status; Body = $parsed; Raw = $raw }
}

function Pass([string]$Name) { $script:Passes++; Write-Host "PASS $Name" -ForegroundColor Green }
function Fail([string]$Name, [string]$Detail) { $script:Failures++; Write-Host "FAIL ${Name}: $Detail" -ForegroundColor Red }

# Runs one named test; the script block returns $true or a failure message string.
function Test-Case([string]$Name, [scriptblock]$Block) {
    try {
        $result = & $Block
        if ($result -eq $true) { Pass $Name } else { Fail $Name "$result" }
    } catch { Fail $Name $_.Exception.Message }
}

function Expect-Status($Response, [int]$Expected) {
    if ($Response.Status -eq $Expected) { return $true }
    return "expected HTTP $Expected, got $($Response.Status): $($Response.Raw)"
}

# Registers a unique test user, logs in, and optionally creates a profile. Returns @{ Email; Token; UserId; ProfileId }.
function New-TestUser {
    param([string]$Prefix = "t", [string]$Gender = "Male", [string]$Dob = "1995-05-05", [switch]$WithProfile, [string]$City = "Testpur")
    $email = "$Prefix$script:RunId$([guid]::NewGuid().ToString('N').Substring(0,6))@test.com"
    $null = Invoke-Api POST "/api/auth/register" @{ fullName = "Test $Prefix"; email = $email; password = "Test@1234"; confirmPassword = "Test@1234" }
    $login = Invoke-Api POST "/api/auth/login" @{ email = $email; password = "Test@1234" }
    $user = @{ Email = $email; Token = $login.Body.token; UserId = $login.Body.userId; ProfileId = $null }
    if ($WithProfile) {
        $p = Invoke-Api POST "/api/profiles" @{ gender = $Gender; dateOfBirth = $Dob; maritalStatus = "Never Married"; location = $City; education = "B.Tech"; profession = "Engineer"; siblingsCount = 0 } $user.Token
        $user.ProfileId = $p.Body.profileId
    }
    return $user
}

function Login-As([string]$Email, [string]$Password) {
    $r = Invoke-Api POST "/api/auth/login" @{ email = $Email; password = $Password }
    if ($r.Status -ne 200) { throw "Login as $Email failed: HTTP $($r.Status) $($r.Raw)" }
    return $r.Body.token
}

function Complete-Tests([string]$Suite) {
    Write-Host ""
    Write-Host "$Suite : $script:Passes passed, $script:Failures failed"
    if ($script:Failures -gt 0) { exit 1 } else { exit 0 }
}
