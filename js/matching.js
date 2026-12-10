/**
 * Explainable matching (not AI, not image recognition).
 *
 * Score out of 100:
 *  - Same category: 40
 *  - Similar location: up to 25
 *  - Close dates: up to 20
 *  - Similar title words: up to 10
 *  - Similar description words: up to 5
 *
 * A record is stored when score >= APP_CONFIG.matchThreshold.
 */
function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

function tokenSet(value) {
  return new Set(
    normalizeText(value)
      .split(/[^a-z0-9\u0600-\u06ff]+/i)
      .filter(function (word) {
        return word.length > 2;
      })
  );
}

function jaccard(a, b) {
  var A = tokenSet(a);
  var B = tokenSet(b);
  if (!A.size || !B.size) return 0;
  var inter = 0;
  A.forEach(function (word) {
    if (B.has(word)) inter += 1;
  });
  var union = A.size + B.size - inter;
  return union ? inter / union : 0;
}

function locationScore(left, right) {
  var a = normalizeText(left);
  var b = normalizeText(right);
  if (!a || !b) return 0;
  if (a === b) return 25;
  if (a.indexOf(b) !== -1 || b.indexOf(a) !== -1) return 18;
  return Math.round(jaccard(a, b) * 25);
}

function dateScore(left, right) {
  if (!left || !right) return 0;
  var diff = Math.abs(new Date(left).getTime() - new Date(right).getTime()) / 86400000;
  if (diff <= 2) return 20;
  if (diff <= 7) return 14;
  if (diff <= 14) return 8;
  if (diff <= 30) return 4;
  return 0;
}

function computeMatchScore(lostItem, foundItem) {
  var score = 0;
  if (
    normalizeText(lostItem.category) &&
    normalizeText(lostItem.category) === normalizeText(foundItem.category)
  ) {
    score += 40;
  }
  score += locationScore(lostItem.location, foundItem.location);
  score += dateScore(lostItem.item_date, foundItem.item_date);
  score += Math.round(jaccard(lostItem.title, foundItem.title) * 10);
  score += Math.round(jaccard(lostItem.description, foundItem.description) * 5);
  return Math.max(0, Math.min(100, Math.round(score)));
}

function matchBreakdown(lostItem, foundItem) {
  return {
    category:
      normalizeText(lostItem.category) &&
      normalizeText(lostItem.category) === normalizeText(foundItem.category)
        ? 40
        : 0,
    location: locationScore(lostItem.location, foundItem.location),
    date: dateScore(lostItem.item_date, foundItem.item_date),
    title: Math.round(jaccard(lostItem.title, foundItem.title) * 10),
    description: Math.round(jaccard(lostItem.description, foundItem.description) * 5)
  };
}

async function findAndStoreMatches(newItem) {
  var client = getSupabase();
  var oppositeStatus = newItem.status === "lost" ? "found" : "lost";
  var query = await client
    .from("items")
    .select("id, title, description, category, item_date, location, status")
    .eq("status", oppositeStatus);

  if (query.error) throw query.error;

  var created = [];
  var candidates = query.data || [];

  for (var i = 0; i < candidates.length; i += 1) {
    var other = candidates[i];
    var lostItem = newItem.status === "lost" ? newItem : other;
    var foundItem = newItem.status === "found" ? newItem : other;
    var score = computeMatchScore(lostItem, foundItem);
    if (score < APP_CONFIG.matchThreshold) continue;

    var existing = await client
      .from("match_records")
      .select("id")
      .eq("lost_item_id", lostItem.id)
      .eq("found_item_id", foundItem.id)
      .maybeSingle();

    if (existing.error) throw existing.error;
    if (existing.data) continue;

    var inserted = await client.from("match_records").insert({
      lost_item_id: lostItem.id,
      found_item_id: foundItem.id,
      match_score: score,
      status: "possible"
    }).select("id, match_score, status").single();

    if (inserted.error) {
      if (inserted.error.code === "23505") continue;
      throw inserted.error;
    }
    created.push({
      id: inserted.data.id,
      lost_item_id: lostItem.id,
      found_item_id: foundItem.id,
      match_score: score,
      status: "possible",
      counterpart: other
    });
  }

  created.sort(function (a, b) {
    return b.match_score - a.match_score;
  });
  return created;
}
