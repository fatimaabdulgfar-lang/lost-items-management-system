var CONVEX_URL = "https://steady-bulldog-890.ap-southeast-2.convex.cloud";
window.CONVEX_URL = CONVEX_URL;
var ALLOWED_EMAIL_DOMAIN = "";

var APP_CONFIG = {
  convexUrl: CONVEX_URL,
  allowedEmailDomain: ALLOWED_EMAIL_DOMAIN,
  matchThreshold: 40,
  maxImagesPerItem: 6,
  maxImageBytes: 5 * 1024 * 1024
};

var ITEM_CATEGORIES = [
  "ID Card", "Phone", "Wallet", "Keys", "Book / Notes",
  "Bag", "Laptop / Tablet", "Clothing", "Headphones", "Other"
];

var CAMPUS_LOCATIONS = [
  "College of Computer Science and Information System",
  "Main Library", "Student Affairs", "Administration Building",
  "Cafeteria", "Mosque", "Sports Hall", "Parking Area",
  "Lecture Halls", "Other"
];