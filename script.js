const STORAGE_KEY = "codealpha_fitness_logs";

const GOALS = {
  steps: 8000,
  calories: 500,
  duration: 45
};

function getLocalDateStr(dateObj = new Date()) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getPastDateStr(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return getLocalDateStr(d);
}

function getDefaultLogs() {
  return [
    { id: 1, date: getPastDateStr(0), type: "Running", steps: 4200, duration: 28, calories: 290 },
    { id: 2, date: getPastDateStr(1), type: "Cycling", steps: 1500, duration: 35, calories: 340 },
    { id: 3, date: getPastDateStr(2), type: "Gym Workout", steps: 2100, duration: 45, calories: 380 },
    { id: 4, date: getPastDateStr(4), type: "Walking", steps: 6500, duration: 40, calories: 240 }
  ];
}

function loadLogs() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    const defaults = getDefaultLogs();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(saved);
}

let logs = loadLogs();

// DOM Elements
const todayLabel = document.getElementById("todayLabel");
const todayStepsEl = document.getElementById("todaySteps");
const todayCaloriesEl = document.getElementById("todayCalories");
const todayDurationEl = document.getElementById("todayDuration");
const todayWorkoutsEl = document.getElementById("todayWorkouts");

const stepsBar = document.getElementById("stepsBar");
const caloriesBar = document.getElementById("caloriesBar");
const durationBar = document.getElementById("durationBar");

const stepsPercentEl = document.getElementById("stepsPercent");
const caloriesPercentEl = document.getElementById("caloriesPercent");
const durationPercentEl = document.getElementById("durationPercent");

const metricSelect = document.getElementById("metricSelect");
const weeklyChart = document.getElementById("weeklyChart");

const activityForm = document.getElementById("activityForm");
const dateInput = document.getElementById("dateInput");
const typeInput = document.getElementById("typeInput");
const stepsInput = document.getElementById("stepsInput");
const durationInput = document.getElementById("durationInput");
const caloriesInput = document.getElementById("caloriesInput");

const activityList = document.getElementById("activityList");
const emptyState = document.getElementById("emptyState");
const totalCount = document.getElementById("totalCount");

// Set initial date display & input
todayLabel.textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric"
});
dateInput.value = getLocalDateStr();

function saveLogs() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

function renderDashboard() {
  const todayStr = getLocalDateStr();
  const todayLogs = logs.filter((item) => item.date === todayStr);

  const totalSteps = todayLogs.reduce((sum, item) => sum + item.steps, 0);
  const totalCalories = todayLogs.reduce((sum, item) => sum + item.calories, 0);
  const totalDuration = todayLogs.reduce((sum, item) => sum + item.duration, 0);

  todayStepsEl.textContent = totalSteps.toLocaleString();
  todayCaloriesEl.textContent = totalCalories.toLocaleString();
  todayDurationEl.textContent = totalDuration;
  todayWorkoutsEl.textContent = todayLogs.length;

  const stepsPct = Math.min(100, Math.round((totalSteps / GOALS.steps) * 100));
  const calPct = Math.min(100, Math.round((totalCalories / GOALS.calories) * 100));
  const durPct = Math.min(100, Math.round((totalDuration / GOALS.duration) * 100));

  stepsBar.style.width = `${stepsPct}%`;
  caloriesBar.style.width = `${calPct}%`;
  durationBar.style.width = `${durPct}%`;

  stepsPercentEl.textContent = `${stepsPct}%`;
  caloriesPercentEl.textContent = `${calPct}%`;
  durationPercentEl.textContent = `${durPct}%`;
}

function renderWeeklyChart() {
  const metric = metricSelect.value;
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = getLocalDateStr(d);
    const dayName = d.toLocaleDateString("en-US", { weekday: "short" });

    const value = logs
      .filter((item) => item.date === dateStr)
      .reduce((sum, item) => sum + item[metric], 0);

    days.push({ dateStr, dayName, value, isToday: i === 0 });
  }

  const maxVal = Math.max(...days.map((d) => d.value), 1);

  weeklyChart.innerHTML = days
    .map((day) => {
      const heightPct = day.value === 0 ? 2 : Math.max(8, Math.round((day.value / maxVal) * 100));
      return `
        <div class="chart-col">
          <span class="bar-value">${day.value > 0 ? day.value : "-"}</span>
          <div class="bar-wrapper">
            <div class="bar-fill ${day.isToday ? "today-bar" : ""}" style="height: ${heightPct}%"></div>
          </div>
          <span class="bar-label">${day.dayName}</span>
        </div>
      `;
    })
    .join("");
}

function renderActivityList() {
  totalCount.textContent = `${logs.length} ${logs.length === 1 ? "entry" : "entries"}`;

  if (logs.length === 0) {
    activityList.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  activityList.innerHTML = sorted
    .map(
      (item) => `
      <div class="activity-item">
        <div class="activity-info">
          <h3>${item.type}</h3>
          <p class="activity-meta">${item.date}</p>
        </div>
        <div class="activity-metrics">
          <span class="tag">${item.steps.toLocaleString()} steps</span>
          <span class="tag time">${item.duration} min</span>
          <span class="tag cal">${item.calories} kcal</span>
          <button class="delete-btn" data-id="${item.id}">Delete</button>
        </div>
      </div>
    `
    )
    .join("");
}

function renderAll() {
  renderDashboard();
  renderWeeklyChart();
  renderActivityList();
}

// Events
activityForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const newEntry = {
    id: Date.now(),
    date: dateInput.value,
    type: typeInput.value,
    steps: Number(stepsInput.value) || 0,
    duration: Number(durationInput.value) || 0,
    calories: Number(caloriesInput.value) || 0
  };

  logs.push(newEntry);
  saveLogs();
  renderAll();

  stepsInput.value = "0";
  durationInput.value = "";
  caloriesInput.value = "";
});

metricSelect.addEventListener("change", renderWeeklyChart);

activityList.addEventListener("click", (e) => {
  if (e.target.classList.contains("delete-btn")) {
    const id = Number(e.target.dataset.id);
    logs = logs.filter((item) => item.id !== id);
    saveLogs();
    renderAll();
  }
});

// Initial Render
renderAll();