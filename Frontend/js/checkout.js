// checkout.js - simulated card payment (checkout.html?planId=2).
// The full card number and CVV stay in the browser. Only planId, cardHolderName
// and cardLast4 are sent to the server.

let plan = null;
const payForm = document.getElementById("payForm");
const payBtn = document.getElementById("payBtn");
const numberInput = document.getElementById("cardNumber");
const expiryInput = document.getElementById("cardExpiry");
const cvvInput = document.getElementById("cardCvv");

// Luhn check: the standard test every real card number passes.
function passesLuhn(digits) {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits.charAt(i));
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

// Same rules as the API plus the card checks. Returns an error message or "".
function validateCard(name, digits, expiry, cvv) {
  if (name.length < 2 || name.length > 100) return "Name on card must be 2 to 100 characters.";
  if (digits.length < 13 || digits.length > 19) return "Card number must have 13 to 19 digits.";
  if (!passesLuhn(digits)) return "This card number is not valid. Please check it.";
  const m = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!m) return "Enter the expiry as MM/YY.";
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return "Expiry month must be 01 to 12.";
  const now = new Date();
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return "This card has expired.";
  if (!/^\d{3,4}$/.test(cvv)) return "CVV must be 3 or 4 digits.";
  return "";
}

// Groups the card number in fours while typing.
numberInput.addEventListener("input", function () {
  const digits = numberInput.value.replace(/\D/g, "").substring(0, 19);
  numberInput.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
});

// Adds the slash in the expiry while typing.
expiryInput.addEventListener("input", function () {
  const digits = expiryInput.value.replace(/\D/g, "").substring(0, 4);
  expiryInput.value = digits.length > 2 ? digits.substring(0, 2) + "/" + digits.substring(2) : digits;
});

// Fills the right-hand summary card.
function showSummary(p, info) {
  const card = document.getElementById("summaryCard");
  card.replaceChildren();
  card.appendChild(el("div", "section-eyebrow", "Order summary"));
  card.appendChild(el("h2", "th-plan-name", p.name));
  card.appendChild(el("p", "text-muted", p.description));
  card.appendChild(el("div", "th-plan-price", formatInr(p.priceInr)));
  card.appendChild(el("div", "th-plan-period", "for " + p.durationDays + " days, one-time payment"));
  const notes = el("ul", "small text-muted ps-3 mb-0");
  notes.appendChild(el("li", "", p.interestsPerMonth === null ? "Unlimited interests" : p.interestsPerMonth + " interests a month"));
  if (p.canSeeProfileViewers) notes.appendChild(el("li", "", "See who viewed your profile"));
  if (p.canSeeContactDetails) notes.appendChild(el("li", "", "Contact details after an accepted interest"));
  if (p.isFeatured) notes.appendChild(el("li", "", "Featured first in search"));
  card.appendChild(notes);

  if (info && !info.plan.isFree && info.subscription) {
    const same = info.plan.planId === p.planId;
    card.appendChild(el("div", "alert alert-info small mt-3 mb-0", same
      ? "You already have " + p.name + " until " + formatDate(info.subscription.endUtc) + ". This payment extends it by " + p.durationDays + " days."
      : "You have " + info.plan.name + " until " + formatDate(info.subscription.endUtc) + ". If you buy a higher plan, your current one ends and the new one starts now. No refund of the remaining days (no proration)."));
  } else {
    card.appendChild(el("div", "small text-muted mt-3", "If you later switch to a higher plan, the new plan starts immediately (no proration)."));
  }
}

async function loadPlan() {
  const id = new URLSearchParams(window.location.search).get("planId");
  if (!id) {
    showAlert("alertBox", "No plan selected. Please choose a plan first.", "warning");
    document.getElementById("checkoutArea").classList.add("d-none");
    return;
  }
  try {
    const [plans, info] = await Promise.all([
      apiRequest("GET", "/api/plans"),
      apiRequest("GET", "/api/subscriptions/me").catch(function () { return null; })
    ]);
    plan = plans.find(function (p) { return String(p.planId) === id; });
    if (!plan || plan.isFree) {
      showAlert("alertBox", "That plan is not available for purchase.", "warning");
      document.getElementById("checkoutArea").classList.add("d-none");
      return;
    }
    showSummary(plan, info);
    payBtn.textContent = "Pay " + formatInr(plan.priceInr);
    payBtn.dataset.originalText = payBtn.textContent;
    payBtn.disabled = false;
  } catch (error) {
    showAlert("alertBox", error.message, "danger");
  }
}

payForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  clearAlert("payAlert");
  if (!plan) return;

  const name = document.getElementById("cardHolder").value.trim();
  const digits = numberInput.value.replace(/\D/g, "");
  const expiry = expiryInput.value.trim();
  const cvv = cvvInput.value;

  const problem = validateCard(name, digits, expiry, cvv);
  if (problem) {
    showAlert("payAlert", problem, "danger");
    return;
  }

  // Only these three values leave the browser.
  const body = { planId: plan.planId, cardHolderName: name, cardLast4: digits.slice(-4) };

  setBusy(payBtn, true, "Processing payment...");
  let keepDisabled = false;
  try {
    const payment = await apiRequest("POST", "/api/payments/checkout", body);
    // Forget the sensitive values right away.
    numberInput.value = "";
    cvvInput.value = "";
    expiryInput.value = "";
    if (payment.status === "Success") {
      keepDisabled = true;
      showAlert("payAlert", "Payment successful. Your " + payment.planName + " plan is active. Reference " + payment.reference + ".", "success");
      setTimeout(function () {
        window.location.href = "subscription.html?paid=" + encodeURIComponent(payment.reference);
      }, 1500);
    } else {
      const box = document.getElementById("payAlert");
      const alert = el("div", "alert alert-danger");
      alert.setAttribute("role", "alert");
      alert.appendChild(el("div", "fw-semibold", "Payment failed"));
      alert.appendChild(el("div", "", payment.failureReason || "The payment could not be completed."));
      alert.appendChild(el("div", "small mt-1", "Reference " + payment.reference + ". You were not charged for a plan. You can try another card."));
      const link = el("a", "alert-link d-inline-block mt-2", "Contact support about this payment");
      link.href = "help.html?category=Payment&paymentId=" + encodeURIComponent(payment.paymentId);
      alert.appendChild(link);
      box.replaceChildren(alert);
    }
  } catch (error) {
    // 400 = for example "You already have Platinum until ...". Nothing was charged.
    showAlert("payAlert", error.message, "danger");
  }
  if (!keepDisabled) setBusy(payBtn, false);
});

if (requireRole("User")) {
  loadPlan();
}
