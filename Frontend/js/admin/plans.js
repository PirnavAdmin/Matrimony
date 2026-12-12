// admin/plans.js - plan table with create / edit modal. The Free plan has locked fields.

(function () {
  if (!TH.guard("admin", ["Admin"])) return;

  const body = document.getElementById("plansBody");
  const modal = new bootstrap.Modal(document.getElementById("planModal"));
  let editing = null; // the plan being edited, or null when creating

  const f = {
    name: document.getElementById("pName"),
    sort: document.getElementById("pSort"),
    desc: document.getElementById("pDesc"),
    price: document.getElementById("pPrice"),
    days: document.getElementById("pDays"),
    interests: document.getElementById("pInterests"),
    viewers: document.getElementById("pViewers"),
    contact: document.getElementById("pContact"),
    featured: document.getElementById("pFeatured"),
    active: document.getElementById("pActive")
  };

  async function load() {
    TH.messageRow(body, 10, "Loading...");
    try {
      const plans = await apiRequest("GET", "/api/admin/plans");
      if (!plans || plans.length === 0) {
        TH.messageRow(body, 10, "No plans.");
        return;
      }
      body.replaceChildren();
      plans.sort(function (a, b) { return a.sortOrder - b.sortOrder; });
      plans.forEach(function (p) { body.appendChild(buildRow(p)); });
    } catch (err) {
      TH.messageRow(body, 10, "Could not load plans.");
      TH.fail("alerts", err);
    }
  }

  function yesNo(v) { return v ? "Yes" : "No"; }

  function buildRow(p) {
    const edit = TH.button("Edit", "btn-outline-secondary", function () { openModal(p); });
    return TH.h("tr", "",
      TH.h("td", "", p.sortOrder),
      TH.h("td", "", p.name, p.isFree ? " (Free)" : ""),
      TH.h("td", "", TH.money(p.priceInr)),
      TH.h("td", "", p.isFree ? "-" : p.durationDays),
      TH.h("td", "", p.interestsPerMonth === null || p.interestsPerMonth === undefined ? "Unlimited" : p.interestsPerMonth),
      TH.h("td", "", yesNo(p.canSeeProfileViewers)),
      TH.h("td", "", yesNo(p.canSeeContactDetails)),
      TH.h("td", "", yesNo(p.isFeatured)),
      TH.h("td", "", TH.pill(p.isActive ? "Active" : "Inactive")),
      TH.h("td", "", edit));
  }

  function openModal(plan) {
    editing = plan;
    document.getElementById("planAlerts").replaceChildren();
    document.getElementById("planForm").reset();
    document.getElementById("planModalTitle").textContent = plan ? "Edit plan: " + plan.name : "New plan";
    const isFree = !!(plan && plan.isFree);
    document.getElementById("freeNote").classList.toggle("d-none", !isFree);

    f.name.value = plan ? plan.name : "";
    f.sort.value = plan ? plan.sortOrder : 10;
    f.desc.value = plan ? plan.description || "" : "";
    f.price.value = plan ? plan.priceInr : "";
    f.days.value = plan ? plan.durationDays : "";
    f.interests.value = plan && plan.interestsPerMonth !== null ? plan.interestsPerMonth : "";
    f.viewers.checked = plan ? plan.canSeeProfileViewers : false;
    f.contact.checked = plan ? plan.canSeeContactDetails : false;
    f.featured.checked = plan ? plan.isFeatured : false;
    f.active.checked = plan ? plan.isActive : true;

    // Free plan: price, duration and active flag are locked.
    f.price.disabled = isFree;
    f.days.disabled = isFree;
    f.active.disabled = isFree;
    modal.show();
  }

  document.getElementById("newPlanBtn").addEventListener("click", function () { openModal(null); });

  document.getElementById("planForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    const isFree = !!(editing && editing.isFree);

    const name = f.name.value.trim();
    if (name.length < 2 || name.length > 50) {
      showAlert("planAlerts", "Name must be 2 to 50 characters.", "warning");
      return;
    }
    const price = isFree ? editing.priceInr : Number(f.price.value);
    const days = isFree ? editing.durationDays : Number(f.days.value);
    if (!isFree) {
      if (!(price >= 1 && price <= 100000)) {
        showAlert("planAlerts", "Price must be between 1 and 100000.", "warning");
        return;
      }
      if (!(Number.isInteger(days) && days >= 1 && days <= 730)) {
        showAlert("planAlerts", "Duration must be a whole number from 1 to 730 days.", "warning");
        return;
      }
    }
    let interests = null;
    if (f.interests.value !== "") {
      interests = Number(f.interests.value);
      if (!(Number.isInteger(interests) && interests >= 1 && interests <= 1000)) {
        showAlert("planAlerts", "Interests per month must be empty (unlimited) or 1 to 1000.", "warning");
        return;
      }
    }

    const payload = {
      name: name,
      description: f.desc.value.trim(),
      priceInr: price,
      durationDays: days,
      interestsPerMonth: interests,
      canSeeProfileViewers: f.viewers.checked,
      canSeeContactDetails: f.contact.checked,
      isFeatured: f.featured.checked,
      isActive: isFree ? editing.isActive : f.active.checked,
      sortOrder: Number(f.sort.value) || 0
    };

    const save = document.getElementById("planSave");
    await TH.busy(save, async function () {
      try {
        if (editing) await apiRequest("PUT", "/api/admin/plans/" + editing.planId, payload);
        else await apiRequest("POST", "/api/admin/plans", payload);
        modal.hide();
        showAlert("alerts", "Plan saved.", "success");
        await load();
      } catch (err) {
        TH.fail("planAlerts", err);
      }
    });
  });

  load();
})();
