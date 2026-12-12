// help.js - my support tickets: list, new ticket form, thread view and reply.
// help.html?category=Payment&paymentId=5 opens the new ticket form with those values filled in.

const panel = document.getElementById("panel");
let myPayments = [];
let activeTicketId = null;

// Builds a labelled form row: returns { row, input }.
function formRow(id, label, input) {
  input.id = id;
  input.classList.add(input.tagName === "SELECT" ? "form-select" : "form-control");
  const row = el("div", "mb-3");
  row.appendChild(el("label", { class: "form-label", for: id }, label));
  row.appendChild(input);
  return row;
}

// Loads and draws the list of my tickets.
async function loadTickets() {
  const list = document.getElementById("ticketList");
  try {
    const tickets = await apiRequest("GET", "/api/tickets/mine");
    list.replaceChildren();
    if (tickets.length === 0) {
      list.appendChild(el("div", "alert alert-info", "You have no tickets yet. Use \"New ticket\" to ask for help."));
      return;
    }
    for (const t of tickets) {
      const item = el("button", "th-ticket-item" + (t.ticketId === activeTicketId ? " active" : ""));
      item.type = "button";
      const top = el("div", "d-flex justify-content-between align-items-start gap-2");
      top.appendChild(el("span", "fw-semibold", t.subject));
      top.appendChild(createStatusBadge(t.status));
      item.appendChild(top);
      item.appendChild(el("div", "small text-muted", t.reference + " \u00B7 " + t.category + " \u00B7 updated " + formatDate(t.updatedAt)));
      item.addEventListener("click", function () { showThread(t.ticketId); });
      list.appendChild(item);
    }
  } catch (error) {
    showAlert("alertBox", error.message, "danger");
  }
}

// Draws the "new ticket" form in the right-hand panel.
function showNewForm(prefill) {
  activeTicketId = null;
  const form = el("form", { novalidate: true });
  form.appendChild(el("h2", "h4 mb-3", "New ticket"));
  const alertBox = el("div");
  alertBox.id = "formAlert";
  form.appendChild(alertBox);

  const category = el("select");
  for (const c of ["Login", "Payment", "Profile", "Other"]) category.appendChild(el("option", "", c));
  form.appendChild(formRow("ticketCategory", "Category", category));
  if (prefill && prefill.category) category.value = prefill.category;

  const subject = el("input", { type: "text", maxlength: "150" });
  form.appendChild(formRow("ticketSubject", "Subject", subject));

  const payment = el("select");
  payment.appendChild(el("option", { value: "" }, "None"));
  for (const p of myPayments) {
    payment.appendChild(el("option", { value: String(p.paymentId) }, p.reference + " - " + p.planName + " - " + formatInr(p.amountInr) + " (" + p.status + ")"));
  }
  form.appendChild(formRow("ticketPayment", "Related payment (optional)", payment));
  if (prefill && prefill.paymentId) payment.value = String(prefill.paymentId);

  const message = el("textarea", { rows: "5", maxlength: "2000" });
  form.appendChild(formRow("ticketMessage", "Message", message));

  const submit = el("button", "btn btn-primary", "Send ticket");
  submit.type = "submit";
  form.appendChild(submit);

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearAlert("formAlert");
    const subjectText = subject.value.trim();
    const messageText = message.value.trim();
    if (!subjectText || !messageText) {
      showAlert("formAlert", "Please write a subject and a message.", "danger");
      return;
    }
    const body = { category: category.value, subject: subjectText, message: messageText };
    if (payment.value) body.relatedPaymentId = Number(payment.value);
    setBusy(submit, true, "Sending...");
    try {
      const ticket = await apiRequest("POST", "/api/tickets", body);
      activeTicketId = ticket.ticketId;
      showThreadView(ticket);
      loadTickets();
    } catch (error) {
      showAlert("formAlert", error.message, "danger");
      setBusy(submit, false);
    }
  });

  panel.replaceChildren(form);
}

// Loads one ticket and shows it.
async function showThread(ticketId) {
  activeTicketId = ticketId;
  panel.replaceChildren(el("p", "text-muted mb-0", "Loading..."));
  try {
    const ticket = await apiRequest("GET", "/api/tickets/" + ticketId);
    showThreadView(ticket);
    loadTickets(); // refresh the highlight
  } catch (error) {
    panel.replaceChildren(el("div", "alert alert-danger", error.message));
  }
}

// Draws a TicketDetail with a reply form.
function showThreadView(ticket) {
  const wrap = el("div");
  wrap.appendChild(renderTicketThread(ticket));

  if (ticket.status === "Closed") {
    wrap.appendChild(el("div", "alert alert-secondary mt-3 mb-0", "This ticket is closed. Please open a new ticket if you need more help."));
    panel.replaceChildren(wrap);
    return;
  }

  const form = el("form", { class: "mt-3", novalidate: true });
  const alertBox = el("div");
  alertBox.id = "replyAlert";
  form.appendChild(alertBox);
  const reply = el("textarea", { rows: "3", maxlength: "2000" });
  form.appendChild(formRow("replyBody", ticket.status === "Resolved" ? "Reply (this reopens the ticket)" : "Your reply", reply));
  const send = el("button", "btn btn-primary", "Send reply");
  send.type = "submit";
  form.appendChild(send);

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearAlert("replyAlert");
    const text = reply.value.trim();
    if (!text) {
      showAlert("replyAlert", "Please write a reply.", "danger");
      return;
    }
    setBusy(send, true, "Sending...");
    try {
      await apiRequest("POST", "/api/tickets/" + ticket.ticketId + "/messages", { body: text });
      showThread(ticket.ticketId);
    } catch (error) {
      showAlert("replyAlert", error.message, "danger");
      setBusy(send, false);
    }
  });
  wrap.appendChild(form);
  panel.replaceChildren(wrap);
}

document.getElementById("newTicketBtn").addEventListener("click", function () { showNewForm(null); });

async function startHelp() {
  try {
    myPayments = await apiRequest("GET", "/api/payments/mine");
  } catch (error) {
    myPayments = []; // the form still works without the payment list
  }
  loadTickets();
  const params = new URLSearchParams(window.location.search);
  if (params.get("paymentId") || params.get("category")) {
    showNewForm({ category: params.get("category"), paymentId: params.get("paymentId") });
  } else {
    panel.replaceChildren(el("p", "text-muted mb-0", "Choose a ticket on the left, or start a new one."));
  }
}

if (requireRole("User")) {
  startHelp();
}
