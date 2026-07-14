import { SECTIONS, QUESTIONS, TOTAL, BY_ID, STUDY_PLAN } from "./data/questions.js";
import { STARTERS } from "./data/starters.js";
import { SECTION_GUIDES, PRACTICE_PROMPTS, getPatternGuide } from "./data/study-material.js";
import * as state from "./state.js";
import * as runner from "./runner.js";

const app = document.getElementById("app");

// ---------- small helpers ----------

const DIFF_STYLE = {
  Easy: "text-emerald-700 bg-emerald-50 border-emerald-200",
  Medium: "text-amber-700 bg-amber-50 border-amber-200",
  Hard: "text-rose-700 bg-rose-50 border-rose-200",
};

function diffBadge(d) {
  return `<span class="inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium ${DIFF_STYLE[d]}">${d}</span>`;
}

const STATUS_META = {
  todo: { label: "To do", dot: "border-2 border-slate-300 bg-white" },
  "in-progress": { label: "In progress", dot: "border-2 border-amber-400 bg-amber-100" },
  completed: { label: "Completed", dot: "border-2 border-emerald-500 bg-emerald-500" },
};

function statusDot(qid, size = "w-[18px] h-[18px]") {
  const s = state.getStatus(qid);
  const check = s === "completed"
    ? `<svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>`
    : "";
  return `<button data-status-toggle="${qid}" title="${STATUS_META[s].label} — click to change"
    class="shrink-0 ${size} rounded-full grid place-items-center transition-colors ${STATUS_META[s].dot}">${check}</button>`;
}

function pct(done, total) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

function bar(done, total, color = "bg-indigo-500") {
  return `<div class="h-1.5 rounded-full bg-slate-100 overflow-hidden">
    <div class="h-full rounded-full ${color} transition-all" style="width:${pct(done, total)}%"></div></div>`;
}

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(toast._h);
  toast._h = setTimeout(() => t.classList.add("hidden"), 2500);
}

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ---------- sidebar ----------

function renderSidebar() {
  const nav = document.getElementById("sidebar-nav");
  const route = location.hash || "#/dashboard";
  const link = (href, label, extra = "") => {
    const active = route === href || (href !== "#/dashboard" && route.startsWith(href));
    return `<a href="${href}" class="flex items-center justify-between px-3 py-[7px] rounded-lg text-[13px] transition-colors
      ${active ? "bg-indigo-50 text-indigo-700 font-medium" : "text-slate-600 hover:bg-slate-50"}">${label}${extra}</a>`;
  };

  let html = link("#/dashboard", `<span class="flex items-center gap-2"><span class="text-slate-400">◧</span> Dashboard</span>`);
  html += link("#/plan", `<span class="flex items-center gap-2"><span class="text-slate-400">▤</span> Study Plan</span>`);
  html += `<div class="pt-4 pb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Topics</div>`;

  SECTIONS.forEach((sec) => {
    const qs = sec.subs.flatMap((s) => s.questions);
    const done = qs.filter((q) => state.getStatus(q.id) === "completed").length;
    html += link(
      `#/section/${sec.id}`,
      `<span class="truncate">${sec.name}</span>`,
      `<span class="text-[11px] tabular-nums ${done === qs.length ? "text-emerald-600 font-semibold" : "text-slate-400"}">${done}/${qs.length}</span>`
    );
  });
  nav.innerHTML = html;

  const done = QUESTIONS.filter((q) => state.getStatus(q.id) === "completed").length;
  document.getElementById("side-total").textContent = `${TOTAL} curated problems`;
  document.getElementById("topbar-progress").innerHTML =
    `<span class="font-semibold text-slate-700 tabular-nums">${done}</span>/<span class="tabular-nums">${TOTAL}</span> solved
     <div class="w-28 ml-1">${bar(done, TOTAL, "bg-emerald-500")}</div>`;
}

// ---------- views ----------

function viewDashboard() {
  const done = QUESTIONS.filter((q) => state.getStatus(q.id) === "completed").length;
  const inProg = QUESTIONS.filter((q) => state.getStatus(q.id) === "in-progress").length;
  const streak = state.streakDays(QUESTIONS);
  const recent = state.recentCompletions(QUESTIONS, 8);

  const byDiff = { Easy: [0, 0], Medium: [0, 0], Hard: [0, 0] };
  QUESTIONS.forEach((q) => {
    byDiff[q.difficulty][1]++;
    if (state.getStatus(q.id) === "completed") byDiff[q.difficulty][0]++;
  });

  const stat = (label, value, sub, accent = "text-slate-800") => `
    <div class="bg-white border border-slate-200 rounded-xl p-5">
      <div class="text-[11px] font-medium uppercase tracking-wider text-slate-400">${label}</div>
      <div class="mt-1.5 text-3xl font-semibold tabular-nums ${accent}">${value}</div>
      <div class="mt-1 text-xs text-slate-400">${sub}</div>
    </div>`;

  const diffColors = { Easy: "bg-emerald-500", Medium: "bg-amber-500", Hard: "bg-rose-500" };

  app.innerHTML = `
  <div class="fade-in space-y-6">
    <div>
      <h1 class="text-xl font-semibold">Dashboard</h1>
      <p class="text-sm text-slate-500 mt-0.5">Your progress across ${TOTAL} curated interview problems.</p>
    </div>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      ${stat("Solved", done, `of ${TOTAL} problems`, "text-emerald-600")}
      ${stat("Completion", pct(done, TOTAL) + "%", "overall progress", "text-indigo-600")}
      ${stat("In progress", inProg, "problems started")}
      ${stat("Day streak", streak, streak > 0 ? "keep it going 🔥" : "solve one today")}
    </div>

    <div class="grid lg:grid-cols-2 gap-4">
      <div class="bg-white border border-slate-200 rounded-xl p-5">
        <h2 class="text-sm font-semibold mb-4">By difficulty</h2>
        <div class="space-y-4">
          ${Object.entries(byDiff).map(([d, [c, t]]) => `
            <div>
              <div class="flex justify-between text-xs mb-1.5">
                <span class="font-medium text-slate-600">${d}</span>
                <span class="text-slate-400 tabular-nums">${c} / ${t}</span>
              </div>
              ${bar(c, t, diffColors[d])}
            </div>`).join("")}
        </div>
        <h2 class="text-sm font-semibold mt-6 mb-4">By topic</h2>
        <div class="space-y-3">
          ${SECTIONS.map((sec) => {
            const qs = sec.subs.flatMap((s) => s.questions);
            const c = qs.filter((q) => state.getStatus(q.id) === "completed").length;
            return `<a href="#/section/${sec.id}" class="block group">
              <div class="flex justify-between text-xs mb-1">
                <span class="text-slate-600 group-hover:text-indigo-600">${sec.name}</span>
                <span class="text-slate-400 tabular-nums">${c}/${qs.length}</span>
              </div>
              ${bar(c, qs.length)}
            </a>`;
          }).join("")}
        </div>
      </div>

      <div class="space-y-4">
        <div class="bg-white border border-slate-200 rounded-xl p-5">
          <h2 class="text-sm font-semibold mb-3">Continue where you left off</h2>
          ${continueList()}
        </div>
        <div class="bg-white border border-slate-200 rounded-xl p-5">
          <h2 class="text-sm font-semibold mb-3">Recently completed</h2>
          ${recent.length === 0
            ? `<p class="text-sm text-slate-400">Nothing yet — solve your first problem!</p>`
            : `<ul class="divide-y divide-slate-100">${recent.map(({ q, at }) => `
                <li class="py-2 flex items-center justify-between gap-3">
                  <a href="#/question/${q.id}" class="text-sm text-slate-700 hover:text-indigo-600 truncate">${esc(q.title)}</a>
                  <span class="text-[11px] text-slate-400 whitespace-nowrap">${at.slice(0, 10)}</span>
                </li>`).join("")}</ul>`}
        </div>
      </div>
    </div>
  </div>`;
}

function continueList() {
  const inProg = QUESTIONS.filter((q) => state.getStatus(q.id) === "in-progress").slice(0, 3);
  const nextUp = QUESTIONS.find((q) => state.getStatus(q.id) === "todo");
  let items = inProg;
  if (items.length === 0 && nextUp) items = [nextUp];
  if (items.length === 0) return `<p class="text-sm text-slate-400">All done. Incredible.</p>`;
  return `<ul class="space-y-2">${items.map((q) => `
    <li>
      <a href="#/question/${q.id}" class="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition-colors">
        <div class="flex-1 min-w-0">
          <div class="text-sm font-medium text-slate-700 truncate">${esc(q.title)}</div>
          <div class="text-[11px] text-slate-400 mt-0.5">${q.sectionName} · ${q.pattern}</div>
        </div>
        ${diffBadge(q.difficulty)}
        <span class="text-indigo-500">→</span>
      </a>
    </li>`).join("")}</ul>`;
}

// per-section view with filters
let filters = { diff: "All", status: "All" };

function viewSection(sid) {
  const sec = SECTIONS[sid];
  if (!sec) return viewDashboard();
  const qs = sec.subs.flatMap((s) => s.questions);
  const done = qs.filter((q) => state.getStatus(q.id) === "completed").length;

  const pill = (group, value, label) => {
    const active = filters[group] === value;
    return `<button data-filter="${group}:${value}" class="px-3 h-8 rounded-lg text-xs font-medium border transition-colors
      ${active ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"}">${label}</button>`;
  };

  const match = (q) =>
    (filters.diff === "All" || q.difficulty === filters.diff) &&
    (filters.status === "All" || state.getStatus(q.id) === filters.status);

  app.innerHTML = `
  <div class="fade-in space-y-5">
    <div class="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <div class="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1">Section ${sid + 1} of ${SECTIONS.length}</div>
        <h1 class="text-xl font-semibold">${sec.name}</h1>
        <p class="text-sm text-slate-500 mt-0.5">${qs.length} problems · ${done} completed</p>
      </div>
      <div class="w-full sm:w-56">${bar(done, qs.length, "bg-emerald-500")}
        <div class="text-right text-[11px] text-slate-400 mt-1">${pct(done, qs.length)}%</div>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      ${["All", "Easy", "Medium", "Hard"].map((d) => pill("diff", d, d)).join("")}
      <span class="w-px bg-slate-200 mx-1"></span>
      ${pill("status", "All", "Any status")}${pill("status", "todo", "To do")}
      ${pill("status", "in-progress", "In progress")}${pill("status", "completed", "Completed")}
    </div>

    ${sec.subs.map((sub) => {
      const rows = sub.questions.filter(match);
      const subDone = sub.questions.filter((q) => state.getStatus(q.id) === "completed").length;
      return `
      <div class="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div class="px-5 pt-4 pb-3 border-b border-slate-100 bg-slate-50/50">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-sm font-semibold">${sub.name}</h2>
            <span class="text-[11px] text-slate-400 tabular-nums">${subDone}/${sub.questions.length}</span>
          </div>
          <p class="text-xs text-slate-500 mt-1"><span class="font-medium text-indigo-600">Pattern — ${sub.pattern}:</span> ${sub.desc}</p>
        </div>
        ${rows.length === 0
          ? `<div class="px-5 py-4 text-xs text-slate-400">No problems match the current filters.</div>`
          : `<ul class="divide-y divide-slate-50">${rows.map((q) => {
              const s = state.getStatus(q.id);
              const hasRunner = !!STARTERS[q.title];
              return `<li class="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50/70 transition-colors ${s === "completed" ? "opacity-60" : ""}">
                ${statusDot(q.id)}
                <a href="#/question/${q.id}" class="flex-1 min-w-0 text-sm ${s === "completed" ? "text-slate-400" : "text-slate-700"} hover:text-indigo-600 truncate">
                  <span class="text-slate-300 tabular-nums mr-2 text-xs">#${q.id}</span>${esc(q.title)}
                </a>
                ${hasRunner ? `<span title="Runnable with test cases" class="text-[10px] font-medium text-indigo-500 bg-indigo-50 border border-indigo-100 rounded-md px-1.5 py-0.5">▶ tests</span>` : ""}
                ${diffBadge(q.difficulty)}
              </li>`;
            }).join("")}</ul>`}
      </div>`;
    }).join("")}

    <div class="flex justify-between pt-2">
      ${sid > 0 ? `<a href="#/section/${sid - 1}" class="text-sm text-slate-500 hover:text-indigo-600">← ${SECTIONS[sid - 1].name}</a>` : "<span></span>"}
      ${sid < SECTIONS.length - 1 ? `<a href="#/section/${sid + 1}" class="text-sm text-slate-500 hover:text-indigo-600">${SECTIONS[sid + 1].name} →</a>` : "<span></span>"}
    </div>
  </div>`;

  app.querySelectorAll("[data-filter]").forEach((b) =>
    b.addEventListener("click", () => {
      const [g, v] = b.dataset.filter.split(":");
      filters[g] = v;
      viewSection(sid);
    })
  );
  bindStatusToggles(() => viewSection(sid));
}

// ---------- question detail ----------

let editor = null;
let saveTimer = null;

function viewQuestion(qid) {
  const q = BY_ID[qid];
  if (!q) return viewDashboard();
  const starter = STARTERS[q.title];
  const s = state.getStatus(qid);
  const idx = QUESTIONS.indexOf(q);
  const prev = QUESTIONS[idx - 1];
  const next = QUESTIONS[idx + 1];

  const statusBtn = (val, label, cls, activeCls) => {
    const active = s === val;
    return `<button data-set-status="${val}" class="h-8 px-3 rounded-lg text-xs font-medium border transition-colors
      ${active ? activeCls : "bg-white text-slate-500 border-slate-200 hover:border-slate-300 " + cls}">${label}</button>`;
  };

  app.innerHTML = `
  <div class="fade-in space-y-5 max-w-4xl">
    <div class="flex items-center justify-between text-xs text-slate-400">
      <a href="#/section/${q.section}" class="hover:text-indigo-600">← ${q.sectionName} / ${esc(q.subtopic)}</a>
      <div class="flex gap-4">
        ${prev ? `<a href="#/question/${prev.id}" class="hover:text-indigo-600" title="${esc(prev.title)}">← Prev</a>` : ""}
        <span class="tabular-nums">#${q.id} of ${TOTAL}</span>
        ${next ? `<a href="#/question/${next.id}" class="hover:text-indigo-600" title="${esc(next.title)}">Next →</a>` : ""}
      </div>
    </div>

    <div class="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-xl font-semibold">${esc(q.title)}</h1>
        <div class="flex items-center gap-2 mt-2">
          ${diffBadge(q.difficulty)}
          <span class="inline-flex items-center px-2 py-0.5 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-700 text-[11px] font-medium">${esc(q.pattern)}</span>
        </div>
      </div>
      <div class="flex gap-2 flex-wrap justify-end">
        <a href="#/learn/${q.id}" class="h-8 px-3 rounded-lg text-xs font-medium border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 inline-flex items-center gap-1.5">
          <span aria-hidden="true">▤</span> Study this topic
        </a>
        ${statusBtn("todo", "To do", "", "bg-slate-800 text-white border-slate-800")}
        ${statusBtn("in-progress", "In progress", "", "bg-amber-500 text-white border-amber-500")}
        ${statusBtn("completed", "✓ Completed", "", "bg-emerald-600 text-white border-emerald-600")}
      </div>
    </div>

    ${starter?.statement ? `
      <div class="bg-white border border-slate-200 rounded-xl p-5">
        <h2 class="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Problem</h2>
        <p class="text-sm text-slate-700 leading-relaxed">${esc(starter.statement)}</p>
      </div>` : ""}

    <div class="bg-indigo-50/60 border border-indigo-100 rounded-xl p-5">
      <h2 class="text-[11px] font-semibold uppercase tracking-wider text-indigo-500 mb-2">Pattern to apply — ${esc(q.pattern)}</h2>
      <p class="text-sm text-slate-700 leading-relaxed">${esc(q.patternDesc)}</p>
    </div>

    <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
      <div class="flex items-center justify-between flex-wrap gap-2">
        <h2 class="text-sm font-semibold">Your Python solution</h2>
        <div class="flex gap-2 items-center">
          <span id="run-status" class="text-[11px] text-slate-400"></span>
          <button id="btn-reset" class="h-8 px-3 rounded-lg border border-slate-200 text-xs text-slate-500 hover:border-slate-300">Reset</button>
          <button id="btn-run" class="h-8 px-4 rounded-lg bg-slate-800 text-white text-xs font-medium hover:bg-slate-700">▶ Run</button>
          ${starter?.tests ? `<button id="btn-test" class="h-8 px-4 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-500">Run Tests (${starter.tests.length})</button>` : ""}
          <button id="btn-stop" class="h-8 px-3 rounded-lg border border-rose-200 text-xs text-rose-500 hover:bg-rose-50 hidden">Stop</button>
        </div>
      </div>
      <textarea id="code-editor"></textarea>
      <div id="output-wrap" class="hidden">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex justify-between">
          <span>Output</span><span id="output-time" class="normal-case font-normal"></span>
        </div>
        <pre id="output" class="text-[13px] font-mono bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto whitespace-pre-wrap max-h-72 overflow-y-auto"></pre>
      </div>
      <div id="test-results"></div>
      ${!starter ? `<p class="text-[11px] text-slate-400">Free-form workspace — write your solution and use <code class="font-mono">print()</code> to verify. Structured test cases exist for classic problems (marked <span class="text-indigo-500">▶ tests</span> in lists).</p>` : ""}
    </div>

    <div class="bg-white border border-slate-200 rounded-xl p-5">
      <h2 class="text-sm font-semibold mb-2">Notes <span class="font-normal text-[11px] text-slate-400">approach · complexity · pitfalls (auto-saved)</span></h2>
      <textarea id="notes" rows="4" placeholder="e.g. Sort first, then two pointers from both ends. Time O(n log n), space O(1). Watch out for duplicates…"
        class="w-full text-sm rounded-lg border border-slate-200 bg-slate-50/50 p-3 focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 resize-y">${esc(state.getNotes(qid))}</textarea>
    </div>

    <div class="flex justify-between pt-1 pb-4">
      ${prev ? `<a href="#/question/${prev.id}" class="text-sm text-slate-500 hover:text-indigo-600 truncate max-w-[45%]">← ${esc(prev.title)}</a>` : "<span></span>"}
      ${next ? `<a href="#/question/${next.id}" class="text-sm text-slate-500 hover:text-indigo-600 truncate max-w-[45%] text-right">${esc(next.title)} →</a>` : "<span></span>"}
    </div>
  </div>`;

  // status buttons
  app.querySelectorAll("[data-set-status]").forEach((b) =>
    b.addEventListener("click", () => {
      state.setStatus(qid, b.dataset.setStatus);
      renderSidebar();
      viewQuestion(qid);
      if (b.dataset.setStatus === "completed") toast("Marked as completed 🎉");
    })
  );

  // editor
  const saved = state.getCode(qid);
  const initial = saved ?? starter?.starter ?? `# ${q.title}\n# Pattern: ${q.pattern}\n\ndef solve():\n    pass\n\nprint(solve())`;
  editor = CodeMirror.fromTextArea(document.getElementById("code-editor"), {
    mode: "python",
    lineNumbers: true,
    indentUnit: 4,
    matchBrackets: true,
    autoCloseBrackets: true,
    viewportMargin: Infinity,
  });
  editor.setValue(initial);
  editor.on("change", () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => state.saveCode(qid, editor.getValue()), 600);
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    editor.setValue(starter?.starter ?? initial);
    state.saveCode(qid, editor.getValue());
    toast("Code reset to starter");
  });

  // notes autosave
  const notesEl = document.getElementById("notes");
  let notesTimer = null;
  notesEl.addEventListener("input", () => {
    clearTimeout(notesTimer);
    notesTimer = setTimeout(() => state.saveNotes(qid, notesEl.value), 600);
  });

  wireRunner(q, starter);
}


function studyCode(code) {
  return `<pre class="overflow-x-auto rounded-xl bg-slate-900 p-4 text-[13px] leading-6 text-slate-100"><code>${esc(code)}</code></pre>`;
}

function viewLearn(qid) {
  const q = BY_ID[qid];
  if (!q) return viewDashboard();

  const guide = SECTION_GUIDES[q.sectionName];
  const pattern = getPatternGuide(q.pattern);
  const prompts = PRACTICE_PROMPTS[q.sectionName] || [];
  const section = SECTIONS[q.section];
  const subtopic = section.subs.find((sub) => sub.name === q.subtopic);
  const difficultyOrder = { Easy: 0, Medium: 1, Hard: 2 };

  let related = (subtopic?.questions || [])
    .filter((item) => item.difficulty !== "Hard")
    .sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);

  if (related.length < 5) {
    const extra = section.subs
      .flatMap((sub) => sub.questions)
      .filter((item) => item.difficulty !== "Hard" && !related.some((known) => known.id === item.id))
      .sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
    related = related.concat(extra);
  }
  related = related.slice(0, 6);

  const promptStyle = {
    Basic: "bg-sky-50 text-sky-700 border-sky-200",
    Easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Intermediate: "bg-amber-50 text-amber-700 border-amber-200",
  };

  app.innerHTML = `
  <div class="fade-in space-y-5 max-w-4xl">
    <div class="flex items-center justify-between gap-4 text-xs text-slate-400">
      <a href="#/question/${q.id}" class="hover:text-indigo-600">← Back to ${esc(q.title)}</a>
      <span>${esc(q.sectionName)} · ${esc(q.subtopic)}</span>
    </div>

    <section class="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 sm:p-6">
      <div class="text-[11px] font-semibold uppercase tracking-wider text-indigo-500">Study before solving</div>
      <h1 class="mt-2 text-2xl font-semibold text-slate-900">${esc(q.sectionName)}: ${esc(q.subtopic)}</h1>
      <p class="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
        This lesson prepares you for <span class="font-medium text-slate-800">${esc(q.title)}</span>. Learn the core topic first, then follow the ${esc(q.pattern)} approach and return to the coding workspace.
      </p>
    </section>

    <div class="grid gap-4 md:grid-cols-2">
      <section class="rounded-xl border border-slate-200 bg-white p-5">
        <h2 class="text-sm font-semibold">The topic in simple words</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600">${esc(guide.summary)}</p>
        <div class="mt-4 rounded-lg bg-slate-50 p-3">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Mental model</div>
          <p class="mt-1 text-sm leading-6 text-slate-600">${esc(guide.mentalModel)}</p>
        </div>
      </section>

      <section class="rounded-xl border border-slate-200 bg-white p-5">
        <h2 class="text-sm font-semibold">Core building blocks</h2>
        <ul class="mt-3 space-y-2">
          ${guide.buildingBlocks.map((item) => `
            <li class="flex gap-2 text-sm text-slate-600">
              <span class="mt-1 text-indigo-500">•</span><span>${esc(item)}</span>
            </li>`).join("")}
        </ul>
      </section>
    </div>

    <section class="rounded-xl border border-slate-200 bg-white p-5">
      <div class="mb-3">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">How the code is written</div>
        <h2 class="mt-1 text-sm font-semibold">Basic Python structure for ${esc(q.sectionName)}</h2>
      </div>
      ${studyCode(guide.syntax)}
    </section>

    <section class="rounded-xl border border-indigo-100 bg-white p-5">
      <div class="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div class="text-[11px] font-semibold uppercase tracking-wider text-indigo-500">Pattern for this question</div>
          <h2 class="mt-1 text-lg font-semibold">${esc(pattern.title)}</h2>
        </div>
        <span class="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-medium text-indigo-700">${esc(q.pattern)}</span>
      </div>
      <p class="mt-3 text-sm leading-6 text-slate-600">${esc(pattern.when)}</p>
      <ol class="mt-4 grid gap-3 sm:grid-cols-3">
        ${pattern.steps.map((step, index) => `
          <li class="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Step ${index + 1}</div>
            <p class="mt-1 text-sm leading-5 text-slate-600">${esc(step)}</p>
          </li>`).join("")}
      </ol>
      <div class="mt-4">${studyCode(pattern.template)}</div>
      <p class="mt-3 text-xs text-slate-500"><span class="font-semibold text-slate-700">Typical complexity:</span> ${esc(pattern.complexity)}</p>
    </section>

    <section class="rounded-xl border border-slate-200 bg-white p-5">
      <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Different ways to start</div>
      <h2 class="mt-1 text-sm font-semibold">Three approaches for ${esc(q.title)}</h2>
      <div class="mt-4 grid gap-3 md:grid-cols-3">
        <div class="rounded-xl border border-slate-200 p-4">
          <div class="text-xs font-semibold text-slate-800">1. Direct solution</div>
          <p class="mt-2 text-xs leading-5 text-slate-500">Use clear loops or simple simulation on a small example. This is the easiest way to confirm what the problem asks, even when it is not the fastest.</p>
        </div>
        <div class="rounded-xl border border-slate-200 p-4">
          <div class="text-xs font-semibold text-slate-800">2. Remove repeated work</div>
          <p class="mt-2 text-xs leading-5 text-slate-500">Notice which values, ranges, or states are calculated again. Keep that information using a suitable ${esc(q.sectionName.toLowerCase())} building block.</p>
        </div>
        <div class="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
          <div class="text-xs font-semibold text-indigo-800">3. Apply ${esc(q.pattern)}</div>
          <p class="mt-2 text-xs leading-5 text-slate-600">${esc(q.patternDesc)} This is the interview-ready direction after the direct version is understood.</p>
        </div>
      </div>
    </section>

    <section class="rounded-xl border border-slate-200 bg-white p-5">
      <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Worked example</div>
      <h2 class="mt-1 text-sm font-semibold">${esc(guide.exampleTitle)}</h2>
      <p class="mt-2 text-sm leading-6 text-slate-600">${esc(guide.exampleStatement)}</p>
      <div class="mt-4">${studyCode(guide.exampleCode)}</div>
      <p class="mt-3 text-sm leading-6 text-slate-600">${esc(guide.exampleExplanation)}</p>
    </section>

    <section class="rounded-xl border border-slate-200 bg-white p-5">
      <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Guided practice</div>
      <h2 class="mt-1 text-sm font-semibold">Basic to intermediate coding statements</h2>
      <div class="mt-4 space-y-3">
        ${prompts.map((prompt, index) => `
          <div class="rounded-xl border border-slate-200 p-4">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="rounded-md border px-2 py-0.5 text-[10px] font-semibold ${promptStyle[prompt.level] || promptStyle.Easy}">${esc(prompt.level)}</span>
              <span class="text-sm font-semibold text-slate-800">${index + 1}. ${esc(prompt.title)}</span>
            </div>
            <p class="mt-2 text-sm leading-6 text-slate-600">${esc(prompt.statement)}</p>
            <p class="mt-2 text-xs text-slate-400"><span class="font-medium text-slate-500">Hint:</span> ${esc(prompt.hint)}</p>
          </div>`).join("")}
      </div>
    </section>

    <section class="rounded-xl border border-slate-200 bg-white p-5">
      <div class="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <div class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Practice in the portal</div>
          <h2 class="mt-1 text-sm font-semibold">Easy and intermediate questions from this topic</h2>
        </div>
        <span class="text-[11px] text-slate-400">Easy first</span>
      </div>
      <ul class="mt-3 divide-y divide-slate-100">
        ${related.map((item) => `
          <li class="flex items-center gap-3 py-2.5">
            ${statusDot(item.id)}
            <a href="#/question/${item.id}" class="flex-1 min-w-0 truncate text-sm text-slate-700 hover:text-indigo-600">${esc(item.title)}</a>
            ${diffBadge(item.difficulty)}
          </li>`).join("")}
      </ul>
    </section>

    <section class="rounded-xl border border-amber-100 bg-amber-50/60 p-5">
      <h2 class="text-sm font-semibold text-amber-900">Common mistakes to avoid</h2>
      <ul class="mt-3 space-y-2">
        ${guide.pitfalls.map((item) => `<li class="flex gap-2 text-sm text-amber-900/70"><span>•</span><span>${esc(item)}</span></li>`).join("")}
      </ul>
    </section>

    <div class="flex items-center justify-between gap-3 pb-4 flex-wrap">
      <a href="#/section/${q.section}" class="text-sm text-slate-500 hover:text-indigo-600">Browse all ${esc(q.sectionName)} questions</a>
      <a href="#/question/${q.id}" class="inline-flex h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500">Return to question and code →</a>
    </div>
  </div>`;

  bindStatusToggles(() => viewLearn(qid));
}

function wireRunner(q, starter) {
  const out = document.getElementById("output");
  const outWrap = document.getElementById("output-wrap");
  const outTime = document.getElementById("output-time");
  const results = document.getElementById("test-results");
  const runStatus = document.getElementById("run-status");
  const btnRun = document.getElementById("btn-run");
  const btnTest = document.getElementById("btn-test");
  const btnStop = document.getElementById("btn-stop");

  const setRunning = (on) => {
    btnRun.disabled = on;
    if (btnTest) btnTest.disabled = on;
    btnRun.classList.toggle("opacity-50", on);
    btnTest?.classList.toggle("opacity-50", on);
    btnStop.classList.toggle("hidden", !on);
  };

  const cb = {
    onStatus: (t) => {
      runStatus.textContent = t === "loading" ? "Loading Python runtime (~12 MB, first time only)…" : "";
    },
    onStdout: (t) => {
      outWrap.classList.remove("hidden");
      out.textContent += t + "\n";
    },
    onStderr: (t) => {
      outWrap.classList.remove("hidden");
      out.textContent += t + "\n";
    },
    onDone: (ms) => {
      setRunning(false);
      runStatus.textContent = "";
      outWrap.classList.remove("hidden");
      if (!out.textContent) out.textContent = "(no output — add print() calls to see values)";
      outTime.textContent = `${ms} ms`;
    },
    onError: (t) => {
      setRunning(false);
      runStatus.textContent = "";
      outWrap.classList.remove("hidden");
      out.textContent += (out.textContent ? "\n" : "") + t;
      outTime.textContent = "";
    },
    onTestDone: (payload, ms) => {
      setRunning(false);
      runStatus.textContent = "";
      if (payload.error) {
        results.innerHTML = `<div class="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-4">${esc(payload.error)}</div>`;
        return;
      }
      const rs = payload.results;
      const passed = rs.filter((r) => r.ok).length;
      const all = passed === rs.length;
      results.innerHTML = `
        <div class="border ${all ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200 bg-white"} rounded-xl overflow-hidden">
          <div class="px-4 py-3 flex items-center justify-between border-b ${all ? "border-emerald-100" : "border-slate-100"}">
            <span class="text-sm font-semibold ${all ? "text-emerald-700" : "text-slate-700"}">
              ${all ? "✓ All tests passed!" : `${passed} / ${rs.length} tests passed`}</span>
            <span class="text-[11px] text-slate-400">${ms} ms</span>
          </div>
          <ul class="divide-y divide-slate-100">
            ${rs.map((r, i) => `
              <li class="px-4 py-2.5 text-[13px] font-mono flex items-start gap-3">
                <span class="${r.ok ? "text-emerald-500" : "text-rose-500"} font-bold shrink-0">${r.ok ? "✓" : "✗"}</span>
                <div class="min-w-0">
                  <div class="text-slate-500">Test ${i + 1}: <span class="text-slate-700">${esc(r.args || "")}</span></div>
                  ${r.ok ? "" : r.error
                    ? `<pre class="text-rose-600 text-xs mt-1 whitespace-pre-wrap">${esc(r.error)}</pre>`
                    : `<div class="text-xs mt-1"><span class="text-rose-600">got ${esc(r.got)}</span> · <span class="text-slate-400">expected ${esc(r.expected)}</span></div>`}
                </div>
              </li>`).join("")}
          </ul>
        </div>`;
      if (all && state.getStatus(q.id) !== "completed") {
        results.innerHTML += `
          <div class="mt-3 flex justify-end">
            <button id="btn-mark-done" class="h-9 px-4 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-500">✓ Mark as Completed</button>
          </div>`;
        document.getElementById("btn-mark-done").addEventListener("click", () => {
          state.setStatus(q.id, "completed");
          renderSidebar();
          viewQuestion(q.id);
          toast("Completed 🎉");
        });
      }
    },
  };

  btnRun.addEventListener("click", () => {
    out.textContent = "";
    outTime.textContent = "";
    results.innerHTML = "";
    outWrap.classList.add("hidden");
    setRunning(true);
    runner.execute({ type: "run", code: editor.getValue() }, cb);
  });

  btnTest?.addEventListener("click", () => {
    out.textContent = "";
    outTime.textContent = "";
    results.innerHTML = "";
    outWrap.classList.add("hidden");
    setRunning(true);
    runner.execute(
      { type: "test", code: editor.getValue(), fnName: starter.fn, testsJson: JSON.stringify(starter.tests) },
      cb
    );
  });

  btnStop.addEventListener("click", () => {
    runner.stop();
    setRunning(false);
    runStatus.textContent = "Stopped. Runtime will reload on next run.";
  });
}

// ---------- study plan ----------

function viewPlan() {
  const start = state.getStartDate();
  let currentWeek = null;
  if (start) {
    const days = Math.floor((Date.now() - new Date(start).getTime()) / 86400000);
    currentWeek = Math.floor(days / 7) + 1; // 1-based week number
  }

  const weekRange = (label) => {
    const m = label.match(/(\d+)(?:–(\d+))?/);
    return [parseInt(m[1]), parseInt(m[2] || m[1])];
  };

  app.innerHTML = `
  <div class="fade-in space-y-5 max-w-4xl">
    <div class="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-xl font-semibold">12-Week Study Plan</h1>
        <p class="text-sm text-slate-500 mt-0.5">A systematic path through all ${TOTAL} problems — patterns build on each other.</p>
      </div>
      <div class="text-xs text-slate-500 flex items-center gap-2">
        Start date:
        <input type="date" id="start-date" value="${start ? start.slice(0, 10) : ""}"
          class="h-8 px-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-300" />
      </div>
    </div>

    <div class="space-y-3">
      ${STUDY_PLAN.map((block) => {
        const qs = block.sections.flatMap((si) => SECTIONS[si].subs.flatMap((s) => s.questions));
        const done = qs.filter((q) => state.getStatus(q.id) === "completed").length;
        const [w1, w2] = weekRange(block.weeks);
        const isCurrent = currentWeek !== null && currentWeek >= w1 && currentWeek <= w2;
        return `
        <div class="bg-white border ${isCurrent ? "border-indigo-300 ring-2 ring-indigo-100" : "border-slate-200"} rounded-xl p-5">
          <div class="flex items-center justify-between gap-3 flex-wrap">
            <div class="flex items-center gap-3">
              <span class="text-xs font-semibold px-2.5 py-1 rounded-md ${isCurrent ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"}">${block.weeks}</span>
              ${isCurrent ? `<span class="text-[10px] font-semibold text-indigo-600 uppercase tracking-wide">← you are here</span>` : ""}
            </div>
            <span class="text-xs text-slate-400 tabular-nums">${done} / ${qs.length}</span>
          </div>
          <div class="mt-3 flex flex-wrap gap-2">
            ${block.sections.map((si) => `<a href="#/section/${si}" class="text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-md px-2.5 py-1 hover:bg-indigo-100">${SECTIONS[si].name}</a>`).join("")}
          </div>
          <p class="text-xs text-slate-500 mt-2.5">${block.focus}</p>
          <div class="mt-3">${bar(done, qs.length, done === qs.length ? "bg-emerald-500" : "bg-indigo-500")}</div>
        </div>`;
      }).join("")}
    </div>
  </div>`;

  document.getElementById("start-date").addEventListener("change", (e) => {
    state.setStartDate(e.target.value ? new Date(e.target.value).toISOString() : null);
    viewPlan();
  });
}

// ---------- search ----------

function viewSearch(query) {
  const ql = query.toLowerCase();
  const hits = QUESTIONS.filter(
    (q) => q.title.toLowerCase().includes(ql) || q.pattern.toLowerCase().includes(ql)
  ).slice(0, 60);

  app.innerHTML = `
  <div class="fade-in space-y-4 max-w-4xl">
    <h1 class="text-lg font-semibold">Search: “${esc(query)}” <span class="text-sm font-normal text-slate-400">— ${hits.length} result${hits.length === 1 ? "" : "s"}</span></h1>
    ${hits.length === 0
      ? `<p class="text-sm text-slate-400">No matches. Try a pattern name like “sliding window” or “heap”.</p>`
      : `<div class="bg-white border border-slate-200 rounded-xl overflow-hidden"><ul class="divide-y divide-slate-50">
          ${hits.map((q) => `
            <li class="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50/70">
              ${statusDot(q.id)}
              <a href="#/question/${q.id}" class="flex-1 min-w-0 text-sm text-slate-700 hover:text-indigo-600 truncate">${esc(q.title)}</a>
              <span class="text-[11px] text-slate-400 hidden sm:block">${q.sectionName}</span>
              ${diffBadge(q.difficulty)}
            </li>`).join("")}
        </ul></div>`}
  </div>`;
  bindStatusToggles(() => viewSearch(query));
}

// ---------- shared bindings ----------

function bindStatusToggles(rerender) {
  app.querySelectorAll("[data-status-toggle]").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.preventDefault();
      state.cycleStatus(parseInt(b.dataset.statusToggle));
      renderSidebar();
      rerender();
    })
  );
}

// ---------- router ----------

function route() {
  editor = null;
  const hash = location.hash || "#/dashboard";
  const [, view, arg] = hash.split("/");
  renderSidebar();
  window.scrollTo(0, 0);
  if (view === "section") viewSection(parseInt(arg));
  else if (view === "question") viewQuestion(parseInt(arg));
  else if (view === "learn") viewLearn(parseInt(arg));
  else if (view === "plan") viewPlan();
  else if (view === "search") viewSearch(decodeURIComponent(arg || ""));
  else viewDashboard();
}

window.addEventListener("hashchange", route);

// search box
const searchEl = document.getElementById("search");
let searchTimer = null;
searchEl.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    const v = searchEl.value.trim();
    if (v.length >= 2) location.hash = `#/search/${encodeURIComponent(v)}`;
    else if (location.hash.startsWith("#/search")) location.hash = "#/dashboard";
  }, 250);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA" && !document.activeElement.closest(".CodeMirror")) {
    e.preventDefault();
    searchEl.focus();
  }
});

// export / import
document.getElementById("btn-export").addEventListener("click", () => {
  state.exportJSON();
  toast("Progress exported as JSON");
});
document.getElementById("btn-import").addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (!f) return;
  state.importJSON(f, (err) => {
    if (err) toast("Import failed: " + err);
    else {
      toast("Progress imported ✓");
      route();
    }
  });
  e.target.value = "";
});

route();
