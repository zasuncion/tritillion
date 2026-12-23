// Typo-tolerant matching for one prompt from questions.json.
const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

// Typos allowed, by length of what was typed.
const allowed = (len) => (len <= 4 ? 0 : len <= 8 ? 1 : 2);

// Edit distance, counting a swap of neighboring letters as one typo.
function distance(a, b) {
  let prev2 = [], prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        row[j] = Math.min(row[j], prev2[j - 2] + 1);
    }
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

// Returns {exact: [name, points]}, {suggestions: [[name, points], ...]} or {none: true}.
function match(question, typed) {
  const key = normalize(typed);
  if (Object.hasOwn(question.lookup, key))
    return { exact: question.answers[question.lookup[key]] };

  const digits = (s) => (s.match(/\d+/g) || []).join();
  let best = allowed(key.length), found = new Set();
  for (const [spelling, id] of Object.entries(question.lookup)) {
    // Numbers must be exact: MATH 20C and MATH 21C are different classes.
    if (digits(spelling) !== digits(key) || Math.abs(spelling.length - key.length) > best) continue;
    // Course codes: forgive the department letters only, not the letter after the number.
    if (/\d/.test(key) && spelling.split(/\d+/).pop() !== key.split(/\d+/).pop()) continue;
    const d = distance(key, spelling);
    if (d > best) continue;
    if (d < best) { best = d; found = new Set(); }
    found.add(id);
  }
  if (!found.size || found.size > 3) return { none: true };
  return { suggestions: [...found].map((id) => question.answers[id]) };
}

if (typeof module !== "undefined") module.exports = { match, distance };
