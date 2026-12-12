// interests.js - Received / Sent tabs with a status filter and Accept / Reject.

const statusFilter = document.getElementById("statusFilter");

// Builds one interest card. kind is "received" or "sent".
function createInterestCard(item, kind) {
  // For received items show the sender; for sent items show the receiver.
  const received = kind === "received";
  const name = received ? item.senderName : item.receiverName;
  const photo = received ? item.senderPhotoUrl : item.receiverPhotoUrl;
  const profileId = received ? item.senderProfileId : item.receiverProfileId;

  const card = el("div", "card mb-3");
  const body = el("div", "card-body d-flex gap-3 flex-wrap");
  body.appendChild(createAvatar(name, photo, "small"));

  const info = el("div", "flex-grow-1");
  const title = el("div", "d-flex flex-wrap align-items-center gap-2");
  const link = el("a", "h5 mb-0", name);
  link.href = "view-profile.html?id=" + encodeURIComponent(profileId);
  title.appendChild(link);
  title.appendChild(createStatusBadge(item.status));
  info.appendChild(title);

  info.appendChild(el("div", "mt-2", item.message ? "\"" + item.message + "\"" : "(no message)"));
  let dates = "Sent: " + formatDate(item.sentAt);
  if (item.respondedAt) dates += "  |  Responded: " + formatDate(item.respondedAt);
  info.appendChild(el("div", "text-muted small mt-1", dates));
  body.appendChild(info);

  // Accept / Reject only for received Pending items.
  if (received && item.status === "Pending") {
    const buttons = el("div", "d-flex gap-2 align-self-center");
    const accept = el("button", "btn btn-success btn-sm", "Accept");
    accept.type = "button";
    const reject = el("button", "btn btn-outline-danger btn-sm", "Reject");
    reject.type = "button";
    accept.addEventListener("click", function () { respond(item.interestId, "accept", accept, reject); });
    reject.addEventListener("click", function () { respond(item.interestId, "reject", accept, reject); });
    buttons.appendChild(accept);
    buttons.appendChild(reject);
    body.appendChild(buttons);
  }

  card.appendChild(body);
  return card;
}

// PUT /api/interests/{id}/accept or /reject, then reload the lists.
async function respond(interestId, action, acceptBtn, rejectBtn) {
  clearAlert("alertBox");
  acceptBtn.disabled = true;
  rejectBtn.disabled = true;
  try {
    await apiRequest("PUT", "/api/interests/" + interestId + "/" + action);
    showAlert("alertBox", action === "accept" ? "Interest accepted." : "Interest rejected.", "success");
  } catch (error) {
    if (error.status === 402) {
      showUpgradeAlert("alertBox", error.message);
    } else {
      showAlert("alertBox", error.message, "danger");
    }
  }
  loadAll();
}

// Loads one list ("received" or "sent") into its tab pane.
async function loadList(kind) {
  const pane = document.getElementById(kind + "Pane");
  const status = statusFilter.value;
  let url = "/api/interests/" + kind;
  if (status) url += "?status=" + encodeURIComponent(status);

  pane.replaceChildren(el("p", "text-muted", "Loading..."));
  try {
    const items = await apiRequest("GET", url);
    pane.replaceChildren();
    if (items.length === 0) {
      pane.appendChild(el("div", "alert alert-info", "No " + kind + " interests" + (status ? " with status " + status : "") + "."));
      return;
    }
    for (const item of items) pane.appendChild(createInterestCard(item, kind));
  } catch (error) {
    pane.replaceChildren();
    showAlert("alertBox", error.message, "danger");
  }
}

// Reloads both tabs.
function loadAll() {
  loadList("received");
  loadList("sent");
}

// Shows how many interests are left this month (from GET /api/subscriptions/me).
async function loadAllowance() {
  try {
    const info = await apiRequest("GET", "/api/subscriptions/me");
    const box = document.getElementById("allowanceBox");
    box.replaceChildren();
    if (info.interestsLeftThisMonth === null) {
      box.appendChild(el("span", "text-muted", info.plan.name + " plan: unlimited interests."));
    } else {
      box.appendChild(el("span", "text-muted", info.plan.name + " plan: " + info.interestsLeftThisMonth + " interests left this month. "));
      if (info.interestsLeftThisMonth === 0) {
        const link = el("a", "fw-semibold", "Upgrade to send more");
        link.href = "plans.html";
        box.appendChild(link);
      }
    }
  } catch (error) {
    // The note is optional; ignore errors.
  }
}

statusFilter.addEventListener("change", loadAll);

if (requireRole("User")) {
  loadAll();
  loadAllowance();
}
