// Progress store: localStorage-backed, with JSON export/import.

const KEY = "dsa-portal-progress-v1";

let store = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && data.version === 1 && data.questions) return data;
    }
  } catch (e) {
    console.warn("Could not load progress:", e);
  }
  return { version: 1, startDate: null, lastUpdated: null, questions: {} };
}

function persist() {
  store.lastUpdated = new Date().toISOString();
  localStorage.setItem(KEY, JSON.stringify(store));
}

function entry(qid) {
  const k = String(qid);
  if (!store.questions[k]) store.questions[k] = { status: "todo" };
  return store.questions[k];
}

export function getStatus(qid) {
  return store.questions[String(qid)]?.status || "todo";
}

export function setStatus(qid, status) {
  const e = entry(qid);
  e.status = status;
  if (status === "completed") e.completedAt = new Date().toISOString();
  else delete e.completedAt;
  persist();
}

export function cycleStatus(qid) {
  const order = ["todo", "in-progress", "completed"];
  const next = order[(order.indexOf(getStatus(qid)) + 1) % order.length];
  setStatus(qid, next);
  return next;
}

export function getNotes(qid) {
  return store.questions[String(qid)]?.notes || "";
}
export function saveNotes(qid, text) {
  entry(qid).notes = text;
  persist();
}

export function getCode(qid) {
  return store.questions[String(qid)]?.code ?? null;
}
export function saveCode(qid, text) {
  entry(qid).code = text;
  persist();
}

export function getStartDate() {
  return store.startDate;
}
export function setStartDate(iso) {
  store.startDate = iso;
  persist();
}

export function completedAt(qid) {
  return store.questions[String(qid)]?.completedAt || null;
}

// ---- aggregate stats ----

export function countByStatus(questions) {
  const c = { todo: 0, "in-progress": 0, completed: 0 };
  for (const q of questions) c[getStatus(q.id)]++;
  return c;
}

export function recentCompletions(questions, n = 10) {
  return questions
    .map((q) => ({ q, at: completedAt(q.id) }))
    .filter((x) => x.at)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, n);
}

export function streakDays(questions) {
  const days = new Set(
    questions.map((q) => completedAt(q.id)).filter(Boolean).map((iso) => iso.slice(0, 10))
  );
  let streak = 0;
  const d = new Date();
  // Streak counts today if present, otherwise starts from yesterday.
  if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (days.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

// ---- export / import ----

export function exportJSON() {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `dsa-progress-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function importJSON(file, onDone) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || data.version !== 1 || typeof data.questions !== "object") {
        throw new Error("Not a valid DSA-portal progress file.");
      }
      store = data;
      persist();
      onDone(null);
    } catch (e) {
      onDone(e.message || String(e));
    }
  };
  reader.onerror = () => onDone("Could not read file.");
  reader.readAsText(file);
}
