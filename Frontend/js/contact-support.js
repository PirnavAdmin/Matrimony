// contact-support.js - public page (no login). Send a ticket, then check it with
// reference + email + access code and reply.

const newForm = document.getElementById("newForm");
const newBtn = document.getElementById("newBtn");
const lookupForm = document.getElementById("lookupForm");
const lookupBtn = document.getElementById("lookupBtn");

// The three values needed to read and answer a ticket. Kept only in memory.
let ticketKey = null;

// Shows the thread plus a reply form in the "Check my ticket" card.
function showThread(ticket) {
  const box = document.getElementById("threadBox");
  const wrap = el("div");
  wrap.appendChild(renderTicketThread(ticket));

  if (ticket.status === "Closed") {
    wrap.appendChild(el("div", "alert alert-secondary mt-3 mb-0", "This ticket is closed. Please send a new message if you need more help."));
    box.replaceChildren(wrap);
    return;
  }

  const form = el("form", { class: "mt-3", novalidate: true });
  const alertBox = el("div");
  alertBox.id = "replyAlert";
  form.appendChild(alertBox);
  form.appendChild(el("label", { class: "form-label", for: "replyBody" }, "Your reply"));
  const reply = el("textarea", { id: "replyBody", class: "form-control mb-3", rows: "3", maxlength: "2000" });
  form.appendChild(reply);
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
      await apiRequest("POST", "/api/public/tickets/reply", {
        reference: ticketKey.reference, email: ticketKey.email, accessCode: ticketKey.accessCode, body: text
      });
      await lookup(ticketKey);
    } catch (error) {
      showAlert("replyAlert", error.message, "danger");
      setBusy(send, false);
    }
  });
  wrap.appendChild(form);
  box.replaceChildren(wrap);
}

// POST /api/public/tickets/lookup. A wrong combination gives 404 "Ticket not found."
async function lookup(key) {
  const ticket = await apiRequest("POST", "/api/public/tickets/lookup", key);
  ticketKey = key;
  showThread(ticket);
}

// New ticket form.
newForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  clearAlert("newAlert");
  document.getElementById("newResult").replaceChildren();

  const body = {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    category: document.getElementById("category").value,
    subject: document.getElementById("subject").value.trim(),
    message: document.getElementById("message").value.trim()
  };
  if (body.name.length < 2) { showAlert("newAlert", "Please enter your name.", "danger"); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) { showAlert("newAlert", "Please enter a valid email address.", "danger"); return; }
  if (!body.subject || !body.message) { showAlert("newAlert", "Please write a subject and a message.", "danger"); return; }

  setBusy(newBtn, true, "Sending...");
  try {
    const result = await apiRequest("POST", "/api/public/tickets", body);
    // Show reference and access code: the user must save them.
    const box = el("div", "alert alert-success");
    box.setAttribute("role", "alert");
    box.appendChild(el("div", "fw-semibold mb-2", result.message || "Save your reference and access code to check replies."));
    box.appendChild(el("div", "small", "Reference"));
    box.appendChild(el("div", "th-reference", result.reference));
    box.appendChild(el("div", "small mt-2", "Access code"));
    box.appendChild(el("div", "th-reference", result.accessCode));
    document.getElementById("newResult").replaceChildren(box);
    // Fill the "Check my ticket" form so it is one click away.
    document.getElementById("lookupReference").value = result.reference;
    document.getElementById("lookupEmail").value = body.email;
    document.getElementById("lookupCode").value = result.accessCode;
    newForm.reset();
  } catch (error) {
    // 429 = more than 3 tickets from this email in one hour
    showAlert("newAlert", error.message, error.status === 429 ? "warning" : "danger");
  }
  setBusy(newBtn, false);
});

// Check my ticket form.
lookupForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  clearAlert("lookupAlert");
  document.getElementById("threadBox").replaceChildren();

  const key = {
    reference: document.getElementById("lookupReference").value.trim().toUpperCase(),
    email: document.getElementById("lookupEmail").value.trim(),
    accessCode: document.getElementById("lookupCode").value.trim().toUpperCase()
  };
  if (!key.reference || !key.email || !key.accessCode) {
    showAlert("lookupAlert", "Please fill in the reference, email and access code.", "danger");
    return;
  }

  setBusy(lookupBtn, true, "Checking...");
  try {
    await lookup(key);
  } catch (error) {
    showAlert("lookupAlert", error.message, "danger");
  }
  setBusy(lookupBtn, false);
});
