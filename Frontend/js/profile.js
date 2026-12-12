// profile.js - create or edit my profile, and upload a photo.

// Text/number/select fields that map 1:1 to ProfileRequest.
const TEXT_FIELDS = ["religion", "caste", "motherTongue", "location", "education",
  "profession", "annualIncome", "fatherName", "motherName", "aboutMe", "phone"];

let profileExists = false; // false = create mode (POST), true = edit mode (PUT)

const form = document.getElementById("profileForm");
const submitBtn = document.getElementById("submitBtn");

// Returns the trimmed value of an input, or null when it is empty.
function valueOrNull(id) {
  const v = document.getElementById(id).value.trim();
  return v === "" ? null : v;
}

// Reads the form into the ProfileRequest object.
function readForm() {
  const height = document.getElementById("heightCm").value;
  const siblings = document.getElementById("siblingsCount").value;
  return {
    gender: document.getElementById("gender").value,
    dateOfBirth: document.getElementById("dateOfBirth").value,
    religion: valueOrNull("religion"),
    caste: valueOrNull("caste"),
    motherTongue: valueOrNull("motherTongue"),
    maritalStatus: document.getElementById("maritalStatus").value,
    heightCm: height === "" ? null : Number(height),
    location: document.getElementById("location").value.trim(),
    education: document.getElementById("education").value.trim(),
    profession: document.getElementById("profession").value.trim(),
    annualIncome: valueOrNull("annualIncome"),
    fatherName: valueOrNull("fatherName"),
    motherName: valueOrNull("motherName"),
    siblingsCount: siblings === "" ? 0 : Number(siblings),
    familyType: valueOrNull("familyType"),
    phone: valueOrNull("phone"),
    aboutMe: valueOrNull("aboutMe")
  };
}

// Fills the form from a ProfileResponse (edit mode).
function fillForm(p) {
  document.getElementById("gender").value = p.gender || "";
  document.getElementById("dateOfBirth").value = p.dateOfBirth ? p.dateOfBirth.substring(0, 10) : "";
  document.getElementById("maritalStatus").value = p.maritalStatus || "";
  document.getElementById("familyType").value = p.familyType || "";
  document.getElementById("heightCm").value = p.heightCm ?? "";
  document.getElementById("siblingsCount").value = p.siblingsCount ?? "";
  for (const id of TEXT_FIELDS) {
    document.getElementById(id).value = p[id] ?? "";
  }
}

// Works out age in years from "yyyy-MM-dd".
function calculateAge(dobText) {
  const dob = new Date(dobText);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const hadBirthday = today.getMonth() > dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate());
  if (!hadBirthday) age--;
  return age;
}

// Same rules as the API. Returns an error message or "".
function validateProfile(d) {
  if (d.gender !== "Male" && d.gender !== "Female") return "Please select a gender.";
  if (!d.dateOfBirth) return "Please enter your date of birth.";
  const age = calculateAge(d.dateOfBirth);
  const minAge = d.gender === "Male" ? 21 : 18;
  if (age < minAge) return "Minimum age is " + minAge + " for " + d.gender + ".";
  if (age > 70) return "Maximum age is 70.";
  if (!d.maritalStatus) return "Please select a marital status.";
  if (d.heightCm !== null && (d.heightCm < 120 || d.heightCm > 220)) return "Height must be between 120 and 220 cm.";
  if (d.siblingsCount < 0 || d.siblingsCount > 20) return "Number of siblings must be 0 to 20.";
  if (!d.location || !d.education || !d.profession) return "Location, education and profession are required.";
  if (d.location.length > 100 || d.education.length > 100 || d.profession.length > 100) return "Location, education and profession can be at most 100 characters.";
  if (d.phone && !/^[6-9][0-9]{9}$/.test(d.phone)) return "Mobile number must be 10 digits and start with 6, 7, 8 or 9.";
  if (d.aboutMe && d.aboutMe.length > 1000) return "About me can be at most 1000 characters.";
  return "";
}

// Switches the page to edit mode and shows the photo section.
function enterEditMode(profile) {
  profileExists = true;
  document.getElementById("pageHeading").textContent = "Edit my profile";
  document.getElementById("photoSection").classList.remove("d-none");
  showPhoto(profile.fullName, profile.photoUrl);
}

// Shows the current photo (or initials) in the preview box.
function showPhoto(name, photoUrl) {
  document.getElementById("photoPreview").replaceChildren(createAvatar(name, photoUrl, "large"));
}

// Loads my profile: 404 means "no profile yet" -> create mode.
async function loadProfile() {
  try {
    const profile = await apiRequest("GET", "/api/profiles/me");
    fillForm(profile);
    enterEditMode(profile);
  } catch (error) {
    // The API answers 404 when there is no profile yet: that means "create mode".
    // Any other error (server down, 500 ...) is shown to the user instead.
    if (error.status === 404) {
      document.getElementById("pageHeading").textContent = "Create my profile";
    } else {
      showAlert("alertBox", error.message, "danger");
    }
  }
}

// Save button: POST (create) or PUT (update).
form.addEventListener("submit", async function (event) {
  event.preventDefault();
  clearAlert("alertBox");

  const data = readForm();
  const problem = validateProfile(data);
  if (problem) {
    showAlert("alertBox", problem, "danger");
    window.scrollTo(0, 0);
    return;
  }

  setBusy(submitBtn, true, "Saving...");
  try {
    let saved;
    if (profileExists) {
      saved = await apiRequest("PUT", "/api/profiles/me", data);
      showAlert("alertBox", "Profile updated.", "success");
    } else {
      saved = await apiRequest("POST", "/api/profiles", data);
      showAlert("alertBox", "Profile created! You can now upload a photo.", "success");
      enterEditMode(saved);
    }
  } catch (error) {
    showAlert("alertBox", error.message, "danger");
  }
  setBusy(submitBtn, false);
  window.scrollTo(0, 0);
});

// Photo upload.
const uploadBtn = document.getElementById("uploadBtn");
uploadBtn.addEventListener("click", async function () {
  clearAlert("photoAlert");
  const file = document.getElementById("photoInput").files[0];
  if (!file) {
    showAlert("photoAlert", "Please choose a photo first.", "danger");
    return;
  }
  const name = file.name.toLowerCase();
  const okType = name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".png");
  if (!okType) {
    showAlert("photoAlert", "Only .jpg, .jpeg and .png files are allowed.", "danger");
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    showAlert("photoAlert", "The photo must be 2 MB or smaller.", "danger");
    return;
  }

  // FormData sends the file as multipart/form-data; field name must be "photo".
  const formData = new FormData();
  formData.append("photo", file);

  setBusy(uploadBtn, true, "Uploading...");
  try {
    const result = await apiRequest("POST", "/api/profiles/me/photo", formData);
    showPhoto(getUser() ? getUser().fullName : "me", result.photoUrl);
    showAlert("photoAlert", "Photo uploaded.", "success");
  } catch (error) {
    showAlert("photoAlert", error.message, "danger");
  }
  setBusy(uploadBtn, false);
});

if (requireRole("User")) {
  loadProfile();
}
