// support/payments.js - failed payments list; staff can resolve with a note.

(function () {
  if (!TH.guard("support", ["Support", "Admin"])) return;

  const body = document.getElementById("payBody");
  const modal = new bootstrap.Modal(document.getElementById("noteModal"));
  let pageNumber = 1;
  let current = null;

  async function load(page) {
    pageNumber = page || 1;
    TH.messageRow(body, 8, "Loading...");
    const qs = TH.query({
      status: "Failed",
      search: document.getElementById("fSearch").value.trim(),
      pageNumber: pageNumber,
      pageSize: 20
    });
    try {
      const data = await apiRequest("GET", "/api/staff/payments?" + qs);
      if (!data.items || data.items.length === 0) {
        TH.messageRow(body, 8, "No failed payments.");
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
    const statusCell = TH.h("td", "", TH.pill(p.status));
    if (p.failureReason) statusCell.appendChild(TH.h("div", "small text-muted", p.failureReason));
    return TH.h("tr", "",
      TH.h("td", "", p.reference),
      TH.h("td", "", TH.h("div", "", p.userName), TH.h("div", "small text-muted", p.userEmail)),
      TH.h("td", "", p.planName),
      TH.h("td", "", TH.money(p.amountInr)),
      TH.h("td", "", "**** " + p.cardLast4),
      statusCell,
      TH.h("td", "", TH.date(p.createdAt)),
      TH.h("td", "", TH.button("Resolve", "btn-outline-secondary", function () { openNote(p); })));
  }

  function openNote(p) {
    current = p;
    document.getElementById("noteAlerts").replaceChildren();
    document.getElementById("noteText").value = "";
    document.getElementById("noteModalTitle").textContent = "Resolve failed payment";
    document.getElementById("noteIntro").textContent =
      "Mark " + p.reference + " as paid and activate the " + p.planName + " plan for " + p.userName + ".";
    document.getElementById("noteLabel").textContent = "Note (5-300 characters)";
    document.getElementById("noteSave").textContent = "Resolve";
    modal.show();
  }

  document.getElementById("noteForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!current) return;
    const note = document.getElementById("noteText").value.trim();
    if (note.length < 5 || note.length > 300) {
      showAlert("noteAlerts", "Note must be 5 to 300 characters.", "warning");
      return;
    }
    await TH.busy(document.getElementById("noteSave"), async function () {
      try {
        await apiRequest("PUT", "/api/staff/payments/" + current.paymentId + "/resolve", { note: note });
        modal.hide();
        showAlert("alerts", "Payment resolved. The plan is now active.", "success");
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
