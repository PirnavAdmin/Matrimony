// admin/users.js - user list with search, block/unblock, role change, unlock, add support staff.

(function () {
  if (!TH.guard("admin", ["Admin"])) return;

  const body = document.getElementById("usersBody");
  const me = getUser(); // { userId, fullName, email, role } saved at login
  let pageNumber = 1;
  const staffModal = new bootstrap.Modal(document.getElementById("staffModal"));

  async function load(page) {
    pageNumber = page || 1;
    TH.messageRow(body, 7, "Loading...");
    const qs = TH.query({
      search: document.getElementById("fSearch").value.trim(),
      role: document.getElementById("fRole").value,
      status: document.getElementById("fStatus").value,
      pageNumber: pageNumber,
      pageSize: 20
    });
    try {
      const data = await apiRequest("GET", "/api/admin/users?" + qs);
      render(data);
    } catch (err) {
      TH.messageRow(body, 7, "Could not load users.");
      TH.fail("alerts", err);
    }
  }

  function render(data) {
    if (!data.items || data.items.length === 0) {
      TH.messageRow(body, 7, "No users match.");
      TH.pager("pager", 1, 0, 0, load);
      return;
    }
    body.replaceChildren();
    data.items.forEach(function (u) { body.appendChild(buildRow(u)); });
    TH.pager("pager", data.pageNumber, data.totalPages, data.totalCount, load);
  }

  function buildRow(u) {
    const isMe = me && u.userId === me.userId;
    const status = TH.h("td", "");
    if (u.isBlocked) status.appendChild(TH.pill("Blocked"));
    else if (u.isLocked) status.appendChild(TH.pill("Locked"));
    else status.appendChild(TH.pill("Active"));

    // Role dropdown: change only after confirmation.
    const roleSelect = TH.h("select", "form-select form-select-sm d-inline-block w-auto");
    roleSelect.setAttribute("aria-label", "Role of " + u.fullName);
    ["User", "Support", "Admin"].forEach(function (r) {
      const opt = TH.h("option", "", r);
      opt.value = r;
      roleSelect.appendChild(opt);
    });
    roleSelect.value = u.role;
    roleSelect.disabled = isMe;
    roleSelect.addEventListener("change", function () {
      changeRole(u, roleSelect);
    });

    const actions = TH.h("td", "text-nowrap");
    if (!isMe) {
      const blockBtn = TH.button(u.isBlocked ? "Unblock" : "Block",
        u.isBlocked ? "btn-outline-success" : "btn-outline-danger",
        function () { toggleBlock(u, blockBtn); });
      actions.appendChild(blockBtn);
    }
    if (u.isLocked) {
      const unlockBtn = TH.button("Unlock", "btn-outline-secondary ms-1", function () { unlock(u, unlockBtn); });
      actions.appendChild(unlockBtn);
    }

    return TH.h("tr", "",
      TH.h("td", "", u.fullName),
      TH.h("td", "", u.email),
      TH.h("td", "", roleSelect),
      TH.h("td", "", u.currentPlanName || "Free"),
      status,
      TH.h("td", "", TH.date(u.createdAt)),
      actions);
  }

  async function toggleBlock(u, button) {
    const verb = u.isBlocked ? "unblock" : "block";
    if (!confirm("Really " + verb + " " + u.fullName + " (" + u.email + ")?")) return;
    await TH.busy(button, async function () {
      try {
        await apiRequest("PUT", "/api/admin/users/" + u.userId + "/" + verb);
        showAlert("alerts", u.fullName + " was " + verb + "ed.", "success");
        await load(pageNumber);
      } catch (err) {
        TH.fail("alerts", err);
      }
    });
  }

  async function changeRole(u, select) {
    const newRole = select.value;
    if (!confirm("Change the role of " + u.fullName + " from " + u.role + " to " + newRole + "?")) {
      select.value = u.role;
      return;
    }
    select.disabled = true;
    try {
      await apiRequest("PUT", "/api/admin/users/" + u.userId + "/role", { role: newRole });
      showAlert("alerts", "Role of " + u.fullName + " is now " + newRole + ".", "success");
    } catch (err) {
      TH.fail("alerts", err);
    }
    await load(pageNumber);
  }

  async function unlock(u, button) {
    await TH.busy(button, async function () {
      try {
        await apiRequest("POST", "/api/staff/users/" + u.userId + "/unlock");
        showAlert("alerts", "Account of " + u.fullName + " unlocked.", "success");
        await load(pageNumber);
      } catch (err) {
        TH.fail("alerts", err);
      }
    });
  }

  // ----- Add support staff -----
  document.getElementById("addStaffBtn").addEventListener("click", function () {
    document.getElementById("staffForm").reset();
    document.getElementById("staffAlerts").replaceChildren();
    staffModal.show();
  });

  document.getElementById("staffForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    const fullName = document.getElementById("sName").value.trim();
    const email = document.getElementById("sEmail").value.trim();
    const password = document.getElementById("sPassword").value;
    if (!fullName || !email || !password) {
      showAlert("staffAlerts", "Name, email and password are required.", "warning");
      return;
    }
    const save = document.getElementById("staffSave");
    await TH.busy(save, async function () {
      try {
        await apiRequest("POST", "/api/admin/staff", { fullName: fullName, email: email, password: password });
        staffModal.hide();
        showAlert("alerts", "Support account created for " + email + ".", "success");
        await load(1);
      } catch (err) {
        TH.fail("staffAlerts", err);
      }
    });
  });

  document.getElementById("filterForm").addEventListener("submit", function (event) {
    event.preventDefault();
    load(1);
  });

  load(1);
})();
