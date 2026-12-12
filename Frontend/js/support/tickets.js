// support/tickets.js - ticket queue with filters and paging.

(function () {
  if (!TH.guard("support", ["Support", "Admin"])) return;

  const body = document.getElementById("ticketsBody");
  let pageNumber = 1;

  async function load(page) {
    pageNumber = page || 1;
    TH.messageRow(body, 7, "Loading...");
    const qs = TH.query({
      status: document.getElementById("fStatus").value,
      category: document.getElementById("fCategory").value,
      assignedToMe: document.getElementById("fMine").checked ? "true" : "false",
      pageNumber: pageNumber,
      pageSize: 20
    });
    try {
      const data = await apiRequest("GET", "/api/staff/tickets?" + qs);
      if (!data.items || data.items.length === 0) {
        TH.messageRow(body, 7, "No tickets match.");
        TH.pager("pager", 1, 0, 0, load);
        return;
      }
      body.replaceChildren();
      data.items.forEach(function (t) {
        const link = TH.h("a", "", t.reference);
        link.href = "ticket.html?id=" + encodeURIComponent(t.ticketId);
        const subject = TH.h("a", "text-decoration-none", t.subject);
        subject.href = link.href;
        body.appendChild(TH.h("tr", "",
          TH.h("td", "text-nowrap", link),
          TH.h("td", "", subject),
          TH.h("td", "", t.category),
          TH.h("td", "", TH.h("div", "", t.contactName), TH.h("div", "small text-muted", t.contactEmail)),
          TH.h("td", "", TH.pill(t.status)),
          TH.h("td", "", t.assignedToName || "Unassigned"),
          TH.h("td", "text-nowrap", TH.date(t.updatedAt))));
      });
      TH.pager("pager", data.pageNumber, data.totalPages, data.totalCount, load);
    } catch (err) {
      TH.messageRow(body, 7, "Could not load tickets.");
      TH.fail("alerts", err);
    }
  }

  document.getElementById("filterForm").addEventListener("submit", function (event) {
    event.preventDefault();
    load(1);
  });

  load(1);
})();
