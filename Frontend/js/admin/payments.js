// admin/payments.js - all payments with filters. Admin can refund (Success) or resolve (Failed).

(function () {
  if (!TH.guard("admin", ["Admin"])) return;

  const body = document.getElementById("payBody");
  const modal = new bootstrap.Modal(document.getElementById("noteModal"));
  let pageNumber = 1;
  let pending = null; // { payment, mode: "refund" | "resolve" }

  async function load(page) {
    pageNumber = page || 1;
    TH.messageRow(body, 8, "Loading...");
    const qs = TH.query({
      status: document.getElementById("fStatus").value,
      search: document.getElementById("fSearch").value.trim(),
      pageNumber: pageNumber,
      pageSize: 20
    });
    try {
      const data = await apiRequest("GET", "/api/staff/payments?" + qs);
      if (!data.items || data.items.length === 0) {
        TH.messageRow(body, 8, "No payments match.");
        TH.pager("pager", 1, 0, 0, load);
        return;
      }
      body.replaceChildren();
      data.items.forEach(function (p) { body.appendChild(buildRow(p)); });
      TH.pager("pager", data.pageNumber, data.totalPages, data.totalCount, load);
    } catch (err) {
      TH.messageRow(body, 8, "Could not load payments.");
      TH.fail("alerts", err);
    }
  }

  function buildRow(p) {
    const actions = TH.h("td", "text-nowrap");
    if (p.status === "Success") {
      actions.appendChild(TH.button("Refund", "btn-outline-danger", function () { openNote(p, "refund"); }));
    } else if (p.status === "Failed") {
      actions.appendChild(TH.button("Resolve", "btn-outline-secondary", function () { openNote(p, "resolve"); }));
    }
    const userCell = TH.h("td", "", TH.h("div", "", p.userName), TH.h("div", "small text-muted", p.userEmail));
    const statusCell = TH.h("td", "", TH.pill(p.status));
    if (p.failureReason && p.status === "Failed") {
      statusCell.appendChild(TH.h("div", "small text-muted", p.failureReason));
    }
    return TH.h("tr", "",
      TH.h("td", "", p.reference),
      userCell,
      TH.h("td", "", p.planName),
      TH.h("td", "", TH.money(p.amountInr)),
      TH.h("td", "", "**** " + p.cardLast4),
      statusCell,
      TH.h("td", "", TH.date(p.createdAt)),
      actions);
  }

  function openNote(payment, mode) {
    pending = { payment: payment, mode: mode };
    document.getElementById("noteAlerts").replaceChildren();
    document.getElementById("noteText").value = "";
    const refund = mode === "refund";
    document.getElementById("noteModalTitle").textContent = refund ? "Refund payment" : "Resolve failed payment";
    document.getElementById("noteIntro").textContent = refund
      ? "Refund " + TH.money(payment.amountInr) + " (" + payment.reference + ") to " + payment.userName +
        "? This cancels the plan it activated if the plan is still running."
      : "Mark " + payment.reference + " as paid and activate the plan for " + payment.userName + ".";
    document.getElementById("noteLabel").textContent = refund ? "Note (optional)" : "Note (5-300 characters)";
    document.getElementById("noteSave").textContent = refund ? "Refund" : "Resolve";
    modal.show();
  }

  document.getElementById("noteForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!pending) return;
    const note = document.getElementById("noteText").value.trim();
    const refund = pending.mode === "refund";
    if (!refund && (note.length < 5 || note.length > 300)) {
      showAlert("noteAlerts", "Note must be 5 to 300 characters.", "warning");
      return;
    }
    // Refunds move money back, so ask once more in plain words.
    if (refund && !confirm("Please confirm: refund " + pending.payment.reference + "?")) return;

    const id = pending.payment.paymentId;
    const path = refund ? "/api/admin/payments/" + id + "/refund" : "/api/staff/payments/" + id + "/resolve";
    const body2 = refund ? (note ? { note: note } : {}) : { note: note };
    await TH.busy(document.getElementById("noteSave"), async function () {
      try {
        await apiRequest("PUT", path, body2);
        modal.hide();
        showAlert("alerts", refund ? "Payment refunded." : "Payment resolved.", "success");
        await load(pageNumber);
      } catch (err) {
        TH.fail("noteAlerts", err);
      }
    });
  });

  document.getElementById("filterForm").addEventListener("submit", function (event) {
    event.preventDefault();
    load(1);
  });

  load(1);
})();
