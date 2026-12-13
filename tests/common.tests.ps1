# Common / integration tests. Run with the API running:
#   powershell -ExecutionPolicy Bypass -File common.tests.ps1
. "$PSScriptRoot\TestHelpers.ps1"

Test-Case "health_ok" {
    $r = Invoke-Api GET "/api/health/database"
    Expect-Status $r 200
}

Test-Case "swagger_title" {
    $r = Invoke-Api GET "/swagger/v1/swagger.json"
    if ($r.Body.info.title -eq "Two Hearts API") { $true } else { "title was '$($r.Body.info.title)'" }
}

Test-Case "admin_seed_login" {
    $r = Invoke-Api POST "/api/auth/login" @{ email = "admin@twohearts.com"; password = "Admin@1234" }
    if ($r.Status -ne 200) { return "HTTP $($r.Status) $($r.Raw)" }
    if ($r.Body.role -eq "Admin") { $true } else { "role was $($r.Body.role)" }
}

Test-Case "support_seed_login" {
    $r = Invoke-Api POST "/api/auth/login" @{ email = "support@twohearts.com"; password = "Support@1234" }
    if ($r.Status -ne 200) { return "HTTP $($r.Status) $($r.Raw)" }
    if ($r.Body.role -eq "Support") { $true } else { "role was $($r.Body.role)" }
}

Complete-Tests "common"
