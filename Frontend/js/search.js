// search.js - filter form, result cards, pagination, quick "Send Interest".

const PAGE_SIZE = 9;
let currentPage = 1;

const form = document.getElementById("searchForm");
const submitBtn = document.getElementById("submitBtn");

// Builds the query string from the filters; empty values are skipped.
function buildQuery(page) {
  const params = new URLSearchParams();
  const ids = ["minAge", "maxAge", "gender", "city", "education", "profession"];
  for (const id of ids) {
    const value = document.getElementById(id).value.trim();
    if (value !== "") params.set(id, value);
  }
  params.set("pageNumber", page);
  params.set("pageSize", PAGE_SIZE);
  return params.toString();
}

// Checks age filters before calling the API. Returns message or "".
function validateFilters() {
  const min = document.getElementById("minAge").value;
  const max = document.getElementById("maxAge").value;
  if (min !== "" && (Number(min) < 18 || Number(min) > 70)) return "Min age must be between 18 and 70.";
  if (max !== "" && (Number(max) < 18 || Number(max) > 70)) return "Max age must be between 18 and 70.";
  if (min !== "" && max !== "" && Number(min) > Number(max)) return "Min age cannot be greater than max age.";
  return "";
}

// Builds one result card for a search item.
function createCard(item) {
  const col = el("div", "col-12 col-md-6 col-lg-4");
  const card = el("div", "card profile-card h-100" + (item.isFeatured ? " th-featured" : ""));
  const body = el("div", "card-body");
  // Platinum members are featured: gold ribbon on the card.
  if (item.isFeatured) body.appendChild(el("span", "th-badge-featured", "Featured"));

  const top = el("div", "d-flex gap-3 align-items-center mb-3");
  top.appendChild(createAvatar(item.fullName, item.photoUrl));
  const info = el("div");
  info.appendChild(el("h2", "h5 mb-1", item.fullName));
  info.appendChild(el("div", "text-muted", item.age + " years, " + item.gender));
  top.appendChild(info);
  body.appendChild(top);

  body.appendChild(el("div", "", "Location: " + item.location));
  body.appendChild(el("div", "", "Education: " + item.education));
  body.appendChild(el("div", "mb-3", "Profession: " + item.profession));

  const actions = el("div", "d-flex flex-wrap gap-2 align-items-center");
  const view = el("a", "btn btn-outline-primary btn-sm", "View Profile");
  view.href = "view-profile.html?id=" + encodeURIComponent(item.profileId);
  actions.appendChild(view);

  if (item.interestStatus === null || item.interestStatus === undefined) {
    const send = el("button", "btn btn-primary btn-sm", "Send Interest");
    send.type = "button";
    send.addEventListener("click", function () { quickSend(item, send); });
    actions.appendChild(send);
  } else {
    actions.appendChild(createStatusBadge(item.interestStatus));
  }
  body.appendChild(actions);

  card.appendChild(body);
  col.appendChild(card);
  return col;
}

// Quick "Send Interest" from a card (no message).
async function quickSend(item, button) {
  setBusy(button, true, "Sending...");
  try {
    await apiRequest("POST", "/api/interests", { receiverUserId: item.userId });
    showAlert("alertBox", "Interest sent to " + item.fullName + ".", "success");
    loadResults(currentPage); // refresh so the badge shows "Pending"
  } catch (error) {
    // 402 = the plan's monthly interest limit is reached.
    if (error.status === 402) {
      showUpgradeAlert("alertBox", error.message);
    } else {
      showAlert("alertBox", error.message, "warning");
    }
    setBusy(button, false);
  }
}

// Draws Previous / "Page X of Y" / Next.
function renderPagination(data) {
  const nav = document.getElementById("pagination");
  nav.replaceChildren();
  if (data.totalPages <= 1) return;

  const prev = el("button", "btn btn-outline-primary btn-sm", "Previous");
  prev.type = "button";
  prev.disabled = data.pageNumber <= 1;
  prev.addEventListener("click", function () { loadResults(data.pageNumber - 1); });

  const next = el("button", "btn btn-outline-primary btn-sm", "Next");
  next.type = "button";
  next.disabled = data.pageNumber >= data.totalPages;
  next.addEventListener("click", function () { loadResults(data.pageNumber + 1); });

  nav.appendChild(prev);
  nav.appendChild(el("span", "", "Page " + data.pageNumber + " of " + data.totalPages));
  nav.appendChild(next);
}

// Calls GET /api/search for the given page and shows the cards.
async function loadResults(page) {
  const results = document.getElementById("results");
  setBusy(submitBtn, true, "Searching...");
  try {
    const data = await apiRequest("GET", "/api/search?" + buildQuery(page));
    currentPage = data.pageNumber;
    results.replaceChildren();

    if (data.items.length === 0) {
      const empty = el("div", "col-12");
      empty.appendChild(el("div", "alert alert-info", "No profiles found. Try changing your filters."));
      results.appendChild(empty);
    } else {
      for (const item of data.items) results.appendChild(createCard(item));
    }
    renderPagination(data);
  } catch (error) {
    results.replaceChildren();
    document.getElementById("pagination").replaceChildren();
    showAlert("alertBox", error.message, "danger");
  }
  setBusy(submitBtn, false);
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  clearAlert("alertBox");
  const problem = validateFilters();
  if (problem) {
    showAlert("alertBox", problem, "danger");
    return;
  }
  loadResults(1);
});

document.getElementById("resetBtn").addEventListener("click", function () {
  form.reset();
  clearAlert("alertBox");
  loadResults(1);
});

if (requireRole("User")) {
  loadResults(1); // show everyone on first visit
}
