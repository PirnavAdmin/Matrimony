// login.js - login page: POST /api/auth/login, save token + user, go to the role's home page.

// Already logged in? Skip the login page.
if (isLoggedIn()) {
  window.location.href = homeForRole(currentRole());
}

const form = document.getElementById("loginForm");
const submitBtn = document.getElementById("submitBtn");

// Shows an alert with a "Contact support" link under the message.
function showLoginAlert(message, type, extraLine) {
  const box = document.getElementById("alertBox");
  const alert = el("div", "alert alert-" + type);
  alert.setAttribute("role", "alert");
  alert.appendChild(el("div", "", message));
  if (extraLine) alert.appendChild(el("div", "small mt-1", extraLine));
  const link = el("a", "alert-link small d-inline-block mt-1", "Contact support");
  link.href = "contact-support.html";
  alert.appendChild(link);
  box.replaceChildren(alert);
}

// Runs when the form is submitted.
form.addEventListener("submit", async function (event) {
  event.preventDefault();
  clearAlert("alertBox");

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!email || !password) {
    showAlert("alertBox", "Please enter your email and password.", "danger");
    return;
  }

  setBusy(submitBtn, true, "Logging in...");
  try {
    const data = await apiRequest("POST", "/api/auth/login", { email: email, password: password });
    // Keep the token for later requests, and the user info for the UI.
    saveSession(data.token, {
      userId: data.userId,
      fullName: data.fullName,
      email: data.email,
      role: data.role
    });
    // Admin -> admin dashboard, Support -> ticket queue, User -> dashboard.
    window.location.href = homeForRole(data.role);
  } catch (error) {
    // The API sends a "code" for each login problem.
    if (error.status === 423 || error.code === "locked") {
      let when = "";
      if (error.body && error.body.lockoutEndUtc) {
        when = "You can try again after " + formatDateTime(error.body.lockoutEndUtc) + ".";
      }
      showLoginAlert(error.message, "warning", when);
    } else if (error.status === 403 || error.code === "blocked") {
      showLoginAlert(error.message, "danger");
    } else if (error.status === 401 || error.code === "invalid") {
      showAlert("alertBox", error.message, "danger");
    } else {
      showAlert("alertBox", error.message, "danger");
    }
    setBusy(submitBtn, false);
  }
});
