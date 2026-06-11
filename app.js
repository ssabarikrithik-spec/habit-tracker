// ==========================
// STORAGE
// ==========================

const storage = {
  get(key, fallback) {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  },

  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

let tasks = storage.get("tasks", []);
let goals = storage.get("goals", []);
let projects = storage.get("projects", []);
let studyLogs = storage.get("studyLogs", []);
let pomoSessions = storage.get("pomoSessions", 0);

// ==========================
// CLOCK
// ==========================

function updateClock() {
  const now = new Date();

  const time = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  document.getElementById("clock").textContent = time;
}

setInterval(updateClock, 1000);
updateClock();

// ==========================
// NAVIGATION
// ==========================

const navItems = document.querySelectorAll(".nav-item");
const sections = document.querySelectorAll(".section");

navItems.forEach(item => {
  item.addEventListener("click", e => {
    e.preventDefault();

    navItems.forEach(n => n.classList.remove("active"));
    item.classList.add("active");

    const target = item.dataset.section;

    sections.forEach(section => {
      section.style.display = "none";
    });

    document.getElementById(`section-${target}`).style.display = "block";
  });
});

sections.forEach((section, index) => {
  section.style.display = index === 0 ? "block" : "none";
});

// ==========================
// TASKS
// ==========================

const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const li = document.createElement("li");

    li.innerHTML = `
      <label>
        <input type="checkbox" ${task.done ? "checked" : ""}>
        ${task.text}
      </label>
      <button>x</button>
    `;

    li.querySelector("input").onchange = () => {
      task.done = !task.done;
      saveTasks();
    };

    li.querySelector("button").onclick = () => {
      tasks.splice(index, 1);
      saveTasks();
    };

    taskList.appendChild(li);
  });

  updateDashboard();
}

function saveTasks() {
  storage.set("tasks", tasks);
  renderTasks();
}

document.getElementById("task-add-btn").onclick = () => {
  const value = taskInput.value.trim();

  if (!value) return;

  tasks.push({
    text: value,
    done: false
  });

  taskInput.value = "";
  saveTasks();
};

// ==========================
// GOALS
// ==========================

const goalsList = document.getElementById("goals-list");

function renderGoals() {
  goalsList.innerHTML = "";

  goals.forEach((goal, index) => {
    const li = document.createElement("li");

    li.innerHTML = `
      <label>
        <input type="checkbox" ${goal.done ? "checked" : ""}>
        ${goal.text}
      </label>
      <button>x</button>
    `;

    li.querySelector("input").onchange = () => {
      goal.done = !goal.done;
      saveGoals();
    };

    li.querySelector("button").onclick = () => {
      goals.splice(index, 1);
      saveGoals();
    };

    goalsList.appendChild(li);
  });

  updateDashboard();
}

function saveGoals() {
  storage.set("goals", goals);
  renderGoals();
}

document.getElementById("goal-add-btn").onclick = () => {
  const input = document.getElementById("goal-input");

  if (!input.value.trim()) return;

  goals.push({
    text: input.value,
    done: false
  });

  input.value = "";
  saveGoals();
};

// ==========================
// STUDY LOG
// ==========================

function saveStudy() {
  storage.set("studyLogs", studyLogs);
  renderStudy();
}

function addStudy(subject, hours) {
  studyLogs.push({
    subject,
    hours: Number(hours),
    date: new Date().toISOString()
  });

  saveStudy();
}

document.getElementById("study-add-btn").onclick = () => {
  const subject = document.getElementById("study-subject").value.trim();
  const hours = document.getElementById("study-hours").value;

  if (!subject || !hours) return;

  addStudy(subject, hours);
};

document.getElementById("dash-log-btn").onclick = () => {
  const subject = document.getElementById("dash-subject").value.trim();
  const hours = document.getElementById("dash-hours").value;

  if (!subject || !hours) return;

  addStudy(subject, hours);
};

function renderStudy() {
  const history = document.getElementById("study-history");

  if (!history) return;

  history.innerHTML = "";

  studyLogs
    .slice()
    .reverse()
    .forEach(log => {
      const li = document.createElement("li");

      li.textContent =
        `${log.subject} — ${log.hours}h`;

      history.appendChild(li);
    });

  updateDashboard();
  renderHeatmap();
}

// ==========================
// HEATMAP
// ==========================

function renderHeatmap() {
  const heatmap = document.getElementById("heatmap");

  if (!heatmap) return;

  heatmap.innerHTML = "";

  for (let i = 0; i < 90; i++) {
    const box = document.createElement("div");

    box.className = "heat-box";

    const intensity = Math.floor(Math.random() * 5);

    const colors = [
      "#222",
      "#365314",
      "#4d7c0f",
      "#65a30d",
      "#84cc16"
    ];

    box.style.background = colors[intensity];

    heatmap.appendChild(box);
  }
}

// ==========================
// PROJECTS
// ==========================

const columns = {
  idea: document.getElementById("col-idea"),
  inprogress: document.getElementById("col-inprogress"),
  brainstorm: document.getElementById("col-brainstorm"),
  done: document.getElementById("col-done")
};

function renderProjects() {
  Object.values(columns).forEach(col => col.innerHTML = "");

  projects.forEach((project, index) => {
    const li = document.createElement("li");

    li.className = "project-card";

    li.innerHTML = `
      ${project.name}
      <select>
        <option value="idea">Idea</option>
        <option value="inprogress">In Progress</option>
        <option value="brainstorm">Brainstorm</option>
        <option value="done">Done</option>
      </select>
    `;

    const select = li.querySelector("select");

    select.value = project.status;

    select.onchange = () => {
      project.status = select.value;
      saveProjects();
    };

    columns[project.status].appendChild(li);
  });

  updateDashboard();
}

function saveProjects() {
  storage.set("projects", projects);
  renderProjects();
}

document.getElementById("project-add-btn").onclick = () => {
  const input = document.getElementById("project-input");

  if (!input.value.trim()) return;

  projects.push({
    name: input.value,
    status: "idea"
  });

  input.value = "";

  saveProjects();
};

// ==========================
// POMODORO
// ==========================

let timer;
let seconds = 1500;
let total = 1500;

const display = document.getElementById("pomo-display");
const bar = document.getElementById("pomo-bar");

function renderTimer() {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;

  display.textContent =
    `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;

  bar.style.width = `${(seconds / total) * 100}%`;
}

document.querySelectorAll(".mode-btn").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".mode-btn")
      .forEach(b => b.classList.remove("active"));

    btn.classList.add("active");

    const mode = btn.dataset.mode;

    if (mode === "focus") total = seconds = 1500;
    if (mode === "short") total = seconds = 300;
    if (mode === "long") total = seconds = 900;

    renderTimer();
  };
});

document.getElementById("pomo-start").onclick = () => {
  clearInterval(timer);

  timer = setInterval(() => {
    seconds--;

    renderTimer();

    if (seconds <= 0) {
      clearInterval(timer);

      alert("Pomodoro complete!");

      pomoSessions++;

      storage.set(
        "pomoSessions",
        pomoSessions
      );

      document.getElementById(
        "pomo-sessions"
      ).textContent =
        `${pomoSessions} sessions`;
    }
  }, 1000);
};

document.getElementById("pomo-reset").onclick = () => {
  clearInterval(timer);
  seconds = total;
  renderTimer();
};

// ==========================
// QUOTES
// ==========================

const quotes = [
  "Without 1, the rest are just zeros.",
  "Discipline compounds.",
  "Focus beats motivation.",
  "Consistency wins.",
  "Build before you consume."
];

document.getElementById("quote-text").textContent =
  quotes[Math.floor(Math.random() * quotes.length)];

// ==========================
// WEEK RESET
// ==========================

function updateReset() {
  const now = new Date();

  const next = new Date();

  next.setDate(
    now.getDate() + (7 - now.getDay())
  );

  next.setHours(0,0,0,0);

  const diff = next - now;

  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff / 3600000) % 24;
  const m = Math.floor(diff / 60000) % 60;

  document.getElementById(
    "week-reset"
  ).textContent =
    `⏳ resets in ${d}d ${h}h ${m}m`;
}

setInterval(updateReset, 60000);
updateReset();

// ==========================
// DASHBOARD
// ==========================

function updateDashboard() {
  const completedTasks =
    tasks.filter(t => t.done).length;

  document.getElementById("task-count").textContent =
    `${completedTasks} / ${tasks.length}`;

  document.querySelector("#score-tasks .score-num")
    .textContent = completedTasks;

  document.querySelector("#score-tasks .score-den")
    .textContent = `/ ${tasks.length}`;

  const completedGoals =
    goals.filter(g => g.done).length;

  document.getElementById("goals-count").textContent =
    `${completedGoals} / ${goals.length}`;

  document.querySelector("#score-goals .score-num")
    .textContent = completedGoals;

  document.querySelector("#score-goals .score-den")
    .textContent = `/ ${goals.length}`;

  const studyToday =
    studyLogs
      .filter(log =>
        new Date(log.date).toDateString() ===
        new Date().toDateString()
      )
      .reduce((sum, log) => sum + log.hours, 0);

  document.querySelector("#score-study .score-num")
    .textContent = `${studyToday}h`;

  const activeProjects =
    projects.filter(p => p.status !== "done").length;

  document.querySelector("#score-projects .score-num")
    .textContent = activeProjects;

  const goalPercent =
    goals.length
      ? (completedGoals / goals.length) * 100
      : 0;

  document.getElementById("goals-bar").style.width =
    `${goalPercent}%`;
}

// ==========================
// INIT
// ==========================

renderTasks();
renderGoals();
renderProjects();
renderStudy();
renderHeatmap();
renderTimer();

document.getElementById("pomo-sessions")
.textContent = `${pomoSessions} sessions`;