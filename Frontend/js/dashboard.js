// dashboard.js - welcome message, plan card, "create profile" prompt and interest counts.

// Fills the plan card from GET /api/subscriptions/me.
function showPlanCard(info) {
  const card = document.getElementById("planCard");
  const row = el("div", "d-flex flex-wrap justify-content-between align-items-center gap-3");

  const left = el("div");
  left.appendChild(el("div", "section-eyebrow", "Your plan"));
  left.appendChild(el("h2", "h3 mb-1", info.plan.name));
  let line;
  if (info.subscription) {
    line = "Valid until " + formatDate(info.subscription.endUtc) + " (" + daysLeft(info.subscription.endUtc) + " days left)";
  } else {
    line = "Free plan, no expiry";
  }
  left.appendChild(el("div", "text-muted", line));
  row.appendChild(left);

  const middle = el("div", "text-md-center");
  middle.appendChild(el("div", "stat-number", info.interestsLeftThisMonth === null ? "Unlimited" : String(info.interestsLeftThisMonth)));
  middle.appendChild(el("div", "text-muted small", "interests left this month"));
  row.appendChild(middle);

  const link = el("a", info.plan.isFree ? "btn th-btn-gold" : "btn btn-outline-primary", info.plan.isFree ? "Upgrade your plan" : "Manage subscription");
  link.href = info.plan.isFree ? "plans.html" : "subscription.html";
  row.appendChild(link);

  card.replaceChildren(row);
  card.classList.remove("d-none");
}

// Loads user info, plan and the three counters.
async function loadDashboard() {
  try {
    // GET /api/auth/me tells us the name and whether a profile exists.
    const me = await apiRequest("GET", "/api/auth/me");
    document.getElementById("welcome").textContent = "Welcome, " + me.fullName;
    if (!me.hasProfile) {
      document.getElementById("profilePrompt").classList.remove("d-none");
    }

    // The plan card is nice to have: a failure here must not break the page.
    apiRequest("GET", "/api/subscriptions/me").then(showPlanCard).catch(function () {});

    // Load both lists at the same time.
    const [pending, sent] = await Promise.all([
      apiRequest("GET", "/api/interests/received?status=Pending"),
      apiRequest("GET", "/api/interests/sent")
    ]);
    const accepted = await apiRequest("GET", "/api/interests/received?status=Accepted");

    document.getElementById("statPending").textContent = pending.length;
    document.getElementById("statSent").textContent = sent.length;
    // "Accepted" = accepted interests I sent + accepted interests I received.
    const sentAccepted = sent.filter(function (i) { return i.status === "Accepted"; });
    document.getElementById("statAccepted").textContent = accepted.length + sentAccepted.length;
  } catch (error) {
    showAlert("alertBox", error.message, "danger");
  }
}

if (requireRole("User")) {
  loadDashboard();
}
