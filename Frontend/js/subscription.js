// subscription.js - current plan, payment history and subscription history.

// Builds a responsive table. columns: array of header texts. rows: array of arrays of cells
// (a cell can be a string or a DOM node).
function buildTable(columns, rows) {
  const wrap = el("div", "table-responsive");
  const table = el("table", "table th-table align-middle");
  const head = el("tr");
  for (const c of columns) head.appendChild(el("th", { scope: "col" }, c));
  table.appendChild(el("thead", "", head));
  const body = el("tbody");
  for (const r of rows) {
    const tr = el("tr");
    for (const cell of r) tr.appendChild(el("td", "", cell));
    body.appendChild(tr);
  }
  table.appendChild(body);
  wrap.appendChild(table);
  return wrap;
}

// Top card: plan name, days left, interests left.
function showCurrent(info) {
  const card = document.getElementById("currentCard");
  card.replaceChildren();
  const row = el("div", "row g-4 align-items-center");

  const left = el("div", "col-12 col-md-5");
  left.appendChild(el("div", "section-eyebrow", "Current plan"));
  left.appendChild(el("h2", "th-plan-name mb-1", info.plan.name));
  left.appendChild(el("div", "text-muted", info.plan.description));
  row.appendChild(left);

  const mid = el("div", "col-6 col-md-2 text-center");
  mid.appendChild(el("div", "stat-number", info.subscription ? String(daysLeft(info.subscription.endUtc)) : "-"));
  mid.appendChild(el("div", "text-muted small", info.subscription ? "days left (ends " + formatDate(info.subscription.endUtc) + ")" : "no expiry"));
  row.appendChild(mid);

  const right = el("div", "col-6 col-md-3 text-center");
  right.appendChild(el("div", "stat-number", info.interestsLeftThisMonth === null ? "Unlimited" : String(info.interestsLeftThisMonth)));
  right.appendChild(el("div", "text-muted small", "interests left this month (" + info.interestsSentThisMonth + " sent)"));
  row.appendChild(right);

  const action = el("div", "col-12 col-md-2 text-md-end");
  const link = el("a", info.plan.isFree ? "btn th-btn-gold" : "btn btn-outline-primary", info.plan.isFree ? "Upgrade" : "Extend or upgrade");
  link.href = "plans.html";
  action.appendChild(link);
  row.appendChild(action);

  card.appendChild(row);
}

function showPayments(payments) {
  const box = document.getElementById("paymentsBox");
  if (payments.length === 0) {
    box.replaceChildren(el("p", "text-muted m-3", "No payments yet."));
    return;
  }
  const rows = payments.map(function (p) {
    const status = el("div");
    status.appendChild(createStatusBadge(p.status));
    if (p.status === "Failed") {
      if (p.failureReason) status.appendChild(el("div", "small text-muted mt-1", p.failureReason));
      const link = el("a", "small", "Contact support about this payment");
      link.href = "help.html?category=Payment&paymentId=" + encodeURIComponent(p.paymentId);
      status.appendChild(link);
    }
    if (p.resolutionNote) status.appendChild(el("div", "small text-muted mt-1", "Note: " + p.resolutionNote));
    return [p.reference, p.planName, formatInr(p.amountInr), "\u2022\u2022\u2022\u2022 " + p.cardLast4, formatDateTime(p.createdAt), status];
  });
  box.replaceChildren(buildTable(["Reference", "Plan", "Amount", "Card", "Date", "Status"], rows));
}

function showHistory(history) {
  const box = document.getElementById("historyBox");
  if (history.length === 0) {
    box.replaceChildren(el("p", "text-muted m-3", "No paid plans yet."));
    return;
  }
  const rows = history.map(function (h) {
    const status = el("div");
    status.appendChild(createStatusBadge(h.status));
    if (h.cancelledReason) status.appendChild(el("div", "small text-muted mt-1", h.cancelledReason));
    return [h.planName, formatDate(h.startUtc), formatDate(h.endUtc), h.paymentReference || "-", status];
  });
  box.replaceChildren(buildTable(["Plan", "Started", "Ends", "Payment", "Status"], rows));
}

async function loadSubscription() {
  const paid = new URLSearchParams(window.location.search).get("paid");
  if (paid) showAlert("alertBox", "Thank you! Payment " + paid + " was successful and your plan is active.", "success");
  try {
    const results = await Promise.all([
      apiRequest("GET", "/api/subscriptions/me"),
      apiRequest("GET", "/api/payments/mine"),
      apiRequest("GET", "/api/subscriptions/me/history")
    ]);
    showCurrent(results[0]);
    showPayments(results[1]);
    showHistory(results[2]);
  } catch (error) {
    showAlert("alertBox", error.message, "danger");
  }
}

if (requireRole("User")) {
  loadSubscription();
}
