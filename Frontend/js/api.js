// api.js - talks to the backend API. Loaded on every page BEFORE layout.js.
// Works from the site root and from pages one folder deep (admin/, support/).

// When the site is opened with VS Code Live Server (port 5500) the API is on a
// different address, so we need the full URL. When the API itself serves the
// site, a relative URL ("") is enough.
const API_BASE = (location.port === "5500" || location.port === "5173") ? "https://localhost:7274" : "";

// SITE_ROOT = address of the site's top folder (the one that holds login.html).
// We work it out from the address of THIS script (js/api.js), so pages that live
// one folder deeper can still build correct links and redirects.
const SITE_ROOT = (function () {
  const script = document.currentScript;
  if (script && script.src) return new URL("..", script.src).href;
  return new URL(".", location.href).href;
})();

// ---------- Session storage (localStorage keeps data after the tab closes) ----------

// Saves the JWT token and the user info ({ userId, fullName, email, role }) after login.
function saveSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

// Returns the saved token, or null when nobody is logged in.
function getToken() {
  return localStorage.getItem("token");
}

// Returns the saved user object or null.
function getUser() {
  const text = localStorage.getItem("user");
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
}

// Returns { token, user } or null when nobody is logged in.
function getSession() {
  const token = getToken();
  if (!token) return null;
  return { token: token, user: getUser() };
}

// Removes token and user (logout).
function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

// True when a token is stored.
function isLoggedIn() {
  return getToken() !== null;
}

// ---------- Photos ----------

// Turns a relative photoUrl ("/uploads/photos/a.jpg") into a full URL.
// Returns null when there is no photo.
function photoSrc(photoUrl) {
  if (!photoUrl) return null;
  return API_BASE + photoUrl;
}

// ---------- Errors ----------

// Builds one readable message from the error body the API sent.
// Business errors look like { message: "..." }.
// Validation errors look like { title: "...", errors: { Field: ["msg", ...] } }.
function buildErrorMessage(data, status) {
  if (data && data.message) return data.message;
  if (data && data.errors) {
    const messages = [];
    for (const field in data.errors) {
      messages.push(...data.errors[field]);
    }
    if (messages.length > 0) return messages.join(" ");
  }
  if (data && data.title) return data.title;
  if (status === 401) return "Please log in again.";
  if (status === 402) return "Please upgrade your plan to use this feature.";
  if (status === 403) return "You are not allowed to do that.";
  if (status === 404) return "Not found.";
  if (status === 423) return "This account is locked. Try again later or contact support.";
  if (status === 429) return "Too many requests. Please wait a while and try again.";
  return "Something went wrong (error " + status + "). Please try again.";
}

// ---------- Main helper ----------

// apiRequest("POST", "/api/auth/login", { email, password })
// - adds the Authorization header when a token exists
// - sends JSON, or FormData (for file upload) without a Content-Type header
//   (the browser sets it, including the multipart boundary)
// - returns the parsed JSON (or null for an empty body)
// - throws Error(message) for any non-2xx answer. The error also has:
//     error.status  HTTP status number (402, 404, 423 ...), 0 if the server was not reached
//     error.code    the "code" field of the body, or null (login: invalid / locked / blocked)
//     error.body    the parsed response body, or null
async function apiRequest(method, path, body) {
  const headers = {};
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  const options = { method: method, headers: headers };
  if (body instanceof FormData) {
    options.body = body;
  } else if (body !== undefined && body !== null) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(API_BASE + path, options);
  } catch (networkError) {
    const down = new Error("Cannot reach the server. Is the API running?");
    down.status = 0;
    down.code = null;
    down.body = null;
    throw down;
  }

  // Read text first: some answers (401, 204) have an empty body, and
  // response.json() would crash on them.
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = null;
    }
  }

  if (response.ok) return data;

  // 401 = missing/expired token: log out and go to the login page.
  // (Login and the public ticket calls never send a token that matters, so
  // they are left alone and just show their message.)
  const isPublicCall = path === "/api/auth/login" || path.indexOf("/api/public/") === 0;
  if (response.status === 401 && !isPublicCall) {
    clearSession();
    window.location.href = SITE_ROOT + "login.html";
    const expired = new Error("Your session has expired. Please log in again.");
    expired.status = 401;
    expired.code = null;
    expired.body = null;
    throw expired;
  }

  const error = new Error(buildErrorMessage(data, response.status));
  error.status = response.status;
  error.code = (data && data.code) ? data.code : null;
  error.body = data;
  throw error;
}
