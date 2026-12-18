function qs(id) {
  return document.getElementById(id);
}

function showAlert(element, message, type) {
  if (!element) return;
  if (!message) {
    element.className = "alert hidden";
    element.textContent = "";
    return;
  }
  element.className = "alert alert-" + (type || "info");
  element.textContent = message;
}

function setBusy(button, busy, busyLabel) {
  if (!button) return;
  if (busy) {
    button.dataset.originalText = button.textContent;
    button.disabled = true;
    button.textContent = busyLabel || TEXT.loading;
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalText || button.textContent;
  }
}

function formatDate(value) {
  if (!value) return "-";
  var date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(CURRENT_LANG === "ar" ? "ar-SA" : "en-US");
}

function statusBadge(status) {
  var safe = String(status || "").toLowerCase();
  return '<span class="badge badge-' + safe + '">' + escapeHtml(statusLabel(safe) || matchStatusLabel(safe) || safe) + "</span>";
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fillSelect(select, values, firstLabel) {
  if (!select) return;
  var html = firstLabel ? '<option value="">' + escapeHtml(firstLabel) + "</option>" : "";
  values.forEach(function (item) {
    var value = typeof item === "object" ? item.value : item;
    var label = typeof item === "object" ? item.label : item;
    html += '<option value="' + escapeHtml(value) + '">' + escapeHtml(label) + "</option>";
  });
  select.innerHTML = html;
}

function labelOptions(values, map) {
  return values.map(function (value) {
    return { value: value, label: labelFor(map, value) };
  });
}

function publicNav(active) {
  return navLinks(
    [
      { href: "index.html", label: TEXT.home, key: "home" },
      { href: "login.html", label: TEXT.login, key: "login" },
      { href: "register.html", label: TEXT.register, key: "register" }
    ],
    active
  );
}

function appNav(profile, active) {
  var links = [
    { href: "dashboard.html", label: TEXT.dashboard, key: "dashboard" },
    { href: "search.html", label: TEXT.search, key: "search" }
  ];
  if (profile && (profile.role === "student" || profile.role === "staff")) {
    links.push({ href: "report-lost.html", label: TEXT.reportLost, key: "lost" });
    links.push({ href: "my-reports.html", label: TEXT.myReports, key: "mine" });
  }
  if (profile && profile.role === "security") {
    links.push({ href: "report-found.html", label: TEXT.reportFound, key: "found" });
  }
  if (profile && profile.role === "security") {
    links.push({ href: "my-reports.html", label: TEXT.foundItems, key: "mine" });
  }
  if (profile && profile.role === "admin") {
    links.push({ href: "admin.html", label: TEXT.admin, key: "admin" });
    links.push({ href: "report-found.html", label: TEXT.reportFound, key: "found" });
  }
  links.push({ href: "profile.html", label: TEXT.profile, key: "profile" });
  return navLinks(links, active);
}

function navLinks(links, active) {
  return links
    .map(function (link) {
      var cls = link.key === active ? "active" : "";
      return '<a class="' + cls + '" href="' + link.href + '">' + escapeHtml(link.label) + "</a>";
    })
    .join("");
}

function languageToggleHtml() {
  return (
    '<button class="btn btn-outline lang-toggle" type="button" id="lang-toggle-btn">' +
    escapeHtml(TEXT.languageSwitchLabel) +
    "</button>"
  );
}

function bindLanguageToggle() {
  var btn = qs("lang-toggle-btn");
  if (btn) {
    btn.addEventListener("click", function () {
      setLang(CURRENT_LANG === "ar" ? "en" : "ar");
    });
  }
}

function renderPublicLayout(options) {
  renderChrome({
    navHtml: publicNav(options.active),
    actionsHtml:
      '<a class="btn btn-light" href="login.html">' +
      TEXT.login +
      '</a><a class="btn btn-gold" href="register.html">' +
      TEXT.register +
      "</a>" +
      languageToggleHtml()
  });
}

function renderAppLayout(profile, options) {
  renderChrome({
    navHtml: appNav(profile, options.active),
    actionsHtml:
      "<span>" +
      escapeHtml(profile.full_name) +
      " · " +
      escapeHtml(roleLabel(profile.role)) +
      '</span> <button class="btn btn-gold" type="button" id="logout-btn">' +
      TEXT.logout +
      "</button>" +
      languageToggleHtml()
  });
  var logout = qs("logout-btn");
  if (logout) logout.addEventListener("click", handleLogout);
}

function renderChrome(parts) {
  var header = qs("site-header");
  var nav = qs("site-nav");
  var footer = qs("site-footer");
  if (header) {
    header.innerHTML =
      '<div class="header-inner"><div class="brand">' +
      '<img class="brand-logo" src="img/logo.png" alt="' + escapeHtml(TEXT.university) + '">' +
      '<div class="brand-text"><div class="brand-kicker">' +
      escapeHtml(TEXT.university) +
      "</div><div class=\"brand-title\">" +
      escapeHtml(TEXT.appName) +
      '</div></div></div><div class="header-actions">' +
      (parts.actionsHtml || "") +
      "</div></div>";
  }
  if (nav) nav.innerHTML = '<div class="nav-inner">' + parts.navHtml + "</div>";
  if (footer) {
    var refs = [
      { href: "https://www.nu.edu.sa", label: TEXT.refNU },
      { href: "https://www.vision2030.gov.sa", label: TEXT.refVision, logo: "img/vision2030.png" },
      { href: "https://www.my.gov.sa", label: TEXT.refGov, logo: "img/govsa.png" },
      { href: "https://dga.gov.sa", label: TEXT.refDga, logo: "img/dga.png" },
      { href: "https://sdaia.gov.sa", label: TEXT.refSdaia, logo: "img/sdaia.png" }
    ];
    var refsHtml = refs
      .map(function (r) {
        return (
          '<a class="ref-link' + (r.logo ? "" : " no-logo") + '" href="' + r.href + '" target="_blank" rel="noopener noreferrer">' +
          (r.logo
            ? '<img src="' + r.logo + '" alt="" onerror="this.parentNode.classList.add(\'no-logo\');this.remove()">'
            : "") +
          '<span class="ref-text">' + escapeHtml(r.label) + "</span></a>"
        );
      })
      .join("");
    footer.innerHTML =
      '<div class="footer-inner"><div class="footer-refs"><h4>' +
      escapeHtml(TEXT.refsTitle) +
      '</h4><div class="ref-list">' +
      refsHtml +
      '</div></div><div class="footer-copy">' +
      escapeHtml(TEXT.university) +
      " · " +
      escapeHtml(TEXT.college) +
      " · " +
      escapeHtml(TEXT.department) +
      "</div></div>";
  }
  bindLanguageToggle();
}

function renderItemCard(item) {
  var id = item._id || item.id;
  var title = item.itemName || item.title || "";
  var date = item.itemDate || item.item_date;
  var image = item.preview_url
    ? '<img src="' + escapeHtml(item.preview_url) + '" alt="">'
    : '<img src="data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect fill="#ebe6f4" width="100%" height="100%"/><text x="50%" y="50%" text-anchor="middle" fill="#62597a" font-size="16">No image</text></svg>'
      ) +
      '" alt="">';
  return (
    '<article class="card item-card"><a href="item-details.html?id=' +
    encodeURIComponent(id) +
    '">' +
    image +
    '<div class="body"><h3>' +
    escapeHtml(title) +
    "</h3><p class=\"meta\">" +
    escapeHtml(categoryLabel(item.category)) +
    " · " +
    escapeHtml(locationLabel(item.location)) +
    "<br>" +
    formatDate(date) +
    "</p>" +
    statusBadge(item.status) +
    "</div></a></article>"
  );
}

async function attachPreviewImages(items) {
  if (!items.length) return items;
  var client = getSupabase();
  var ids = items.map(function (item) {
    return item.id;
  });
  var result = await client
    .from("item_images")
    .select("item_id, image_url, created_at")
    .in("item_id", ids)
    .order("created_at", { ascending: true });
  if (result.error) throw result.error;
  var map = {};
  (result.data || []).forEach(function (row) {
    if (!map[row.item_id]) map[row.item_id] = row.image_url;
  });
  return items.map(function (item) {
    item.preview_url = map[item.id] || "";
    return item;
  });
}

async function uploadItemImages(itemId, userId, files) {
  var client = getSupabase();
  var uploaded = [];
  var list = Array.prototype.slice.call(files || []);
  if (list.length > APP_CONFIG.maxImagesPerItem) {
    throw new Error("You can upload at most " + APP_CONFIG.maxImagesPerItem + " images.");
  }

  for (var i = 0; i < list.length; i += 1) {
    var file = list[i];
    if (!file.type || file.type.indexOf("image/") !== 0) {
      throw new Error("Only image files can be uploaded.");
    }
    if (file.size > APP_CONFIG.maxImageBytes) {
      throw new Error("Each image must be 5 MB or smaller.");
    }
    var safeName = String(file.name || "image").replace(/[^\w.\-]+/g, "_");
    var path = userId + "/" + itemId + "/" + Date.now() + "-" + i + "-" + safeName;
    var up = await client.storage.from(APP_CONFIG.storageBucket).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type
    });
    if (up.error) throw up.error;
    var pub = client.storage.from(APP_CONFIG.storageBucket).getPublicUrl(path);
    var publicUrl = pub.data && pub.data.publicUrl;
    if (!publicUrl) {
      throw new Error("Could not build a public URL for the uploaded image.");
    }
    var row = await client.from("item_images").insert({
      item_id: itemId,
      image_url: publicUrl,
      storage_path: path
    });
    if (row.error) {
      await client.storage.from(APP_CONFIG.storageBucket).remove([path]);
      throw row.error;
    }
    uploaded.push(publicUrl);
  }
  return uploaded;
}

function askRecipient() {
  return new Promise(function (resolve) {
    var d = document.createElement("dialog");
    d.className = "card recipient-dialog";
    function row(name, label, required) {
      var tag = name === "returnNotes" ? "textarea" : "input";
      return '<div class="form-row"><label>' + escapeHtml(label) + "<" + tag + ' name="' + name + '"' + (required ? " required" : "") + "></" + tag + "></label></div>";
    }
    d.innerHTML = "<form><h3>" + escapeHtml(TEXT.recipientDetailsTitle) + "</h3>" +
      row("recipientName", TEXT.recipientName, true) + row("recipientId", TEXT.recipientId, true) +
      row("recipientPhone", TEXT.recipientPhone) + row("returnNotes", TEXT.recipientNotes, true) +
      '<div class="form-actions"><button class="btn" type="submit">' + (CURRENT_LANG === "ar" ? "تأكيد التسليم" : "Confirm return") +
      '</button> <button class="btn btn-outline" type="button">' + escapeHtml(TEXT.cancel) + "</button></div></form>";
    document.body.appendChild(d);
    function done(value) { d.close(); d.remove(); resolve(value); }
    d.querySelector('[type="button"]').onclick = function () { done(null); };
    d.addEventListener("cancel", function () { done(null); });
    d.querySelector("form").onsubmit = function (e) {
      e.preventDefault();
      var data = {};
      new FormData(e.target).forEach(function (v, k) { data[k] = v.trim(); });
      if (data.recipientName && data.recipientId && data.returnNotes) done(data);
    };
    d.showModal();
  });
}
