import { convex, getToken, errorMessage } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";
import { requireAuth } from "./guard.js";

const ROLES = ["student", "staff", "security", "admin"];
const STATUSES = ["lost", "potential_match", "found", "returned"];

function userRow(user) {
  const roleOptions = ROLES.map(function (role) {
    return (
      '<option value="' +
      role +
      '"' +
      (role === user.role ? " selected" : "") +
      ">" +
      escapeHtml(roleLabel(role)) +
      "</option>"
    );
  }).join("");

  return (
    "<tr>" +
    "<td>" +
    escapeHtml(user.fullName) +
    "</td>" +
    "<td>" +
    escapeHtml(user.email) +
    "</td>" +
    "<td>" +
    '<select data-user-role="' +
    escapeHtml(user.id) +
    '">' +
    roleOptions +
    "</select>" +
    "</td>" +
    "<td>" +
    formatDate(user.createdAt) +
    "</td>" +
    "<td>" +
    '<button type="button" class="btn btn-outline" data-save-user="' +
    escapeHtml(user.id) +
    '">' +
    escapeHtml(TEXT.saveRoleBtn || "حفظ الدور") +
    "</button> " +
    '<button type="button" class="btn btn-outline" data-edit-user="' +
    escapeHtml(user.id) +
    '">' +
    escapeHtml(TEXT.editBtn || "تعديل") +
    "</button> " +
    '<button type="button" class="btn btn-danger" data-delete-user="' +
    escapeHtml(user.id) +
    '">' +
    escapeHtml(TEXT.deleteBtn || "حذف") +
    "</button>" +
    "</td>" +
    "</tr>"
  );
}

function itemRow(item) {
  const id = item._id;
  const statusOptions = STATUSES.map(function (status) {
    return (
      '<option value="' +
      status +
      '"' +
      (status === item.status ? " selected" : "") +
      ">" +
      escapeHtml(statusLabel(status)) +
      "</option>"
    );
  }).join("");

  return (
    "<tr>" +
    '<td><a href="item-details.html?id=' +
    encodeURIComponent(id) +
    '">' +
    escapeHtml(item.itemName) +
    "</a></td>" +
    "<td>" +
    escapeHtml(categoryLabel(item.category) || item.category) +
    "</td>" +
    "<td>" +
    escapeHtml(locationLabel(item.location) || item.location) +
    "</td>" +
    "<td>" +
    formatDate(item.itemDate) +
    "</td>" +
    "<td>" +
    '<select data-item-status="' +
    escapeHtml(id) +
    '">' +
    statusOptions +
    "</select>" +
    "</td>" +
    "<td>" +
    '<button type="button" class="btn btn-outline" data-save-item="' +
    escapeHtml(id) +
    '">' +
    escapeHtml(TEXT.save || "حفظ") +
    "</button> " +
    '<button type="button" class="btn btn-outline" data-edit-item="' +
    escapeHtml(id) +
    '">' +
    escapeHtml(TEXT.editBtn || "تعديل") +
    "</button> " +
    '<button type="button" class="btn btn-danger" data-delete-item="' +
    escapeHtml(id) +
    '">' +
    escapeHtml(TEXT.deleteBtn || "حذف") +
    "</button>" +
    "</td>" +
    "</tr>"
  );
}

async function loadAdminData() {
  const token = getToken();
  const [stats, users, items] = await Promise.all([
    convex.query(api.admin.stats, { token }),
    convex.query(api.admin.listUsers, { token }),
    convex.query(api.items.search, { token }),
  ]);
  return { stats, users, items };
}

async function applyItemStatus(itemId, newStatus) {
  const token = getToken();
  if (newStatus === "found") {
    await convex.mutation(api.items.markAsFound, { token, itemId });
    return;
  }
  if (newStatus === "returned") {
    const recipient = await askRecipient();
    if (!recipient) return false;
    await convex.mutation(api.items.markReturned, { token, itemId, ...recipient });
    return;
  }
  if (newStatus === "potential_match") {
    await convex.mutation(api.items.updateStatus, { token, itemId, status: "potential_match" });
    return;
  }
  throw new Error(
    TEXT.couldNotUpdateItem ||
      "لا يمكن تغيير الحالة إلى «مفقود» من لوحة الإدارة. استخدم «معثور» أو «تم التسليم»."
  );
}

let usersCache = [];
let itemsCache = [];

function renderItems(items) {
  itemsCache = items || [];
  const table = qs("items-table");
  if (table) table.innerHTML = itemsCache.map(itemRow).join("");
}

function openItemForm(item) {
  const card = qs("item-form-card");
  if (!card || !item) return;
  fillSelect(qs("edit-item-category"), ITEM_CATEGORIES);
  const catSelect = qs("edit-item-category");
  if (item.category && !ITEM_CATEGORIES.includes(item.category)) {
    catSelect.insertAdjacentHTML(
      "beforeend",
      '<option value="' + escapeHtml(item.category) + '">' + escapeHtml(item.category) + "</option>"
    );
  }
  const list = qs("location-list");
  if (list && !list.children.length) {
    list.innerHTML = CAMPUS_LOCATIONS.map(function (l) {
      return '<option value="' + escapeHtml(l) + '"></option>';
    }).join("");
  }
  qs("edit-item-id").value = item._id;
  qs("edit-item-name").value = item.itemName || "";
  catSelect.value = item.category || "";
  qs("edit-item-date").value = item.itemDate || "";
  qs("edit-item-location").value = item.location || "";
  qs("edit-item-description").value = item.description || "";
  card.classList.remove("hidden");
  card.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeItemForm() {
  qs("item-form-card")?.classList.add("hidden");
  qs("item-form")?.reset();
}

async function refreshUsers() {
  usersCache = (await convex.query(api.admin.listUsers, { token: getToken() })) || [];
  const usersTable = qs("users-table");
  if (usersTable) usersTable.innerHTML = usersCache.map(userRow).join("");
  const stats = await convex.query(api.admin.stats, { token: getToken() });
  if (qs("stat-users")) qs("stat-users").textContent = String(stats.totalUsers);
}

function openUserForm(user) {
  const card = qs("user-form-card");
  if (!card) return;
  card.classList.remove("hidden");
  qs("user-id").value = user ? user.id : "";
  qs("user-name").value = user ? user.fullName : "";
  qs("user-email").value = user ? user.email : "";
  qs("user-role").value = user ? user.role : "student";
  qs("user-password").value = "";
  qs("user-password").required = !user;
  qs("user-password-hint")?.classList.toggle("hidden", !user);
  const title = qs("user-form-title");
  if (title) {
    title.textContent = user
      ? TEXT.editUserTitle || "تعديل المستخدم"
      : TEXT.addNewUserTitle || "إضافة مستخدم جديد";
  }
  card.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeUserForm() {
  qs("user-form-card")?.classList.add("hidden");
  qs("user-form")?.reset();
  qs("user-id").value = "";
}

function csvCell(value) {
  return '"' + String(value == null ? "" : value).replace(/"/g, '""') + '"';
}

function countBy(items, key) {
  const map = {};
  items.forEach(function (i) {
    const k = i[key] || "-";
    map[k] = (map[k] || 0) + 1;
  });
  return Object.keys(map)
    .sort(function (a, b) {
      return map[b] - map[a];
    })
    .map(function (k) {
      return [k, map[k]];
    });
}

async function generateSystemReport() {
  const token = getToken();
  const [stats, items] = await Promise.all([
    convex.query(api.admin.stats, { token }),
    convex.query(api.items.search, { token }),
  ]);
  const from = qs("rpt-from")?.value, to = qs("rpt-to")?.value, st = qs("rpt-status")?.value;
  const list = (items || []).filter((i) => (!from || i.itemDate >= from) && (!to || i.itemDate <= to) && (!st || i.status === st));
  const rows = [];
  rows.push([TEXT.rptTitle]);
  rows.push([TEXT.rptGeneratedOn, new Date().toLocaleString(CURRENT_LANG === "ar" ? "ar-SA" : "en-US")]);
  rows.push([]);
  rows.push([TEXT.rptSummary]);
  rows.push([TEXT.rptTotalUsers, stats.totalUsers]);
  rows.push([TEXT.rptTotalItems, list.length]);
  rows.push([TEXT.rptLost, list.filter((i) => i.status === "lost" || i.status === "potential_match").length]);
  rows.push([TEXT.rptFound, list.filter((i) => i.status === "found").length]);
  rows.push([TEXT.rptReturned, list.filter((i) => i.status === "returned").length]);
  rows.push([]);
  rows.push([TEXT.rptByCategory, TEXT.rptCount]);
  countBy(list, "category").forEach(function (r) {
    rows.push([categoryLabel(r[0]) || r[0], r[1]]);
  });
  rows.push([]);
  rows.push([TEXT.rptByLocation, TEXT.rptCount]);
  countBy(list, "location").forEach(function (r) {
    rows.push([locationLabel(r[0]) || r[0], r[1]]);
  });
  rows.push([]);
  rows.push([TEXT.rptItemsList]);
  rows.push([TEXT.colTitle, TEXT.colCategory, TEXT.colLocation, TEXT.colDate, TEXT.colStatus, TEXT.recipientName, TEXT.recipientId, TEXT.recipientPhone, TEXT.recipientNotes]);
  list.forEach(function (i) {
    rows.push([
      i.itemName,
      categoryLabel(i.category) || i.category,
      locationLabel(i.location) || i.location,
      i.itemDate,
      statusLabel(i.status),
      i.recipientName, i.recipientId, i.recipientPhone, i.returnNotes,
    ]);
  });

  const csv = "\uFEFF" + rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "lost-items-report-" + new Date().toISOString().slice(0, 10) + ".csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function init() {
  const ctx = await requireAuth({ active: "admin", roles: ["admin"] });
  if (!ctx) return;

  const alertBox = qs("page-alert");

  try {
    const { stats, users, items } = await loadAdminData();

    if (qs("stat-users")) qs("stat-users").textContent = String(stats.totalUsers);
    if (qs("stat-lost")) qs("stat-lost").textContent = String(stats.lostCount);
    if (qs("stat-found")) qs("stat-found").textContent = String(stats.foundCount);
    if (qs("stat-returned")) qs("stat-returned").textContent = String(stats.returnedCount);

    const usersTable = qs("users-table");
    if (usersTable) {
      usersCache = users || [];
      usersTable.innerHTML = usersCache.map(userRow).join("");
    }

    const itemsTable = qs("items-table");
    if (itemsTable) {
      renderItems(items);
    }
  } catch (err) {
    showAlert(alertBox, errorMessage(err) || TEXT.couldNotLoadAdminData, "error");
    return;
  }

  qs("btn-add-user")?.addEventListener("click", () => openUserForm(null));
  qs("btn-cancel-user")?.addEventListener("click", closeUserForm);

  qs("user-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = qs("user-id").value;
    const payload = {
      token: getToken(),
      fullName: qs("user-name").value.trim(),
      email: qs("user-email").value.trim(),
      role: qs("user-role").value,
    };
    const password = qs("user-password").value;
    try {
      if (id) {
        if (password) payload.password = password;
        await convex.mutation(api.admin.updateUser, { ...payload, userId: id });
        showAlert(alertBox, TEXT.userUpdated || "تم تحديث المستخدم", "success");
      } else {
        await convex.mutation(api.admin.createUser, { ...payload, password });
        showAlert(alertBox, TEXT.userCreated || "تمت إضافة المستخدم", "success");
      }
      closeUserForm();
      await refreshUsers();
    } catch (err) {
      showAlert(alertBox, errorMessage(err) || TEXT.couldNotSaveUser, "error");
    }
  });

  qs("users-table")?.addEventListener("click", async (event) => {
    const editBtn = event.target.closest("[data-edit-user]");
    if (editBtn) {
      const user = usersCache.find((u) => u.id === editBtn.getAttribute("data-edit-user"));
      if (user) openUserForm(user);
      return;
    }
    const delBtn = event.target.closest("[data-delete-user]");
    if (delBtn) {
      if (!confirm(TEXT.confirmDeleteUser || "هل تريد حذف هذا المستخدم؟")) return;
      try {
        await convex.mutation(api.admin.deleteUser, {
          token: getToken(),
          userId: delBtn.getAttribute("data-delete-user"),
        });
        showAlert(alertBox, TEXT.userDeleted || "تم حذف المستخدم", "success");
        await refreshUsers();
      } catch (err) {
        showAlert(alertBox, errorMessage(err) || TEXT.couldNotDeleteUser, "error");
      }
    }
  });

  qs("btn-cancel-item")?.addEventListener("click", closeItemForm);
  qs("item-form")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await convex.mutation(api.items.updateItem, {
        token: getToken(),
        itemId: qs("edit-item-id").value,
        itemName: qs("edit-item-name").value.trim(),
        category: qs("edit-item-category").value,
        description: qs("edit-item-description").value.trim(),
        itemDate: qs("edit-item-date").value,
        location: qs("edit-item-location").value.trim(),
      });
      showAlert(alertBox, TEXT.itemSaved || "تم تحديث العنصر", "success");
      closeItemForm();
      renderItems(await convex.query(api.items.search, { token: getToken() }));
    } catch (err) {
      showAlert(alertBox, errorMessage(err) || TEXT.couldNotSaveItem, "error");
    }
  });

  qs("btn-generate-report")?.addEventListener("click", async (event) => {
    const btn = event.currentTarget;
    setBusy(btn, true, TEXT.loading);
    try {
      await generateSystemReport();
      showAlert(alertBox, TEXT.reportGenerated || "تم تنزيل التقرير", "success");
    } catch (err) {
      showAlert(alertBox, errorMessage(err), "error");
    } finally {
      setBusy(btn, false);
    }
  });

  qs("users-table")?.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-save-user]");
    if (!button) return;
    const userId = button.getAttribute("data-save-user");
    const roleSelect = document.querySelector('[data-user-role="' + userId + '"]');
    if (!roleSelect) return;

    try {
      await convex.mutation(api.admin.setRole, {
        token: getToken(),
        userId,
        role: roleSelect.value,
      });
      showAlert(alertBox, TEXT.userRoleUpdated || "تم تحديث دور المستخدم", "success");
    } catch (err) {
      showAlert(alertBox, errorMessage(err) || TEXT.couldNotUpdateRole, "error");
    }
  });

  qs("items-table")?.addEventListener("click", async (event) => {
    const saveBtn = event.target.closest("[data-save-item]");
    const delBtn = event.target.closest("[data-delete-item]");
    const editItemBtn = event.target.closest("[data-edit-item]");

    if (editItemBtn) {
      const item = itemsCache.find((i) => i._id === editItemBtn.getAttribute("data-edit-item"));
      if (item) openItemForm(item);
      return;
    }

    if (saveBtn) {
      const itemId = saveBtn.getAttribute("data-save-item");
      const statusSelect = document.querySelector('[data-item-status="' + itemId + '"]');
      if (!statusSelect) return;
      try {
        if ((await applyItemStatus(itemId, statusSelect.value)) === false) return;
        showAlert(alertBox, TEXT.itemUpdated || "تم تحديث حالة العنصر", "success");
        const items = await convex.query(api.items.search, { token: getToken() });
        renderItems(items);
        const stats = await convex.query(api.admin.stats, { token: getToken() });
        if (qs("stat-lost")) qs("stat-lost").textContent = String(stats.lostCount);
        if (qs("stat-found")) qs("stat-found").textContent = String(stats.foundCount);
        if (qs("stat-returned")) qs("stat-returned").textContent = String(stats.returnedCount);
      } catch (err) {
        showAlert(alertBox, errorMessage(err) || TEXT.couldNotUpdateItem, "error");
      }
      return;
    }

    if (delBtn) {
      const itemId = delBtn.getAttribute("data-delete-item");
      if (!confirm(TEXT.confirmDeleteItem || "هل تريد حذف هذا العنصر؟")) return;
      try {
        await convex.mutation(api.admin.deleteItem, {
          token: getToken(),
          itemId,
        });
        showAlert(alertBox, TEXT.itemDeleted || "تم حذف العنصر", "success");
        delBtn.closest("tr")?.remove();
        const stats = await convex.query(api.admin.stats, { token: getToken() });
        if (qs("stat-users")) qs("stat-users").textContent = String(stats.totalUsers);
        if (qs("stat-lost")) qs("stat-lost").textContent = String(stats.lostCount);
        if (qs("stat-found")) qs("stat-found").textContent = String(stats.foundCount);
        if (qs("stat-returned")) qs("stat-returned").textContent = String(stats.returnedCount);
      } catch (err) {
        showAlert(alertBox, errorMessage(err) || TEXT.couldNotDeleteItem, "error");
      }
    }
  });
}

init();