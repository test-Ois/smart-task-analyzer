// scripts.js - Frontend logic for Task Analyzer

// API endpoint
const API_URL = 'http://127.0.0.1:8000/api/tasks/analyze/';

// DOM refs
const tasksJsonEl     = document.getElementById('tasksJson');
const analyzeBtn      = document.getElementById('analyzeBtn');
const suggestBtn      = document.getElementById('suggestBtn');
const resetBtn        = document.getElementById('resetBtn');
const addTaskBtn      = document.getElementById('addTaskBtn');
const outputEl        = document.getElementById('output');
const feedbackEl      = document.getElementById('feedback');
const strategyEl      = document.getElementById('strategy');

const t_title         = document.getElementById('t_title');
const t_due           = document.getElementById('t_due');
const t_hours         = document.getElementById('t_hours');
const t_importance    = document.getElementById('t_importance');
const t_dependencies  = document.getElementById('t_dependencies');

const DEFAULT_JSON = {
  "strategy": "smart",
  "tasks": [
    {"id":1,"title":"Fix login bug","due_date":"2025-11-30","estimated_hours":3,"importance":8,"dependencies":[]},
    {"id":2,"title":"Write unit tests","due_date":"2025-12-05","estimated_hours":2,"importance":7,"dependencies":[1]},
    {"id":3,"title":"Small UI fix","due_date":"2025-11-28","estimated_hours":0.5,"importance":5,"dependencies":[]}
  ]
};

// initial state
function setDefault() {
  tasksJsonEl.value = JSON.stringify(DEFAULT_JSON, null, 2);
  outputEl.innerHTML = '';
  showFeedback('', false);
}
setDefault();

// small helpers
function setButtonsDisabled(disabled = true) {
  [analyzeBtn, suggestBtn, resetBtn, addTaskBtn].forEach(b => {
    b.disabled = disabled;
    if (disabled) b.classList.add('disabled');
    else b.classList.remove('disabled');
  });
}

function showFeedback(text, isError = false, autoHide = true, timeout = 4000) {
  feedbackEl.innerText = text || '';
  feedbackEl.style.color = isError ? '#ffb3b3' : '';
  if (autoHide && text) {
    clearTimeout(showFeedback._t);
    showFeedback._t = setTimeout(() => { feedbackEl.innerText = ''; }, timeout);
  }
}

// parse textarea content into {strategy,tasks}
function getTasksFromTextarea() {
  const raw = tasksJsonEl.value.trim();
  if (!raw) return { strategy: strategyEl.value, tasks: [] };
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return { strategy: strategyEl.value, tasks: parsed };
    if (parsed.tasks && Array.isArray(parsed.tasks)) {
      parsed.strategy = strategyEl.value || parsed.strategy || 'smart';
      return parsed;
    }
    return { strategy: strategyEl.value, tasks: [parsed] };
  } catch (e) {
    throw new Error('Invalid JSON. Fix format in the Tasks JSON area.');
  }
}

// API call with UI locking and error handling
async function callAnalyze(payload) {
  setButtonsDisabled(true);
  analyzeBtn.classList.add('loading');
  showFeedback('Analyzing...');

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const text = await res.text();
    let data;
    try { data = text ? JSON.parse(text) : {}; } catch (e) { /* non-json */ }
    if (!res.ok) {
      const msg = (data && data.error) ? data.error : `Server ${res.status} — see response.`;
      throw new Error(msg);
    }
    return data.tasks || [];
  } finally {
    analyzeBtn.classList.remove('loading');
    setButtonsDisabled(false);
  }
}

function scoreToClass(score){
  if (score >= 22) return 'priority-high';
  if (score >= 19) return 'priority-med';
  return 'priority-low';
}

// copy helper
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showFeedback('Copied to clipboard', false);
  } catch (e) {
    showFeedback('Copy failed', true);
  }
}

// render tasks; highlightTopCount optional (for suggest)
function renderTasks(tasks, highlightTopCount = 0) {
  outputEl.innerHTML = '';
  if (!tasks || tasks.length === 0) {
    showFeedback('No tasks to display.', true);
    return;
  }

  // ensure tasks is array
  showFeedback(`Showing ${tasks.length} task(s).`, false, true, 2500);

  tasks.forEach((t, idx) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'task ' + scoreToClass(t.score ?? 0);
    if (idx < highlightTopCount) wrapper.classList.add('highlight');

    // left column
    const left = document.createElement('div');
    left.className = 'left';

    const h = document.createElement('h3');
    h.innerText = t.title || 'Untitled';
    left.appendChild(h);

    const meta = document.createElement('small');
    meta.innerText = `Due: ${t.due_date || '—'} • Effort: ${t.estimated_hours || '—'}h • Importance: ${t.importance || '—'}`;
    left.appendChild(meta);

    const expl = document.createElement('div');
    expl.style.color = 'var(--muted)';
    expl.style.marginTop = '6px';
    expl.innerText = t.explanation || '';
    left.appendChild(expl);

    // right column (score + actions)
    const right = document.createElement('div');
    right.style.textAlign = 'right';
    right.style.display = 'flex';
    right.style.flexDirection = 'column';
    right.style.alignItems = 'flex-end';
    right.style.gap = '6px';

    const badge = document.createElement('div');
    badge.className = 'badge score';
    badge.innerText = (typeof t.score === 'number') ? t.score : '—';
    if (t.score >= 22) badge.style.background = 'var(--red)';
    else if (t.score >= 19) badge.style.background = 'var(--orange)';
    else badge.style.background = 'var(--green)';
    right.appendChild(badge);

    // small actions row
    const actions = document.createElement('div');
    actions.style.display = 'flex'; actions.style.gap = '6px';

    const copyBtn = document.createElement('button');
    copyBtn.className = 'btn';
    copyBtn.style.padding = '6px 8px';
    copyBtn.innerText = 'Copy';
    copyBtn.addEventListener('click', () => {
      const txt = JSON.stringify(t, null, 2);
      copyText(txt);
    });
    actions.appendChild(copyBtn);

    // optional: open details (could expand later)
    const detailsBtn = document.createElement('button');
    detailsBtn.className = 'btn ghost';
    detailsBtn.style.padding = '6px 8px';
    detailsBtn.innerText = 'Details';
    detailsBtn.addEventListener('click', () => {
      alert(JSON.stringify(t, null, 2));
    });
    actions.appendChild(detailsBtn);

    right.appendChild(actions);

    wrapper.appendChild(left);
    wrapper.appendChild(right);

    outputEl.appendChild(wrapper);
  });

  // scroll to results
  outputEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Add single task into JSON textarea with validation
addTaskBtn.addEventListener('click', () => {
  const title = (t_title.value || '').trim();
  if (!title) { showFeedback('Title is required', true); t_title.focus(); return; }

  // basic validation for numbers
  const hours = parseFloat(t_hours.value) || 1;
  const importance = parseInt(t_importance.value) || 5;
  if (importance < 1 || importance > 10) { showFeedback('Importance must be 1–10', true); t_importance.focus(); return; }

  // build task
  const deps = t_dependencies.value.split(',').map(s => s.trim()).filter(Boolean).map(Number);
  const newId = Date.now() % 100000;
  const task = {
    id: newId,
    title,
    due_date: t_due.value || '',
    estimated_hours: hours,
    importance,
    dependencies: deps
  };

  // insert into textarea JSON safely
  try {
    const raw = tasksJsonEl.value.trim();
    let obj;
    if (!raw) obj = { strategy: strategyEl.value, tasks: [] };
    else {
      obj = JSON.parse(raw);
      if (Array.isArray(obj)) obj = { strategy: strategyEl.value, tasks: obj };
      obj.tasks = obj.tasks || [];
    }
    obj.tasks.push(task);
    tasksJsonEl.value = JSON.stringify(obj, null, 2);
    // clear inputs
    t_title.value = ''; t_due.value = ''; t_hours.value = ''; t_importance.value = ''; t_dependencies.value = '';
    showFeedback('Task added', false);
  } catch (e) {
    showFeedback('Invalid JSON — cannot add task', true);
  }
});

// Analyze button (full list)
analyzeBtn.addEventListener('click', async () => {
  try {
    const payload = getTasksFromTextarea();
    if (!payload.tasks || payload.tasks.length === 0) { showFeedback('Add at least one task', true); return; }
    payload.strategy = strategyEl.value;
    const tasks = await callAnalyze(payload);
    renderTasks(tasks);
  } catch (err) {
    showFeedback(err.message || 'Request failed', true);
    console.error(err);
  }
});

// Suggest top 3 (highlight top 3)
suggestBtn.addEventListener('click', async () => {
  try {
    const payload = getTasksFromTextarea();
    if (!payload.tasks || payload.tasks.length === 0) { showFeedback('Add at least one task', true); return; }
    payload.strategy = strategyEl.value;
    const tasks = await callAnalyze(payload);
    renderTasks(tasks.slice(0, 3), 3);
    showFeedback('Top 3 suggestions shown', false);
  } catch (err) {
    showFeedback(err.message || 'Request failed', true);
    console.error(err);
  }
});

// Reset to defaults
resetBtn.addEventListener('click', () => {
  setDefault();
  showFeedback('Reset to example JSON');
});
