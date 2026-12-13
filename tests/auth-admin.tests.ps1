# Task 3 tests: lockout, block, admin users, dashboard, staff unlock. Run with the API running:
#   powershell -ExecutionPolicy Bypass -File auth-admin.tests.ps1
. "$PSScriptRoot\TestHelpers.ps1"

$adminToken = Login-As "admin@twohearts.com" "Admin@1234"
$supportToken = Login-As "support@twohearts.com" "Support@1234"

# Sends n wrong passwords for an email and returns the last response.
function Send-WrongPasswords([string]$Email, [int]$Count) {
    $r = $null
    for ($i = 0; $i -lt $Count; $i++) {
        $r = Invoke-Api POST "/api/auth/login" @{ email = $Email; password = "Wrong@9999" }
    }
    return $r
}

Test-Case "wrong_password_401_code_invalid" {
    $u = New-TestUser "inv"
    $r = Invoke-Api POST "/api/auth/login" @{ email = $u.Email; password = "Wrong@9999" }
    $s = Expect-Status $r 401; if ($s -ne $true) { return $s }
    if ($r.Body.code -eq "invalid") { $true } else { "code was '$($r.Body.code)'" }
}

Test-Case "lockout_after_5" {
    $u = New-TestUser "lock5"
    $last = Send-WrongPasswords $u.Email 5
    $s = Expect-Status $last 401; if ($s -ne $true) { return "5th wrong attempt: $s" }
    $r = Invoke-Api POST "/api/auth/login" @{ email = $u.Email; password = "Wrong@9999" }
    $s = Expect-Status $r 423; if ($s -ne $true) { return $s }
    if ($r.Body.code -ne "locked") { return "code was '$($r.Body.code)'" }
    if (-not $r.Body.lockoutEndUtc) { return "lockoutEndUtc missing" }
    $true
}

Test-Case "lockout_parallel_wrong_passwords" {
    # 10 wrong passwords sent at the same moment must still lock the account.
    $u = New-TestUser "lockpar"
    [System.Net.ServicePointManager]::DefaultConnectionLimit = 20
    $bytes = [System.Text.Encoding]::UTF8.GetBytes((@{ email = $u.Email; password = "Wrong@9999" } | ConvertTo-Json -Compress))
    $pending = foreach ($i in 1..10) {
        $req = [System.Net.HttpWebRequest]::Create("$script:BaseUrl/api/auth/login")
        $req.Method = "POST"; $req.ContentType = "application/json"; $req.ContentLength = $bytes.Length
        $st = $req.GetRequestStream(); $st.Write($bytes, 0, $bytes.Length); $st.Close()
        @{ Req = $req; Async = $req.BeginGetResponse($null, $null) }
    }
    foreach ($p in $pending) {
        try { $p.Req.EndGetResponse($p.Async).Close() }
        catch [System.Net.WebException] { if ($_.Exception.Response) { $_.Exception.Response.Close() } }
    }
    $r = Invoke-Api POST "/api/auth/login" @{ email = $u.Email; password = "Test@1234" }
    Expect-Status $r 423
}

Test-Case "lockout_correct_password_still_locked" {
    $u = New-TestUser "lockok"
    $null = Send-WrongPasswords $u.Email 5
    $r = Invoke-Api POST "/api/auth/login" @{ email = $u.Email; password = "Test@1234" }
    $s = Expect-Status $r 423; if ($s -ne $true) { return $s }
    if ($r.Body.code -eq "locked") { $true } else { "code was '$($r.Body.code)'" }
}

Test-Case "staff_unlock_then_login_ok" {
    $u = New-TestUser "unlock"
    $null = Send-WrongPasswords $u.Email 5
    $r = Invoke-Api POST "/api/staff/users/$($u.UserId)/unlock" $null $supportToken
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    $login = Invoke-Api POST "/api/auth/login" @{ email = $u.Email; password = "Test@1234" }
    Expect-Status $login 200
}

Test-Case "blocked_login_403" {
    $u = New-TestUser "blk"
    $b = Invoke-Api PUT "/api/admin/users/$($u.UserId)/block" $null $adminToken
    $s = Expect-Status $b 200; if ($s -ne $true) { return "block: $s" }
    $r = Invoke-Api POST "/api/auth/login" @{ email = $u.Email; password = "Test@1234" }
    $s = Expect-Status $r 403; if ($s -ne $true) { return $s }
    if ($r.Body.code -eq "blocked") { $true } else { "code was '$($r.Body.code)'" }
}

Test-Case "blocked_wrong_password_401" {
    $u = New-TestUser "blkw"
    $null = Invoke-Api PUT "/api/admin/users/$($u.UserId)/block" $null $adminToken
    $r = Invoke-Api POST "/api/auth/login" @{ email = $u.Email; password = "Wrong@9999" }
    $s = Expect-Status $r 401; if ($s -ne $true) { return $s }
    if ($r.Body.code -eq "invalid") { $true } else { "code was '$($r.Body.code)'" }
}

Test-Case "admin_cannot_block_self_400" {
    $me = Invoke-Api GET "/api/auth/me" $null $adminToken
    $r = Invoke-Api PUT "/api/admin/users/$($me.Body.userId)/block" $null $adminToken
    Expect-Status $r 400
}

Test-Case "support_cannot_block" {
    $u = New-TestUser "sblk"
    $r = Invoke-Api PUT "/api/admin/users/$($u.UserId)/block" $null $supportToken
    Expect-Status $r 403
}

Test-Case "user_cannot_open_admin_dashboard" {
    $u = New-TestUser "dashu"
    $r = Invoke-Api GET "/api/admin/dashboard" $null $u.Token
    Expect-Status $r 403
}

Test-Case "dashboard_fields" {
    $r = Invoke-Api GET "/api/admin/dashboard" $null $adminToken
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    foreach ($f in @("totalUsers", "revenueThisMonthInr", "openTickets")) {
        if ($null -eq $r.Body.PSObject.Properties[$f]) { return "missing field $f" }
    }
    $true
}

Test-Case "create_staff_201_role_support" {
    $email = "staff$script:RunId$([guid]::NewGuid().ToString('N').Substring(0,6))@test.com"
    $r = Invoke-Api POST "/api/admin/staff" @{ fullName = "Test Staff"; email = $email; password = "Staff@1234" } $adminToken
    $s = Expect-Status $r 201; if ($s -ne $true) { return $s }
    if ($r.Body.role -eq "Support") { $true } else { "role was '$($r.Body.role)'" }
}

Test-Case "change_role_invalid_400" {
    $u = New-TestUser "role"
    $r = Invoke-Api PUT "/api/admin/users/$($u.UserId)/role" @{ role = "Boss" } $adminToken
    Expect-Status $r 400
}

Test-Case "users_search_by_email" {
    $u = New-TestUser "srch"
    $r = Invoke-Api GET "/api/admin/users?search=$($u.Email)" $null $adminToken
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    $found = @($r.Body.items | Where-Object { $_.email -eq $u.Email })
    if ($found.Count -eq 1) { $true } else { "expected 1 match, got $($found.Count)" }
}

Complete-Tests "auth-admin"
