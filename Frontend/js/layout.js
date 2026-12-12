// layout.js - shared page parts: navbar / sidebar, role guard, alerts, small UI builders.
// Needs api.js to be loaded first. Works from the site root and from pages one
// folder deep (admin/, support/) because every link is built from SITE_ROOT.

// ---------- Small DOM builder ----------

// Builds a DOM element: el("div", "card p-3", "text") or
// el("a", { class: "btn", href: "x.html", onclick: fn }, "Label", otherNode).
// - attrs can be a string (the class name) or an object of attributes.
//   "class" / "text" / "dataset" are special; keys starting with "on" add event listeners.
// - children can be strings, numbers, DOM nodes or arrays of them. null/false are skipped.
// Text is always added as text (never as HTML), so user data is never treated as markup.
function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  if (typeof attrs === "string") {
    node.className = attrs;
  } else if (attrs && typeof attrs === "object") {
    for (const key in attrs) {
      const value = attrs[key];
      if (value === null || value === undefined || value === false) continue;
      if (key === "class" || key === "className") {
        node.className = value;
      } else if (key === "text") {
        node.textContent = value;
      } else if (key === "dataset") {
        for (const d in value) node.dataset[d] = value[d];
      } else if (key.indexOf("on") === 0 && typeof value === "function") {
        node.addEventListener(key.substring(2).toLowerCase(), value);
      } else if (value === true) {
        node.setAttribute(key, "");
      } else {
        node.setAttribute(key, value);
      }
    }
  }
  appendChildren(node, children);
  return node;
}

// Adds strings (as text nodes) and nodes to a parent. Used by el().
function appendChildren(parent, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) {
      appendChildren(parent, child);
    } else if (child instanceof Node) {
      parent.appendChild(child);
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }
}

// ---------- Roles and links ----------

// Address of a page, counted from the site's top folder: pageUrl("admin/users.html").
function pageUrl(path) {
  return SITE_ROOT + path;
}

// Where each role lands after login (spec section 9). Returns a full address.
function homeForRole(role) {
  if (role === "Admin") return pageUrl("admin/dashboard.html");
  if (role === "Support") return pageUrl("support/tickets.html");
  return pageUrl("dashboard.html");
}

// Returns the logged-in role ("User" when an old session has no role), or null.
function currentRole() {
  if (!isLoggedIn()) return null;
  const user = getUser();
  return (user && user.role) ? user.role : "User";
}

// Guard for protected pages: requireRole("User") or requireRole("Admin", "Support").
// Not logged in -> login page. Wrong role -> that role's own home page.
// Returns true when the page may be shown; otherwise it redirects and returns false.
function requireRole(...roles) {
  const role = currentRole();
  if (role === null) {
    window.location.href = pageUrl("login.html");
    return false;
  }
  if (roles.length > 0 && roles.indexOf(role) === -1) {
    window.location.href = homeForRole(role);
    return false;
  }
  return true;
}

// Old name kept for compatibility: only checks that somebody is logged in.
function requireLogin() {
  return requireRole();
}

// Logs out: forget the token and go to the login page.
function logout_() {
  clearSession();
  window.location.href = pageUrl("login.html");
}

// ---------- Navbar (user / public) and sidebar (admin / support) ----------

let navbarDrawn = false; // stops the automatic call from replacing a page's own call

// Brand text "Two ♥ Hearts" with a gold heart between the words.
function createBrand(tag) {
  const brand = el(tag, "th-brand");
  brand.appendChild(document.createTextNode("Two "));
  const heart = el("span", "th-brand-heart", "\u2665");
  heart.setAttribute("aria-hidden", "true");
  brand.appendChild(heart);
  brand.appendChild(document.createTextNode(" Hearts"));
  return brand;
}

// Draws the navigation into <div id="navbar">.
// area: "user" | "admin" | "support" | "public". When left out, the page's
// <body data-area="..."> is used, otherwise "user" (logged-in member) or "public".
// The current page is highlighted using <body data-page="search"> etc.
function renderNavbar(area) {
  const container = document.getElementById("navbar");
  if (!container) return;
  navbarDrawn = true;

  if (!area) area = document.body.dataset.area || (currentRole() === "User" ? "user" : "public");
  const activePage = document.body.dataset.page;

  if (area === "admin" || area === "support") {
    renderSidebar(container, area, activePage);
  } else {
    renderTopNav(container, area, activePage);
  }
}

// Top navigation bar for members and visitors.
function renderTopNav(container, area, activePage) {
  const loggedIn = isLoggedIn();
  const role = currentRole();

  // Links: [page key, text, path]
  let links;
  let accountLinks = [];
  if (loggedIn && area === "user") {
    links = [
      ["search", "Search", "search.html"],
      ["interests", "Interests", "interests.html"],
      ["viewers", "Who viewed me", "viewers.html"],
      ["plans", "Plans", "plans.html"]
    ];
    accountLinks = [
      ["dashboard", "Dashboard", "dashboard.html"],
      ["profile", "My profile", "profile.html"],
      ["subscription", "My subscription", "subscription.html"],
      ["help", "Help and support", "help.html"]
    ];
  } else if (loggedIn) {
    links = [["home", "Back to my area", null]];
  } else {
    links = [
      ["plans", "Plans", "plans.html"],
      ["contact-support", "Contact support", "contact-support.html"],
      ["login", "Login", "login.html"],
      ["register", "Register", "register.html"]
    ];
  }

  const nav = el("nav", "navbar navbar-expand-lg navbar-dark th-navbar");
  nav.setAttribute("aria-label", "Main");
  const inner = el("div", "container");

  const brand = createBrand("a");
  brand.classList.add("navbar-brand");
  brand.href = loggedIn ? homeForRole(role) : pageUrl("index.html");
  inner.appendChild(brand);

  // Hamburger button for small screens (Bootstrap collapse)
  const toggler = el("button", "navbar-toggler");
  toggler.type = "button";
  toggler.setAttribute("data-bs-toggle", "collapse");
  toggler.setAttribute("data-bs-target", "#navMenu");
  toggler.setAttribute("aria-controls", "navMenu");
  toggler.setAttribute("aria-expanded", "false");
  toggler.setAttribute("aria-label", "Toggle navigation");
  toggler.appendChild(el("span", "navbar-toggler-icon"));
  inner.appendChild(toggler);

  const menu = el("div", "collapse navbar-collapse");
  menu.id = "navMenu";
  const list = el("ul", "navbar-nav ms-auto align-items-lg-center");

  for (const [key, text, path] of links) {
    const li = el("li", "nav-item");
    const a = el("a", "nav-link", text);
    a.href = path ? pageUrl(path) : homeForRole(role);
    if (key === activePage) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
    li.appendChild(a);
    list.appendChild(li);
  }

  // "Account" dropdown for members
  if (accountLinks.length > 0) {
    const li = el("li", "nav-item dropdown");
    const toggle = el("a", "nav-link dropdown-toggle", "Account");
    toggle.href = "#";
    toggle.setAttribute("role", "button");
    toggle.setAttribute("data-bs-toggle", "dropdown");
    toggle.setAttribute("aria-expanded", "false");
    li.appendChild(toggle);
    const dropdown = el("ul", "dropdown-menu dropdown-menu-end th-dropdown");
    const user = getUser();
    if (user && user.fullName) {
      dropdown.appendChild(el("li", "", el("span", "dropdown-item-text th-dropdown-name", user.fullName)));
    }
    for (const [key, text, path] of accountLinks) {
      const item = el("a", "dropdown-item", text);
      item.href = pageUrl(path);
      if (key === activePage) item.classList.add("active");
      dropdown.appendChild(el("li", "", item));
    }
    dropdown.appendChild(el("li", "", el("hr", "dropdown-divider")));
    dropdown.appendChild(el("li", "", createLogoutLink("dropdown-item")));
    li.appendChild(dropdown);
    list.appendChild(li);
  } else if (loggedIn) {
    list.appendChild(el("li", "nav-item", createLogoutLink("nav-link")));
  }

  menu.appendChild(list);
  inner.appendChild(menu);
  nav.appendChild(inner);
  container.replaceChildren(nav);
}

// A "Logout" link that clears the session.
function createLogoutLink(className) {
  const logout = el("a", className, "Logout");
  logout.href = "#";
  logout.addEventListener("click", function (event) {
    event.preventDefault();
    logout_();
  });
  return logout;
}

// Left sidebar for the Admin and Support areas (page body uses class "th-dash").
function renderSidebar(container, area, activePage) {
  // [page key, text, path]
  const adminLinks = [
    ["admin-dashboard", "Dashboard", "admin/dashboard.html"],
    ["admin-users", "Users", "admin/users.html"],
    ["admin-plans", "Plans", "admin/plans.html"],
    ["admin-payments", "Payments", "admin/payments.html"],
    ["support-tickets", "Tickets", "support/tickets.html"],
    ["support-payments", "Failed payments", "support/payments.html"]
  ];
  const supportLinks = [
    ["support-tickets", "Tickets", "support/tickets.html"],
    ["support-payments", "Failed payments", "support/payments.html"]
  ];
  const user = getUser();
  const role = currentRole() || (area === "admin" ? "Admin" : "Support");
  // An Admin keeps the full menu on support pages too.
  const links = area === "admin" || role === "Admin" ? adminLinks : supportLinks;

  const aside = el("aside", "th-sidebar");
  aside.setAttribute("aria-label", "Sidebar");

  const head = el("div", "th-sidebar-head");
  const brand = createBrand("a");
  brand.classList.add("th-sidebar-brand");
  brand.href = homeForRole(role);
  head.appendChild(brand);
  head.appendChild(el("div", "th-sidebar-role", area === "admin" ? "Admin area" : "Support area"));

  // Menu button, visible only on small screens
  const toggler = el("button", "btn btn-sm th-sidebar-toggle", "Menu");
  toggler.type = "button";
  toggler.setAttribute("data-bs-toggle", "collapse");
  toggler.setAttribute("data-bs-target", "#sidebarMenu");
  toggler.setAttribute("aria-controls", "sidebarMenu");
  toggler.setAttribute("aria-expanded", "false");
  head.appendChild(toggler);
  aside.appendChild(head);

  const menu = el("div", "collapse th-sidebar-collapse");
  menu.id = "sidebarMenu";
  const nav = el("nav", "th-sidebar-nav");
  nav.setAttribute("aria-label", area === "admin" ? "Admin menu" : "Support menu");
  for (const [key, text, path] of links) {
    const a = el("a", "th-sidebar-link", text);
    a.href = pageUrl(path);
    if (key === activePage) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
    nav.appendChild(a);
  }
  const logout = createLogoutLink("th-sidebar-link th-sidebar-logout");
  nav.appendChild(logout);
  menu.appendChild(nav);

  if (user && user.fullName) {
    const who = el("div", "th-sidebar-user");
    who.appendChild(el("div", "th-sidebar-user-name", user.fullName));
    who.appendChild(el("div", "th-sidebar-user-role", role));
    menu.appendChild(who);
  }
  aside.appendChild(menu);
  container.replaceChildren(aside);
  document.body.classList.add("th-dash");
}

// Adds the site footer at the end of the page (not in admin / support areas).
function renderFooter() {
  if (document.body.classList.contains("th-dash")) return;
  if (document.querySelector("footer.site-footer")) return;
  const footer = el("footer", "site-footer text-center");
  const line = el("div", "container");
  line.appendChild(createBrand("span"));
  line.appendChild(el("div", "site-footer-note", "Where two hearts meet. A team learning project."));
  footer.appendChild(line);
  document.body.appendChild(footer);
}

// ---------- Alerts and buttons ----------

// Shows a Bootstrap alert inside the element with id containerId.
// type: "success", "danger", "warning" or "info".
function showAlert(containerId, message, type) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const alert = el("div", "alert alert-" + (type || "info"), message);
  alert.setAttribute("role", "alert");
  container.replaceChildren(alert);
}

// Shows a warning with a "See plans" link. Used when the API answers 402 (upgrade needed).
function showUpgradeAlert(containerId, message) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const alert = el("div", "alert alert-warning");
  alert.setAttribute("role", "alert");
  alert.appendChild(el("span", "", message + " "));
  const link = el("a", "alert-link", "See plans");
  link.href = pageUrl("plans.html");
  alert.appendChild(link);
  container.replaceChildren(alert);
}

// Removes any alert from the container.
function clearAlert(containerId) {
  const container = document.getElementById(containerId);
  if (container) container.replaceChildren();
}

// Disables a button and shows "Please wait..." while busy; restores it after.
function setBusy(button, busy, busyText) {
  if (busy) {
    button.dataset.originalText = button.textContent;
    button.disabled = true;
    button.textContent = busyText || "Please wait...";
  } else {
    button.disabled = false;
    if (button.dataset.originalText) button.textContent = button.dataset.originalText;
  }
}

// ---------- Avatars and badges ----------

// Returns "RK" for "Ravi Kumar" (first letters of the first two words).
function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  let letters = parts[0].charAt(0);
  if (parts.length > 1) letters += parts[1].charAt(0);
  return letters.toUpperCase();
}

// Returns a photo <img>, or a circle with initials when there is no photo.
// size: "", "small" or "large".
function createAvatar(name, photoUrl, size) {
  const sizeClass = size === "large" ? " th-avatar-lg" : (size === "small" ? " th-avatar-sm" : "");
  const src = photoSrc(photoUrl);
  if (src) {
    const img = el("img", "th-avatar" + sizeClass);
    img.src = src;
    img.alt = "Photo of " + name;
    return img;
  }
  const circle = el("div", "th-avatar th-avatar-initials" + sizeClass, getInitials(name));
  circle.setAttribute("role", "img");
  circle.setAttribute("aria-label", "No photo for " + name);
  return circle;
}

// Returns a coloured status badge. Works for interests, payments, tickets and subscriptions.
function createStatusBadge(status) {
  const colours = {
    Pending: "bg-warning text-dark",
    Accepted: "bg-success",
    Rejected: "bg-danger",
    Success: "bg-success",
    Failed: "bg-danger",
    Refunded: "bg-secondary",
    Active: "bg-success",
    Cancelled: "bg-secondary",
    Open: "bg-warning text-dark",
    InProgress: "bg-info text-dark",
    Resolved: "bg-success",
    Closed: "bg-secondary"
  };
  const labels = { InProgress: "In progress" };
  return el("span", "badge " + (colours[status] || "bg-secondary"), labels[status] || status);
}

// ---------- Formatting ----------

// Formats a number as rupees: 1999 -> "₹1,999", 49.5 -> "₹49.50".
function formatInr(amount) {
  const n = Number(amount);
  if (isNaN(n)) return "";
  const whole = Math.abs(n % 1) < 0.005;
  return "\u20B9" + n.toLocaleString("en-IN", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2
  });
}

// The API sends UTC; add "Z" if missing so the browser reads it as UTC.
function parseUtc(isoString) {
  const text = /Z|[+-]\d\d:\d\d$/.test(isoString) ? isoString : isoString + "Z";
  return new Date(text);
}

// Formats an ISO date string for display, e.g. "12 Dec 2026".
function formatDate(isoString) {
  if (!isoString) return "";
  return parseUtc(isoString).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Formats an ISO date string with the time, e.g. "12 Dec 2026, 14:05".
function formatDateTime(isoString) {
  if (!isoString) return "";
  return parseUtc(isoString).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

// Whole days from now until the given ISO date (0 when already past).
function daysLeft(isoString) {
  if (!isoString) return 0;
  const ms = parseUtc(isoString).getTime() - Date.now();
  return ms <= 0 ? 0 : Math.ceil(ms / 86400000);
}

// ---------- Support ticket thread (used by help.html and contact-support.html) ----------

// Builds a read-only view of a TicketDetail: header line and message bubbles.
function renderTicketThread(ticket) {
  const wrap = el("div", "th-thread");

  const head = el("div", "d-flex flex-wrap align-items-center gap-2 mb-1");
  head.appendChild(el("h2", "h5 mb-0", ticket.subject));
  head.appendChild(createStatusBadge(ticket.status));
  wrap.appendChild(head);
  wrap.appendChild(el("div", "text-muted small mb-3",
    ticket.reference + " \u00B7 " + ticket.category + " \u00B7 opened " + formatDateTime(ticket.createdAt) +
    (ticket.relatedPaymentReference ? " \u00B7 payment " + ticket.relatedPaymentReference : "")));

  const messages = ticket.messages || [];
  for (const m of messages) {
    const bubble = el("div", "th-msg " + (m.isStaff ? "th-msg-staff" : "th-msg-user"));
    const meta = el("div", "th-msg-meta");
    meta.appendChild(el("strong", "", m.senderName));
    meta.appendChild(el("span", "", " \u00B7 " + formatDateTime(m.createdAt)));
    bubble.appendChild(meta);
    bubble.appendChild(el("div", "th-msg-body", m.body));
    wrap.appendChild(bubble);
  }
  return wrap;
}

// ---------- Start-up ----------

// Draw the navbar and footer as soon as the page HTML is ready, unless the page
// already called renderNavbar(area) itself.
document.addEventListener("DOMContentLoaded", function () {
  if (!navbarDrawn) renderNavbar();
  renderFooter();
});
