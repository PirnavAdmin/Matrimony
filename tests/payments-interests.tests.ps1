. "$PSScriptRoot\TestHelpers.ps1"

$adminToken   = Login-As "admin@twohearts.com" "Admin@1234"
$supportToken = Login-As "support@twohearts.com" "Support@1234"
$adminLogin   = Invoke-Api POST "/api/auth/login" @{ email = "admin@twohearts.com"; password = "Admin@1234" }
$adminUserId  = $adminLogin.Body.userId

# --- small helpers -------------------------------------------------
# Buys a plan with a card ending in $Last4 and returns the API response.
function Buy($User, [int]$PlanId, [string]$Last4 = "1111") {
    return Invoke-Api POST "/api/payments/checkout" @{ planId = $PlanId; cardHolderName = "Test Holder"; cardLast4 = $Last4 } $User.Token
}
function MySub($User) { return Invoke-Api GET "/api/subscriptions/me" $null $User.Token }
function ToDate($Value) { return [DateTimeOffset]::Parse("$Value", [Globalization.CultureInfo]::InvariantCulture) }

# --- interest limit ------------------------------------------------
Test-Case "interest_limit_free" {
    $sender = New-TestUser -Prefix "lim" -WithProfile
    for ($i = 1; $i -le 6; $i++) {
        $receiver = New-TestUser -Prefix "rcv" -WithProfile -Gender "Female" -Dob "1997-01-01"
        $r = Invoke-Api POST "/api/interests" @{ receiverUserId = $receiver.UserId; message = "Hi $i" } $sender.Token
        if ($i -le 5) {
            if ($r.Status -ne 201) { return "interest $i expected 201, got $($r.Status): $($r.Raw)" }
        } else {
            if ($r.Status -ne 402) { return "interest 6 expected 402, got $($r.Status): $($r.Raw)" }
            $expected = "Free plan allows 5 interests a month. Upgrade to send more."
            if ($r.Body.message -ne $expected) { return "wrong message: $($r.Body.message)" }
        }
    }
    return $true
}

# --- checkout ------------------------------------------------------
Test-Case "checkout_gold_success" {
    $u = New-TestUser -Prefix "gold"
    $r = Buy $u 2
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    if ($r.Body.status -ne "Success") { return "status was $($r.Body.status)" }
    if ($r.Body.reference -notmatch '^TH-\d{8}-[A-Z0-9]{6}$') { return "bad reference $($r.Body.reference)" }
    $me = MySub $u
    if ($me.Body.plan.name -ne "Gold") { return "plan was $($me.Body.plan.name)" }
    if ($null -ne $me.Body.interestsLeftThisMonth) { return "interestsLeftThisMonth should be null" }
    return $true
}

Test-Case "checkout_declined_0002" {
    $u = New-TestUser -Prefix "decl"
    $r = Buy $u 2 "0002"
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    if ($r.Body.status -ne "Failed") { return "status was $($r.Body.status)" }
    if ($r.Body.failureReason -ne "Card declined by bank (simulated).") { return "reason was $($r.Body.failureReason)" }
    $me = MySub $u
    if ($me.Body.plan.name -ne "Free") { return "plan should stay Free, was $($me.Body.plan.name)" }
    return $true
}

Test-Case "same_plan_extends" {
    $u = New-TestUser -Prefix "ext"
    $null = Buy $u 2
    $first = ToDate (MySub $u).Body.subscription.endUtc
    $null = Buy $u 2
    $second = ToDate (MySub $u).Body.subscription.endUtc
    $days = ($second - $first).TotalDays
    if ([math]::Abs($days - 90) -lt 0.01) { return $true }
    return "end date moved by $days days, expected 90"
}

Test-Case "upgrade_to_platinum_cancels_gold" {
    $u = New-TestUser -Prefix "upg"
    $null = Buy $u 2
    $r = Buy $u 3
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    if ((MySub $u).Body.plan.name -ne "Platinum") { return "plan is not Platinum" }
    $hist = Invoke-Api GET "/api/subscriptions/me/history" $null $u.Token
    $gold = @($hist.Body) | Where-Object { $_.planName -eq "Gold" }
    if (-not $gold) { return "no Gold row in history" }
    if ($gold.status -ne "Cancelled") { return "Gold status was $($gold.status)" }
    return $true
}

Test-Case "downgrade_refused_no_payment" {
    $u = New-TestUser -Prefix "down"
    $null = Buy $u 3
    $before = @((Invoke-Api GET "/api/payments/mine" $null $u.Token).Body).Count
    $r = Buy $u 2
    $s = Expect-Status $r 400; if ($s -ne $true) { return $s }
    $after = @((Invoke-Api GET "/api/payments/mine" $null $u.Token).Body).Count
    if ($before -ne $after) { return "payment count changed $before -> $after" }
    return $true
}

Test-Case "free_plan_checkout_400" {
    $u = New-TestUser -Prefix "free"
    Expect-Status (Buy $u 1) 400
}

Test-Case "invalid_last4_400" {
    $u = New-TestUser -Prefix "bad4"
    Expect-Status (Buy $u 2 "12a4") 400
}

# --- resolve / refund ----------------------------------------------
Test-Case "support_resolve_failed_activates" {
    $u = New-TestUser -Prefix "res"
    $pay = Buy $u 2 "0002"
    $r = Invoke-Api PUT "/api/staff/payments/$($pay.Body.paymentId)/resolve" @{ note = "Verified with the bank" } $supportToken
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    if ($r.Body.status -ne "Success") { return "status was $($r.Body.status)" }
    if ((MySub $u).Body.plan.name -ne "Gold") { return "plan was not activated" }
    return $true
}

Test-Case "resolve_twice_400" {
    $u = New-TestUser -Prefix "res2"
    $pay = Buy $u 2 "0002"
    $url = "/api/staff/payments/$($pay.Body.paymentId)/resolve"
    $null = Invoke-Api PUT $url @{ note = "Verified with the bank" } $supportToken
    Expect-Status (Invoke-Api PUT $url @{ note = "Verified with the bank" } $supportToken) 400
}

Test-Case "support_cannot_refund" {
    $u = New-TestUser -Prefix "ref1"
    $pay = Buy $u 2
    Expect-Status (Invoke-Api PUT "/api/admin/payments/$($pay.Body.paymentId)/refund" @{ note = "x" } $supportToken) 403
}

Test-Case "admin_refund_cancels_subscription" {
    $u = New-TestUser -Prefix "ref2"
    $pay = Buy $u 2
    $r = Invoke-Api PUT "/api/admin/payments/$($pay.Body.paymentId)/refund" @{ note = "Customer request" } $adminToken
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    if ($r.Body.status -ne "Refunded") { return "status was $($r.Body.status)" }
    if ((MySub $u).Body.plan.name -ne "Free") { return "plan should be back to Free" }
    return $true
}

# --- contact details -----------------------------------------------
Test-Case "contact_free_402" {
    $a = New-TestUser -Prefix "cfa" -WithProfile
    $b = New-TestUser -Prefix "cfb" -WithProfile -Gender "Female" -Dob "1997-01-01"
    Expect-Status (Invoke-Api GET "/api/interests/contact/$($b.UserId)" $null $a.Token) 402
}

Test-Case "contact_platinum_without_accepted_403" {
    $a = New-TestUser -Prefix "cpa" -WithProfile
    $b = New-TestUser -Prefix "cpb" -WithProfile -Gender "Female" -Dob "1997-01-01"
    $null = Buy $a 3
    Expect-Status (Invoke-Api GET "/api/interests/contact/$($b.UserId)" $null $a.Token) 403
}

Test-Case "contact_platinum_accepted_200" {
    $a = New-TestUser -Prefix "cya" -WithProfile
    $b = New-TestUser -Prefix "cyb" -WithProfile -Gender "Female" -Dob "1997-01-01"
    $null = Buy $a 3
    $sent = Invoke-Api POST "/api/interests" @{ receiverUserId = $b.UserId } $a.Token
    if ($sent.Status -ne 201) { return "send failed: $($sent.Raw)" }
    $acc = Invoke-Api PUT "/api/interests/$($sent.Body.interestId)/accept" $null $b.Token
    if ($acc.Status -ne 200) { return "accept failed: $($acc.Raw)" }
    $r = Invoke-Api GET "/api/interests/contact/$($b.UserId)" $null $a.Token
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    if ($r.Body.email -ne $b.Email) { return "email was '$($r.Body.email)'" }
    return $true
}

# --- search --------------------------------------------------------
Test-Case "search_featured_first" {
    $city = "Feat" + [guid]::NewGuid().ToString("N").Substring(0, 8)
    # Platinum profile is created FIRST (older), so only the featured sort can put it on top.
    $plat = New-TestUser -Prefix "sfp" -WithProfile -Gender "Female" -Dob "1997-01-01" -City $city
    $null = Buy $plat 3
    $other1 = New-TestUser -Prefix "sfo" -WithProfile -Gender "Female" -Dob "1997-01-01" -City $city
    $other2 = New-TestUser -Prefix "sfq" -WithProfile -Gender "Female" -Dob "1997-01-01" -City $city
    $viewer = New-TestUser -Prefix "sfv" -WithProfile -City $city
    $r = Invoke-Api GET "/api/search?city=$city&pageSize=50" $null $viewer.Token
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    $items = @($r.Body.items)
    if ($items.Count -lt 3) { return "expected 3 results, got $($items.Count)" }
    if ($items[0].userId -ne $plat.UserId) { return "Platinum user is not first" }
    if ($items[0].isFeatured -ne $true) { return "first item isFeatured is not true" }
    if ($items[1].isFeatured -ne $false) { return "second item should not be featured" }
    return $true
}

Test-Case "search_excludes_staff" {
    $viewer = New-TestUser -Prefix "sex" -WithProfile
    $r = Invoke-Api GET "/api/search?pageSize=50" $null $viewer.Token
    $s = Expect-Status $r 200; if ($s -ne $true) { return $s }
    $staff = @($r.Body.items) | Where-Object { $_.userId -eq $adminUserId }
    if ($staff) { return "an admin account appeared in search" }
    return $true
}

Test-Case "staff_cannot_use_search_403" {
    Expect-Status (Invoke-Api GET "/api/search" $null $adminToken) 403
}

Complete-Tests "payments-interests"
