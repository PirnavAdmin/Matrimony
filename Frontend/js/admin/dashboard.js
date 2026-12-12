// admin/dashboard.js - stat cards and plan breakdown for the Admin.

(async function () {
  if (!TH.guard("admin", ["Admin"])) return;

  try {
    const s = await apiRequest("GET", "/api/admin/dashboard");

    const cards = [
      ["Total users", s.totalUsers],
      ["New this month", s.newUsersThisMonth],
      ["Blocked users", s.blockedUsers],
      ["Revenue this month", TH.money(s.revenueThisMonthInr)],
      ["Revenue total", TH.money(s.revenueTotalInr)],
      ["Failed payments this month", s.failedPaymentsThisMonth],
      ["Open tickets", s.openTickets],
      ["In-progress tickets", s.inProgressTickets]
    ];
    const row = document.getElementById("statRow");
    cards.forEach(function (c) {
      const card = TH.h("div", "th-stat",
        TH.h("div", "th-stat-label", c[0]),
        TH.h("div", "th-stat-value", c[1] === undefined || c[1] === null ? "0" : c[1]));
      row.appendChild(TH.h("div", "col-6 col-lg-3", card));
    });

    const body = document.getElementById("planBody");
    const plans = s.activeSubscriptionsByPlan || [];
    if (plans.length === 0) {
      TH.messageRow(body, 2, "No active subscriptions yet.");
    } else {
      body.replaceChildren();
      plans.forEach(function (p) {
        body.appendChild(TH.h("tr", "", TH.h("td", "", p.plan), TH.h("td", "text-end", p.count)));
      });
    }
  } catch (err) {
    TH.fail("alerts", err);
  }
})();
