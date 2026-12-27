const weekSteps = [
  { day: "M", value: 7420 },
  { day: "T", value: 9100 },
  { day: "W", value: 6880 },
  { day: "T", value: 8340 },
  { day: "F", value: 7900 },
  { day: "S", value: 11240 },
  { day: "S", value: 8420, today: true },
];

const weekCalories = [
  { day: "M", value: 420 },
  { day: "T", value: 510 },
  { day: "W", value: 280 },
  { day: "T", value: 640 },
  { day: "F", value: 390 },
  { day: "S", value: 720 },
  { day: "S", value: 612, today: true },
];

const calendar = [
  { label: "Mon", date: "21", done: true, note: "Monday · Push day builder · 28 min" },
  { label: "Tue", date: "22", done: true, note: "Tuesday · Tabata engine · 18 min" },
  { label: "Wed", date: "23", done: false, note: "Wednesday · Rest day" },
  { label: "Thu", date: "24", done: true, note: "Thursday · Core burn circuit · 16 min" },
  { label: "Fri", date: "25", done: false, note: "Friday · Rest day" },
  { label: "Sat", date: "26", done: true, note: "Saturday · Sunset tempo run · 30 min" },
  { label: "Sun", date: "27", done: true, today: true, note: "Sunday · Lower body power · 46 min" },
];

const categories = ["All", "Strength", "HIIT", "Yoga", "Run"];

const exercises = [
  { name: "Lower body power", category: "Strength", meta: "32 min · 6 moves", tag: "Today", mark: "LB" },
  { name: "Push day builder", category: "Strength", meta: "28 min · 5 moves", tag: "Gym", mark: "PD" },
  { name: "Tabata engine", category: "HIIT", meta: "18 min · 8 rounds", tag: "Hot", mark: "HI" },
  { name: "Core burn circuit", category: "HIIT", meta: "16 min · 5 moves", tag: "Quick", mark: "CB" },
  { name: "Mobility flow", category: "Yoga", meta: "24 min · restore", tag: "Easy", mark: "YG" },
  { name: "Sunset tempo run", category: "Run", meta: "30 min · outdoor", tag: "Cardio", mark: "RN" },
];

const state = { screen: "home", category: "All" };

function renderBars(target, rows) {
  const max = Math.max(...rows.map((row) => row.value));
  const chart = document.querySelector(target);
  const plot = chart.classList.contains("compact") ? 82 : 90;
  chart.innerHTML = rows.map((row) => `
    <div class="bar-col ${row.today ? "today" : ""}">
      <b style="height:${Math.max(12, Math.round((row.value / max) * plot))}px" title="${row.value}"></b>
      <span>${row.day}</span>
    </div>
  `).join("");
}

function renderCalendar() {
  document.querySelector("#week-grid").innerHTML = calendar.map((day) => `
    <button class="day ${day.done ? "done" : ""} ${day.today ? "is-active" : ""}" type="button">
      <small>${day.label}</small>
      <strong>${day.date}</strong>
      <i class="dot" aria-hidden="true"></i>
    </button>
  `).join("");
}

function renderCategories() {
  document.querySelector("#category-row").innerHTML = categories.map((category) => `
    <button class="chip ${category === state.category ? "is-active" : ""}" type="button" data-category="${category}">${category}</button>
  `).join("");
}

function renderExercises() {
  const rows = exercises.filter((item) => state.category === "All" || item.category === state.category);
  document.querySelector("#exercise-list").innerHTML = rows.map((item) => `
    <article class="exercise-card">
      <div class="exercise-art">${item.mark}</div>
      <div>
        <h2>${item.name}</h2>
        <p>${item.category} · ${item.meta}</p>
      </div>
      <span class="tag">${item.tag}</span>
    </article>
  `).join("");
}

function setScreen(screen) {
  state.screen = screen;
  document.querySelectorAll(".screen").forEach((section) => {
    section.classList.toggle("is-visible", section.id === `screen-${screen}`);
  });
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.screen === screen);
  });
  document.querySelector("main").scrollTo({ top: 0 });
}

document.addEventListener("click", (event) => {
  const nav = event.target.closest("[data-screen]");
  if (nav) setScreen(nav.dataset.screen);

  const go = event.target.closest("[data-go]");
  if (go) setScreen(go.dataset.go);

  const chip = event.target.closest("[data-category]");
  if (chip) {
    state.category = chip.dataset.category;
    renderCategories();
    renderExercises();
  }

  const day = event.target.closest(".day");
  if (day) {
    document.querySelectorAll(".day").forEach((item) => item.classList.remove("is-active"));
    day.classList.add("is-active");
    const match = calendar.find((item) => item.date === day.querySelector("strong").textContent);
    if (match) document.querySelector("#day-note").textContent = match.note;
  }
});

renderBars("#home-bars", weekSteps);
renderBars("#progress-bars", weekCalories);
renderCalendar();
renderCategories();
renderExercises();
