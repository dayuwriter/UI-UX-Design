const courses = [
  { id: "everyday", title: "Everyday English Conversations", level: "B1", lessons: "8 / 12", progress: 68, tone: "linear-gradient(135deg,#6b4c9a,#8d6bb8)" },
  { id: "writing", title: "Academic Writing Lab", level: "B2", lessons: "5 / 12", progress: 42, tone: "linear-gradient(135deg,#4f7ea8,#7eb6dc)" },
  { id: "ielts", title: "IELTS Listening Sprint", level: "B2", lessons: "9 / 11", progress: 81, tone: "linear-gradient(135deg,#3f2d63,#6b4c9a)" },
  { id: "business", title: "Business English Meetings", level: "B1", lessons: "3 / 12", progress: 25, tone: "linear-gradient(135deg,#5b8fb8,#b7d8ee)" },
];

const quizzes = [
  { title: "Phrasal verbs check", course: "Everyday English", when: "Tomorrow · 19:00", status: "Scheduled" },
  { title: "Listening mock 3", course: "IELTS Listening Sprint", when: "Friday · 18:30", status: "Scheduled" },
  { title: "Meeting phrases quiz", course: "Business English", when: "Monday · 20:00", status: "Open soon" },
];

const notes = [
  { id: "everyday-8", title: "Softening opinions", course: "Everyday English", pages: "4 pages" },
  { id: "writing-5", title: "Thesis statements", course: "Academic Writing Lab", pages: "6 pages" },
  { id: "ielts-9", title: "Map labeling cues", course: "IELTS Listening Sprint", pages: "3 pages" },
  { id: "business-3", title: "Opening a meeting", course: "Business English", pages: "5 pages" },
];

const badges = [
  { mark: "6d", name: "Steady streak", detail: "Studied 6 days in a row", locked: false },
  { mark: "Q1", name: "First quiz", detail: "Finished a scored quiz", locked: false },
  { mark: "Nt", name: "Note keeper", detail: "Downloaded 3 lesson sheets", locked: false },
  { mark: "▶", name: "Lesson flow", detail: "Watched 8 video lessons", locked: false },
  { mark: "100", name: "Perfect score", detail: "Score 100% on a quiz", locked: true },
  { mark: "★", name: "Course finisher", detail: "Complete one full course", locked: true },
];

const goals = [
  { id: "video", label: "Watch today’s video lesson", done: true },
  { id: "notes", label: "Review downloaded notes", done: true },
  { id: "quiz", label: "Complete one interactive quiz", done: false },
  { id: "speak", label: "Practice 6 speaking lines", done: false },
];

const quizBank = [
  {
    q: "Which reply softens a disagreement?",
    choices: ["You are wrong about that.", "I see it a little differently.", "That makes no sense."],
    answer: 1,
    why: "“A little differently” keeps the tone collaborative.",
  },
  {
    q: "Choose the more natural phrase for a meeting.",
    choices: ["That’s fair, though I have one concern.", "Your idea is bad.", "Stop talking."],
    answer: 0,
    why: "Acknowledge first, then raise the concern.",
  },
  {
    q: "What does “I’d push back on that slightly” mean?",
    choices: ["I fully agree.", "I want to delay the meeting.", "I disagree in a careful way."],
    answer: 2,
    why: "Push back slightly is a polite challenge.",
  },
  {
    q: "Pick the best follow-up after you disagree.",
    choices: ["Anyway, moving on.", "Can I explain why I see it that way?", "Never mind."],
    answer: 1,
    why: "Offering a reason keeps the conversation open.",
  },
  {
    q: "Which sentence is too direct for a first disagreement?",
    choices: ["I might look at it from another angle.", "That’s not how it works.", "I hear your point."],
    answer: 1,
    why: "“That’s not how it works” can sound dismissive.",
  },
  {
    q: "Complete: “I agree with the goal, ___ the timeline feels tight.”",
    choices: ["but", "so", "because"],
    answer: 0,
    why: "“But” introduces a gentle contrast.",
  },
];

const state = {
  view: "dashboard",
  quizIndex: 0,
  quizScore: 0,
  quizLocked: false,
  playing: false,
  playTimer: null,
  playSeconds: 0,
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function toast(message) {
  const el = $("#toast");
  el.hidden = false;
  el.textContent = message;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.hidden = true; }, 2200);
}

function setView(view) {
  state.view = view;
  $$(".view").forEach((section) => section.classList.toggle("is-visible", section.id === `view-${view}`));
  $$(".nav-item").forEach((btn) => btn.classList.toggle("is-active", btn.dataset.view === view));
  const section = $(`#view-${view}`);
  $("#page-title").textContent = section?.dataset.title || "Learnly";
  $("#page-eyebrow").textContent = section?.dataset.eyebrow || "Learnly";
  if (view !== "quizzes") resetQuizPanels();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function courseCard(course) {
  return `
    <article class="course-card" data-course="${course.id}">
      <div class="course-cover" style="background:${course.tone}">
        <span>${course.level} · ${course.lessons} lessons</span>
        <strong>${course.title}</strong>
      </div>
      <div class="course-body">
        <div class="progress-row">
          <div class="bar"><span style="width:${course.progress}%"></span></div>
          <span>${course.progress}%</span>
        </div>
        <div class="course-meta">
          <span>Lesson progress</span>
          <button class="text-btn" type="button" data-open-lesson="${course.id}">Open lesson</button>
        </div>
      </div>
    </article>
  `;
}

function quizItem(quiz) {
  return `
    <article class="quiz-item">
      <div>
        <strong>${quiz.title}</strong>
        <p class="muted">${quiz.course}</p>
        <time>${quiz.when}</time>
      </div>
      <span class="btn secondary">${quiz.status}</span>
    </article>
  `;
}

function badgeCard(badge) {
  return `
    <article class="badge-card ${badge.locked ? "locked" : ""}">
      <div class="badge-medal">${badge.mark}</div>
      <strong>${badge.name}</strong>
      <small>${badge.locked ? "Locked · " : ""}${badge.detail}</small>
    </article>
  `;
}

function renderGoals() {
  $("#goal-list").innerHTML = goals.map((goal) => `
    <li>
      <label>
        <input type="checkbox" data-goal="${goal.id}" ${goal.done ? "checked" : ""} />
        <span>${goal.label}</span>
      </label>
    </li>
  `).join("");
  updateGoalRing();
}

function updateGoalRing() {
  const done = goals.filter((goal) => goal.done).length;
  const percent = Math.round((done / goals.length) * 100);
  const circle = $("#goal-ring");
  const length = 301.6;
  circle.style.strokeDashoffset = String(length - (length * percent) / 100);
  $("#goal-percent").textContent = `${percent}%`;
}

function render() {
  $("#dashboard-courses").innerHTML = courses.slice(0, 4).map(courseCard).join("");
  $("#all-courses").innerHTML = courses.map(courseCard).join("");
  $("#dashboard-quizzes").innerHTML = quizzes.map(quizItem).join("");
  $("#quiz-schedule").innerHTML = quizzes.map(quizItem).join("");
  $("#dashboard-badges").innerHTML = badges.slice(0, 4).map(badgeCard).join("");
  $("#badge-grid").innerHTML = badges.map(badgeCard).join("");
  $("#notes-grid").innerHTML = notes.map((note) => `
    <article class="note-card">
      <p class="eyebrow">${note.course}</p>
      <h3>${note.title}</h3>
      <small>${note.pages} · PDF preview</small>
      <button class="btn secondary" type="button" data-download="${note.id}">Download notes</button>
    </article>
  `).join("");
  renderGoals();
}

function downloadNotes(id) {
  const note = notes.find((item) => item.id === id) || notes[0];
  const body = [
    `Learnly notes: ${note.title}`,
    `Course: ${note.course}`,
    "",
    "Key phrases",
    "- I see it a little differently.",
    "- That’s fair, though I have one concern.",
    "- Can I explain why I see it that way?",
    "",
    "Speaking drill",
    "1. Restate the other person’s point.",
    "2. Soften your disagreement.",
    "3. Give one reason.",
    "",
    "Sample data for UI preview.",
  ].join("\n");
  const blob = new Blob([body], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${note.id}-notes.txt`;
  link.click();
  URL.revokeObjectURL(url);
  toast(`Downloaded ${note.title} notes`);
}

function resetQuizPanels() {
  $("#quiz-hub").classList.remove("hidden");
  $("#quiz-play").classList.add("hidden");
  $("#quiz-result").classList.add("hidden");
}

function startQuiz() {
  setView("quizzes");
  state.quizIndex = 0;
  state.quizScore = 0;
  state.quizLocked = false;
  $("#quiz-hub").classList.add("hidden");
  $("#quiz-result").classList.add("hidden");
  $("#quiz-play").classList.remove("hidden");
  showQuestion();
}

function showQuestion() {
  const item = quizBank[state.quizIndex];
  state.quizLocked = false;
  $("#quiz-count").textContent = `Question ${state.quizIndex + 1} of ${quizBank.length}`;
  $("#quiz-bar").style.width = `${((state.quizIndex + 1) / quizBank.length) * 100}%`;
  $("#quiz-question").textContent = item.q;
  $("#quiz-choices").innerHTML = item.choices.map((choice, index) => `
    <button class="choice" type="button" data-choice="${index}">${choice}</button>
  `).join("");
  $("#quiz-feedback").hidden = true;
  $("#quiz-next").hidden = true;
}

function pickChoice(index) {
  if (state.quizLocked) return;
  state.quizLocked = true;
  const item = quizBank[state.quizIndex];
  $$("#quiz-choices .choice").forEach((btn) => {
    const choice = Number(btn.dataset.choice);
    if (choice === item.answer) btn.classList.add("is-correct");
    if (choice === index && index !== item.answer) btn.classList.add("is-wrong");
  });
  const feedback = $("#quiz-feedback");
  feedback.hidden = false;
  if (index === item.answer) {
    state.quizScore += 1;
    feedback.textContent = `Correct. ${item.why}`;
  } else {
    feedback.textContent = `Not quite. ${item.why}`;
  }
  $("#quiz-next").hidden = false;
  $("#quiz-next").textContent = state.quizIndex === quizBank.length - 1 ? "See score" : "Next question";
}

function nextQuestion() {
  if (state.quizIndex === quizBank.length - 1) {
    $("#quiz-play").classList.add("hidden");
    $("#quiz-result").classList.remove("hidden");
    $("#quiz-score").textContent = `You scored ${state.quizScore} / ${quizBank.length}`;
    const quizGoal = goals.find((goal) => goal.id === "quiz");
    if (quizGoal) quizGoal.done = true;
    renderGoals();
    return;
  }
  state.quizIndex += 1;
  showQuestion();
}

function togglePlay() {
  state.playing = !state.playing;
  $("#play-btn").setAttribute("aria-label", state.playing ? "Pause video lesson" : "Play video lesson");
  $("#play-btn").innerHTML = state.playing
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h3v12H8zm5 0h3v12h-3z"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 7 9 5-9 5V7z"/></svg>';
  if (state.playing) {
    state.playTimer = setInterval(() => {
      state.playSeconds = Math.min(860, state.playSeconds + 1);
      const mins = String(Math.floor(state.playSeconds / 60)).padStart(2, "0");
      const secs = String(state.playSeconds % 60).padStart(2, "0");
      $("#player-time").textContent = `${mins}:${secs}`;
      $("#player-progress").style.width = `${(state.playSeconds / 860) * 100}%`;
      if (state.playSeconds >= 860) togglePlay();
    }, 1000);
  } else {
    clearInterval(state.playTimer);
  }
}

document.addEventListener("click", (event) => {
  const viewBtn = event.target.closest("[data-view]");
  if (viewBtn) setView(viewBtn.dataset.view);

  const jump = event.target.closest("[data-view-jump]");
  if (jump) setView(jump.dataset.viewJump);

  const openLesson = event.target.closest("[data-open-lesson]");
  if (openLesson) setView("lessons");

  const download = event.target.closest("[data-download]");
  if (download) downloadNotes(download.dataset.download);

  const start = event.target.closest("[data-start-quiz]");
  if (start) startQuiz();

  const choice = event.target.closest("[data-choice]");
  if (choice) pickChoice(Number(choice.dataset.choice));
});

$("#goal-list").addEventListener("change", (event) => {
  const input = event.target.closest("[data-goal]");
  if (!input) return;
  const goal = goals.find((item) => item.id === input.dataset.goal);
  if (goal) goal.done = input.checked;
  updateGoalRing();
});

$("#search").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  if (!query) {
    const practice = $(".practice-card");
    if (practice) practice.hidden = false;
    render();
    return;
  }
  const matchedCourses = courses.filter((course) => course.title.toLowerCase().includes(query));
  const matchedQuizzes = quizzes.filter((quiz) => `${quiz.title} ${quiz.course}`.toLowerCase().includes(query));
  const matchedNotes = notes.filter((note) => `${note.title} ${note.course}`.toLowerCase().includes(query));
  $("#dashboard-courses").innerHTML = matchedCourses.map(courseCard).join("") || `<p class="muted">No matching courses.</p>`;
  $("#all-courses").innerHTML = matchedCourses.map(courseCard).join("") || `<p class="muted">No matching courses.</p>`;
  $("#dashboard-quizzes").innerHTML = matchedQuizzes.map(quizItem).join("") || `<p class="muted">No matching quizzes.</p>`;
  $("#quiz-schedule").innerHTML = matchedQuizzes.map(quizItem).join("") || `<p class="muted">No matching quizzes.</p>`;
  const practice = $(".practice-card");
  if (practice) {
    const practiceText = "interactive quiz softening opinions everyday english";
    practice.hidden = !practiceText.includes(query);
  }
  $("#notes-grid").innerHTML = matchedNotes.map((note) => `
    <article class="note-card">
      <p class="eyebrow">${note.course}</p>
      <h3>${note.title}</h3>
      <small>${note.pages} · PDF preview</small>
      <button class="btn secondary" type="button" data-download="${note.id}">Download notes</button>
    </article>
  `).join("") || `<p class="muted">No matching notes.</p>`;
});

$("#play-btn").addEventListener("click", togglePlay);
$("#mark-watched").addEventListener("click", () => {
  const videoGoal = goals.find((goal) => goal.id === "video");
  if (videoGoal) videoGoal.done = true;
  renderGoals();
  $("#mark-watched").textContent = "Watched";
  $("#mark-watched").disabled = true;
  $("#lesson-progress-bar").style.width = "75%";
  $("#lesson-progress-label").textContent = "9 / 12";
  const current = $(".chapter-list .current");
  if (current) {
    current.classList.remove("current");
    current.classList.add("done");
    current.nextElementSibling?.classList.add("current");
  }
  toast("Lesson marked as watched");
});
$("#quiz-next").addEventListener("click", nextQuestion);
$("#quiz-exit").addEventListener("click", resetQuizPanels);

render();
