// plans.js - shows the plan cards from GET /api/plans and marks the current plan.

let myInfo = null; // answer of GET /api/subscriptions/me (only for logged-in Users)

// One row in a card's feature list: a tick or a cross with text.
function featureRow(on, text) {
  const li = el("li", on ? "" : "th-feature-off");
  const mark = el("span", on ? "th-tick" : "th-cross", on ? "\u2713" : "\u2717");
  mark.setAttribute("aria-hidden", "true");
  li.appendChild(mark);
  li.appendChild(el("span", "", text));
  li.appendChild(el("span", "visually-hidden", on ? " (included)" : " (not included)"));
  return li;
}

// Builds the button at the bottom of a plan card.
function planAction(plan) {
  const role = currentRole();
  if (role === null) {
    const a = el("a", "btn btn-primary w-100", plan.isFree ? "Register free" : "Login to choose");
    a.href = plan.isFree ? "register.html" : "login.html";
    return a;
  }
  if (role !== "User") return el("div", "text-muted small text-center", "Plans are for member accounts.");
  if (!myInfo) return el("div");

  const current = myInfo.plan.planId === plan.planId;
  if (plan.isFree) {
    return el("div", "text-center", current ? el("span", "th-current-pill", "Current plan") : el("span", "text-muted small", "Included for everyone"));
  }
  // A paid plan the user already has is extended; a cheaper plan than the current one is refused by the API.
  if (!myInfo.plan.isFree && myInfo.plan.priceInr > plan.priceInr) {
    const b = el("button", "btn btn-outline-secondary w-100", "You already have " + myInfo.plan.name);
    b.type = "button";
    b.disabled = true;
    return b;
  }
  const a = el("a", plan.isFeatured ? "btn th-btn-gold w-100" : "btn btn-primary w-100", current ? "Extend " + plan.name : "Choose " + plan.name);
  a.href = "checkout.html?planId=" + encodeURIComponent(plan.planId);
  const wrap = el("div");
  if (current) wrap.appendChild(el("div", "text-center mb-2", el("span", "th-current-pill", "Current plan")));
  wrap.appendChild(a);
  return wrap;
}

// Builds one plan card.
function createPlanCard(plan) {
  const col = el("div", "col-12 col-md-6 col-lg-4");
  const current = myInfo && myInfo.plan.planId === plan.planId;
  const card = el("div", "th-plan" + (plan.isFeatured ? " th-plan-featured" : "") + (current ? " th-plan-current" : ""));
  if (plan.isFeatured) card.appendChild(el("span", "th-badge-featured", "Featured"));

  card.appendChild(el("h2", "th-plan-name", plan.name));
  card.appendChild(el("p", "th-plan-desc", plan.description));
  card.appendChild(el("div", "th-plan-price", plan.isFree ? "Free" : formatInr(plan.priceInr)));
  card.appendChild(el("div", "th-plan-period", plan.isFree ? "No expiry" : "for " + plan.durationDays + " days"));

  const list = el("ul", "th-plan-features");
  list.appendChild(featureRow(true, plan.interestsPerMonth === null ? "Unlimited interests" : plan.interestsPerMonth + " interests a month"));
  list.appendChild(featureRow(plan.canSeeProfileViewers, "See who viewed your profile"));
  list.appendChild(featureRow(plan.canSeeContactDetails, "Contact details after an accepted interest"));
  list.appendChild(featureRow(plan.isFeatured, "Featured first in search"));
  card.appendChild(list);

  card.appendChild(planAction(plan));
  col.appendChild(card);
  return col;
}

async function loadPlans() {
  try {
    if (currentRole() === "User") {
      try {
        myInfo = await apiRequest("GET", "/api/subscriptions/me");
      } catch (e) {
        myInfo = null; // still show the plans
      }
    }
    const plans = await apiRequest("GET", "/api/plans");
    const grid = document.getElementById("planGrid");
    grid.replaceChildren();
    for (const plan of plans) grid.appendChild(createPlanCard(plan));
  } catch (error) {
    showAlert("alertBox", error.message, "danger");
  }
}

loadPlans();
