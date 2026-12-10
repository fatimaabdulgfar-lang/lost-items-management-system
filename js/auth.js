function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function isUniversityEmail(email) {
  if (!isValidEmail(email)) return false;
  var domain = (typeof APP_CONFIG !== "undefined" && APP_CONFIG.allowedEmailDomain) || "";
  if (!domain) return true;
  var suffix = "@" + domain.replace(/^@/, "").toLowerCase();
  return String(email).trim().toLowerCase().endsWith(suffix);
}

function universityEmailHint() {
  if (typeof APP_CONFIG === "undefined" || !APP_CONFIG.allowedEmailDomain) {
    return (typeof TEXT !== "undefined" && TEXT.universityEmailHintDefault) || "Use your university email.";
  }
  return (
    ((typeof TEXT !== "undefined" && TEXT.universityEmailHintDomainPrefix) || "Use your university email ending with") +
    " @" +
    APP_CONFIG.allowedEmailDomain +
    "."
  );
}

function getStoredUser() {
  try {
    var raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}
