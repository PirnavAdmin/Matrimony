// register.js - register page: validate, POST /api/auth/register, go to login.

const form = document.getElementById("registerForm");
const submitBtn = document.getElementById("submitBtn");

// Checks the form values with the same rules as the API.
// Returns an error message, or "" when everything is fine.
function validateRegister(fullName, email, password, confirmPassword) {
  if (fullName.length < 2 || fullName.length > 100) return "Full name must be 2 to 100 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) return "Please enter a valid email address.";
  if (password.length < 8 || password.length > 100) return "Password must be 8 to 100 characters.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return "Password needs at least one letter and one digit.";
  if (password !== confirmPassword) return "Password and confirm password do not match.";
  return "";
}

// Runs when the form is submitted.
form.addEventListener("submit", async function (event) {
  event.preventDefault(); // stop the browser from reloading the page
  clearAlert("alertBox");

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  const problem = validateRegister(fullName, email, password, confirmPassword);
  if (problem) {
    showAlert("alertBox", problem, "danger");
    return;
  }

  setBusy(submitBtn, true, "Registering...");
  try {
    await apiRequest("POST", "/api/auth/register", {
      fullName: fullName,
      email: email,
      password: password,
      confirmPassword: confirmPassword
    });
    showAlert("alertBox", "Registration successful! Taking you to the login page...", "success");
    setTimeout(function () { window.location.href = "login.html"; }, 1500);
  } catch (error) {
    showAlert("alertBox", error.message, "danger");
    setBusy(submitBtn, false);
  }
});
