// support/ticket.js - one ticket: thread, reply, status, assign, and a side panel about the member.

(async function () {
  if (!TH.guard("support", ["Support", "Admin"])) return;

  const ticketId = new URLSearchParams(window.location.search).get("id");
  if (!ticketId || !/^\d+$/.test(ticketId)) {
    showAlert("alerts", "No ticket selected. Go back to the ticket list.", "warning");
    return;
  }
  const modal = new bootstrap.Modal(document.getElementById("noteModal"));
  let ticket = null;
  let payToResolve = null;

  async function loadTicket() {
    try {
      ticket = await apiRequest("GET", "/api/staff/tickets/" + ticketId);
    } catch (err) {
      TH.fail("alerts", err);
      return;
    }
    document.getElementById("ticketArea").classList.remove("d-none");
    drawTicket();
    drawSide();
  }

  function drawTicket() {
    document.getElementById("tSubject").textContent = ticket.subject;
    document.getElementById("tMeta").textContent =
      ticket.reference + " | " + ticket.category + " | from " + ticket.contactName + " (" + ticket.contactEmail +
      ") | opened " + TH.date(ticket.createdAt);
    document.getElementById("tStatusPill").replaceChildren(TH.pill(ticket.status));
    document.getElementById("tAssigned").textContent = ticket.assignedToName || "Unassigned";
    document.getElementById("statusSelect").value = ticket.status;

    const thread = document.getElementById("thread");
    thread.replaceChildren();
    (ticket.messages || []).forEach(function (m) {
      thread.appendChild(TH.h("div", "th-msg" + (m.isStaff ? " th-msg-staff" : ""),
        TH.h("div", "th-msg-meta", m.senderName + (m.isStaff ? " (staff)" : "") + " - " + TH.date(m.createdAt)),
        m.body));
    });
  }

  // Side panel: member summary, plan, recent payments, actions.
  async function drawSide() {
    const panel = document.getElementById("userPanel");
    panel.replaceChildren();
    if (!ticket.userId) {
      panel.appendChild(TH.h("p", "text-muted small mb-0",
        "This ticket was sent without logging in and is not linked to an account."));
      return;
    }
    panel.appendChild(TH.h("p", "text-muted small", "Loading..."));
    let user;
    try {
      user = await apiRequest("GET", "/api/staff/users/" + ticket.userId);
    } catch (err) {
      panel.replaceChildren(TH.h("p", "text-danger small mb-0", "Could not load the member."));
      return;
    }
    panel.replaceChildren();
    const plan = user.currentPlan;
    panel.appendChild(TH.h("div", "fw-semibold", user.fullName));
    panel.appendChild(TH.h("div", "small mb-2", user.email));
    panel.appendChild(TH.h("div", "small", "Role: ", user.role));
    panel.appendChild(TH.h("div", "small", "Joined: ", TH.date(user.createdAt)));
    panel.appendChild(TH.h("div", "small mb-2", "Plan: ",
      plan ? plan.name + (plan.endUtc ? " until " + TH.date(plan.endUtc) : "") : (user.currentPlanName || "Free")));
    const flags = TH.h("div", "mb-2");
    if (user.isBlocked) flags.appendChild(TH.pill("Blocked"));
    if (user.isLocked) flags.appendChild(TH.pill("Locked"));
    panel.appendChild(flags);

    if (user.isLocked) {
      const unlock = TH.button("Unlock account", "btn-outline-secondary mb-3", function () {
        TH.busy(unlock, async function () {
          try {
            await apiRequest("POST", "/api/staff/users/" + user.userId + "/unlock");
            showAlert("alerts", "Account unlocked.", "success");
            await drawSide();
          } catch (err) {
            TH.fail("alerts", err);
          }
        });
      });
      panel.appendChild(unlock);
    }

    panel.appendChild(TH.h("h3", "fs-6 mt-2", "Recent payments"));
    try {
      const data = await apiRequest("GET", "/api/staff/payments?" + TH.query({ search: user.email, pageSize: 5 }));
      const items = data.items || [];
      if (items.length === 0) {
        panel.appendChild(TH.h("p", "small text-muted", "No payments."));
      }
      items.forEach(function (p) {
        const line = TH.h("div", "small border-top pt-2 mt-2",
          TH.h("div", "", p.reference, " ", TH.pill(p.status)),
          TH.h("div", "", p.planName, " - ", TH.money(p.amountInr), " - ", TH.date(p.createdAt)));
        if (p.status === "Failed") {
          line.appendChild(TH.button("Resolve", "btn-outline-secondary mt-1", function () { openResolve(p); }));
        }
        panel.appendChild(line);
      });
    } catch (err) {
      panel.appendChild(TH.h("p", "small text-danger", "Could not load payments."));
    }
  }

  function openResolve(p) {
    payToResolve = p;
    document.getElementById("noteAlerts").replaceChildren();
    document.getElementById("noteText").value = "";
    document.getElementById("noteIntro").textContent =
      "Mark " + p.reference + " as paid and activate the " + p.planName + " plan.";
    modal.show();
  }

  document.getElementById("noteForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!payToResolve) return;
    const note = document.getElementById("noteText").value.trim();
    if (note.length < 5 || note.length > 300) {
      showAlert("noteAlerts", "Note must be 5 to 300 characters.", "warning");
      return;
    }
    await TH.busy(document.getElementById("noteSave"), async function () {
      try {
        await apiRequest("PUT", "/api/staff/payments/" + payToResolve.paymentId + "/resolve", { note: note });
        modal.hide();
        showAlert("alerts", "Payment resolved. The plan is now active.", "success");
        await drawSide();
      } catch (err) {
        TH.fail("noteAlerts", err);
      }
    });
  });

  document.getElementById("replyForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    const box = document.getElementById("replyBody");
    const text = box.value.trim();
    if (!text || text.length > 2000) {
      showAlert("alerts", "Reply must be 1 to 2000 characters.", "warning");
      return;
    }
    await TH.busy(document.getElementById("replySend"), async function () {
      try {
        await apiRequest("POST", "/api/staff/tickets/" + ticketId + "/messages", { body: text });
        box.value = "";
        await loadTicket();
      } catch (err) {
        TH.fail("alerts", err);
      }
    });
  });

  document.getElementById("statusSave").addEventListener("click", async function () {
    const status = document.getElementById("statusSelect").value;
    await TH.busy(this, async function () {
      try {
        await apiRequest("PUT", "/api/staff/tickets/" + ticketId + "/status", { status: status });
        await loadTicket();
        showAlert("alerts", "Status changed to " + status + ".", "success");
      } catch (err) {
        TH.fail("alerts", err);
      }
    });
  });

  document.getElementById("assignBtn").addEventListener("click", async function () {
    await TH.busy(this, async function () {
      try {
        await apiRequest("PUT", "/api/staff/tickets/" + ticketId + "/assign-to-me");
        await loadTicket();
        showAlert("alerts", "Ticket assigned to you.", "success");
      } catch (err) {
        TH.fail("alerts", err);
      }
    });
  });

  await loadTicket();
})();
