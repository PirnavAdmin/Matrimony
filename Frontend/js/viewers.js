// viewers.js - people who viewed my profile (Gold and Platinum). 402 = upgrade needed.

// Card shown when the plan does not include this feature.
function showUpgradeCard(message) {
  const card = el("div", "th-card text-center py-5");
  card.appendChild(el("div", "section-eyebrow", "Gold and Platinum"));
  card.appendChild(el("h2", "h3 mb-2", "See who viewed your profile"));
  card.appendChild(el("p", "text-muted mx-auto", message));
  const link = el("a", "btn th-btn-gold btn-lg", "Upgrade my plan");
  link.href = "plans.html";
  card.appendChild(link);
  document.getElementById("upgradeCard").replaceChildren(card);
}

function createViewerCard(v) {
  const col = el("div", "col-12 col-md-6 col-lg-4");
  const card = el("div", "card profile-card h-100");
  const body = el("div", "card-body d-flex gap-3 align-items-center");
  body.appendChild(createAvatar(v.fullName, v.photoUrl, "small"));
  const info = el("div", "flex-grow-1");
  const link = el("a", "h5 d-block mb-1", v.fullName);
  link.href = "view-profile.html?id=" + encodeURIComponent(v.profileId);
  info.appendChild(link);
  info.appendChild(el("div", "text-muted small", v.age + " years, " + v.location));
  info.appendChild(el("div", "text-muted small", "Viewed " + formatDateTime(v.viewedAt)));
  body.appendChild(info);
  card.appendChild(body);
  col.appendChild(card);
  return col;
}

async function loadViewers() {
  try {
    const viewers = await apiRequest("GET", "/api/profiles/me/viewers");
    const list = document.getElementById("viewerList");
    list.replaceChildren();
    if (viewers.length === 0) {
      list.appendChild(el("div", "col-12", el("div", "alert alert-info", "Nobody has viewed your profile yet.")));
      return;
    }
    for (const v of viewers) list.appendChild(createViewerCard(v));
  } catch (error) {
    if (error.status === 402) {
      showUpgradeCard(error.message);
    } else {
      showAlert("alertBox", error.message, "danger");
    }
  }
}

if (requireRole("User")) {
  loadViewers();
}
