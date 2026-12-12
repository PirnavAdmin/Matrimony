// view-profile.js - show one profile (view-profile.html?id=5) and send an interest.

let currentProfile = null;

// Adds one "label / value" pair to the details grid.
function addDetail(grid, label, value) {
  if (value === null || value === undefined || value === "") return;
  const col = el("div", "col-6 col-md-4");
  col.appendChild(el("div", "detail-label", label));
  col.appendChild(el("div", "detail-value", String(value)));
  grid.appendChild(col);
}

// Fills the page with the profile data (all via textContent).
function showProfile(p) {
  currentProfile = p;
  document.getElementById("avatarBox").replaceChildren(createAvatar(p.fullName, p.photoUrl, "large"));
  document.getElementById("profileName").textContent = p.fullName;
  document.getElementById("profileSummary").textContent = p.age + " years, " + p.location;

  const grid = document.getElementById("detailsGrid");
  grid.replaceChildren();
  addDetail(grid, "Gender", p.gender);
  addDetail(grid, "Age", p.age);
  addDetail(grid, "Marital status", p.maritalStatus);
  addDetail(grid, "Height", p.heightCm ? p.heightCm + " cm" : null);
  addDetail(grid, "Religion", p.religion);
  addDetail(grid, "Caste", p.caste);
  addDetail(grid, "Mother tongue", p.motherTongue);
  addDetail(grid, "Location", p.location);
  addDetail(grid, "Education", p.education);
  addDetail(grid, "Profession", p.profession);
  addDetail(grid, "Annual income", p.annualIncome);
  addDetail(grid, "Father's name", p.fatherName);
  addDetail(grid, "Mother's name", p.motherName);
  addDetail(grid, "Siblings", p.siblingsCount);
  addDetail(grid, "Family type", p.familyType);
  document.getElementById("aboutText").textContent = p.aboutMe || "Nothing written yet.";

  document.getElementById("profileArea").classList.remove("d-none");

  // Cannot send an interest to yourself.
  const me = getUser();
  if (me && me.userId === p.userId) {
    document.getElementById("interestForm").classList.add("d-none");
    document.getElementById("contactBtn").closest(".card").classList.add("d-none");
    showAlert("interestAlert", "This is your own profile.", "info");
  }
}

// Loads the profile with the id from the address bar.
async function loadProfile() {
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    showAlert("alertBox", "No profile selected. Go back to search.", "warning");
    return;
  }
  try {
    const profile = await apiRequest("GET", "/api/profiles/" + encodeURIComponent(id));
    showProfile(profile);
  } catch (error) {
    showAlert("alertBox", error.message, "danger");
  }
}

// Send Interest form.
const interestForm = document.getElementById("interestForm");
const submitBtn = document.getElementById("submitBtn");
interestForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  clearAlert("interestAlert");
  if (!currentProfile) return;

  const message = document.getElementById("message").value.trim();
  if (message.length > 500) {
    showAlert("interestAlert", "Message can be at most 500 characters.", "danger");
    return;
  }

  const body = { receiverUserId: currentProfile.userId };
  if (message) body.message = message;

  setBusy(submitBtn, true, "Sending...");
  try {
    await apiRequest("POST", "/api/interests", body);
    showAlert("interestAlert", "Interest sent!", "success");
    submitBtn.textContent = "Interest sent";
    // keep the button disabled: one interest per person
  } catch (error) {
    // 402 = monthly limit of the plan reached: offer the plans page.
    // 409 = already sent, 400 = no profile yet, etc. The API message is friendly.
    if (error.status === 402) {
      showUpgradeAlert("interestAlert", error.message);
    } else {
      showAlert("interestAlert", error.message, "warning");
    }
    setBusy(submitBtn, false);
  }
});

// "Show contact details": GET /api/interests/contact/{userId}.
// 402 = plan has no contact access, 403 = interest not accepted yet.
const contactBtn = document.getElementById("contactBtn");
contactBtn.addEventListener("click", async function () {
  clearAlert("contactAlert");
  if (!currentProfile) return;
  setBusy(contactBtn, true, "Loading...");
  try {
    const contact = await apiRequest("GET", "/api/interests/contact/" + encodeURIComponent(currentProfile.userId));
    const box = el("div", "th-contact-box mb-3");
    box.appendChild(el("div", "detail-label", "Email"));
    box.appendChild(el("div", "detail-value mb-2", contact.email));
    box.appendChild(el("div", "detail-label", "Mobile"));
    box.appendChild(el("div", "detail-value", contact.phone ? contact.phone : "Not provided"));
    document.getElementById("contactBox").replaceChildren(box);
    contactBtn.classList.add("d-none");
  } catch (error) {
    if (error.status === 402) {
      showUpgradeAlert("contactAlert", error.message);
    } else {
      // 403: "Contact details are shared only after an interest is accepted."
      showAlert("contactAlert", error.message, "warning");
    }
    setBusy(contactBtn, false);
  }
});

if (requireRole("User")) {
  loadProfile();
}
