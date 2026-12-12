// ui.js - small helpers shared by the Admin and Support pages.
// Loaded after api.js and layout.js. Everything lives in one object called TH.
// All data is put on the page with textContent / text nodes, never innerHTML.

const TH = {
  // Builds an element: TH.h("td", "text-end", "5", someNode). Strings become text nodes.
  h: function (tag, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (let i = 2; i < arguments.length; i++) {
      const child = arguments[i];
      if (child === null || child === undefined || child === false) continue;
      node.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  },

  // Page start: guard by role, draw the sidebar. Returns false if the user may not be here.
  guard: function (area, roles) {
    // requireRole redirects (and returns false) when nobody is logged in or the role is wrong.
    if (!requireRole.apply(null, roles)) return false;
    renderNavbar(area);
    return true;
  },

  // "Success" -> <span class="th-pill th-pill-success">Success</span>
  pill: function (status) {
    const key = String(status || "").toLowerCase().replace(/[^a-z]/g, "");
    return TH.h("span", "th-pill th-pill-" + key, status || "-");
  },

  money: function (n) {
    if (n === null || n === undefined) return "-";
    return typeof formatInr === "function" ? formatInr(n) : "₹" + Number(n).toLocaleString("en-IN");
  },

  date: function (iso) {
    if (!iso) return "-";
    return typeof formatDate === "function" ? formatDate(iso) : new Date(iso).toLocaleString();
  },

  // Shows an error from a failed apiRequest in the alert box with the given id.
  fail: function (containerId, err) {
    showAlert(containerId, (err && err.message) || "Something went wrong.", "danger");
  },

  // Builds a query string and skips empty values.
  query: function (params) {
    const search = new URLSearchParams();
    Object.keys(params).forEach(function (key) {
      const value = params[key];
      if (value !== "" && value !== null && value !== undefined) search.set(key, value);
    });
    return search.toString();
  },

  // Fills a <tbody> with a single message row.
  messageRow: function (tbody, columns, text) {
    const td = TH.h("td", "th-empty", text);
    td.colSpan = columns;
    tbody.replaceChildren(TH.h("tr", "", td));
  },

  // Draws Previous / Next paging into the container. onGo(pageNumber) loads another page.
  pager: function (containerId, pageNumber, totalPages, totalCount, onGo) {
    const box = document.getElementById(containerId);
    if (!box) return;
    box.replaceChildren();
    if (!totalPages || totalPages < 1) return;

    const prev = TH.h("button", "btn btn-sm btn-outline-secondary", "Previous");
    prev.type = "button";
    prev.disabled = pageNumber <= 1;
    prev.addEventListener("click", function () { onGo(pageNumber - 1); });

    const next = TH.h("button", "btn btn-sm btn-outline-secondary", "Next");
    next.type = "button";
    next.disabled = pageNumber >= totalPages;
    next.addEventListener("click", function () { onGo(pageNumber + 1); });

    const info = TH.h("span", "small text-muted mx-2",
      "Page " + pageNumber + " of " + totalPages + " (" + totalCount + " total)");
    box.appendChild(TH.h("div", "d-flex align-items-center justify-content-end mt-3", prev, info, next));
  },

  // Makes a small button.
  button: function (text, className, onClick) {
    const b = TH.h("button", "btn btn-sm " + className, text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  },

  // Runs an async action while a button is disabled, so a double click cannot send it twice.
  busy: async function (button, action) {
    button.disabled = true;
    try {
      await action();
    } finally {
      button.disabled = false;
    }
  }
};
