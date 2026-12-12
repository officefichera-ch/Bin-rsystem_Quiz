/* Bitwerk: Umrechner, Rechner, Quiz und lokaler Lernstand. */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const STORAGE_KEY = "bitwerk-progress-v1";
const BASES = [2, 10, 16];

function loadProgress() {
  const empty = {
    points: 0,
    answered: 0,
    correct: 0,
    quizzes: 0,
    days: {},
    streak: 0,
    lastDay: null,
  };

  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return empty;
  }
}

const progress = loadProgress();

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function todayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseNumber(value, base) {
  const input = value.trim().replace(/\s+/g, "");
  const validDigits = {
    2: /^[01]+$/,
    10: /^\d+$/,
    16: /^[0-9a-f]+$/i,
  };

  if (!validDigits[base].test(input)) {
    throw new Error("Ungültige Zahl für dieses Zahlensystem.");
  }

  const number = Number.parseInt(input, base);
  if (!Number.isSafeInteger(number)) {
    throw new Error("Die Zahl ist zu groß.");
  }
  return number;
}

function formatNumber(number, base) {
  if (!Number.isSafeInteger(number)) return "—";
  const sign = number < 0 ? "-" : "";
  return sign + Math.abs(number).toString(base).toUpperCase();
}

function showDate() {
  const date = new Intl.DateTimeFormat("de-CH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  $("#today").textContent = date.toUpperCase();
}

function convertNumber() {
  try {
    const number = parseNumber($("#number").value, Number($("#base").value));
    $("#binary").textContent = formatNumber(number, 2);
    $("#decimal").textContent = formatNumber(number, 10);
    $("#hex").textContent = formatNumber(number, 16);
  } catch {
    $("#binary").textContent = "—";
    $("#decimal").textContent = "—";
    $("#hex").textContent = "—";
  }
}

function calculate() {
  try {
    const first = parseNumber($("#leftNum").value, Number($("#leftBase").value));
    const second = parseNumber($("#rightNum").value, Number($("#rightBase").value));
    const operator = $("#operator").value;

    if (operator === "/" && second === 0) {
      throw new Error("Durch null kann man nicht teilen.");
    }

    const operations = {
      "+": () => first + second,
      "-": () => first - second,
      "*": () => first * second,
      "/": () => Math.trunc(first / second),
    };
    const result = operations[operator]();

    if (!Number.isSafeInteger(result)) {
      throw new Error("Das Ergebnis ist zu groß.");
    }

    $("#rBinary").textContent = formatNumber(result, 2);
    $("#rDecimal").textContent = formatNumber(result, 10);
    $("#rHex").textContent = formatNumber(result, 16);
    $("#calcHint").textContent = operator === "/" && first % second !== 0
      ? "Nachkommastellen werden abgeschnitten."
      : "Jede Zahl wird zuerst in ihren Wert umgewandelt und dann verrechnet.";
  } catch (error) {
    $("#rBinary").textContent = "—";
    $("#rDecimal").textContent = "—";
    $("#rHex").textContent = "—";
    $("#calcHint").textContent = error.message.includes("Zahl")
      ? "Prüfe, ob die Ziffern zum ausgewählten Zahlensystem passen."
      : error.message;
  }
}

function switchTabs() {
  $$(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const showConverter = tab.dataset.view === "convert";
      $$(".tab").forEach((item) => item.classList.toggle("active", item === tab));
      $("#convertView").classList.toggle("hidden", !showConverter);
      $("#practiceView").classList.toggle("hidden", showConverter);
    });
  });
}

function drawProgress() {
  $("#totalPoints").innerHTML = `${progress.points} <small>XP</small>`;
  $("#accuracy").innerHTML = `${progress.answered
    ? Math.round((progress.correct / progress.answered) * 100)
    : "—"} <small>%</small>`;
  $("#quizzes").textContent = progress.quizzes;
  $("#learned").textContent = progress.answered;
  $("#streak").textContent = progress.streak;

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return {
      key: todayKey(date),
      label: new Intl.DateTimeFormat("de-CH", { weekday: "short" })
        .format(date)
        .slice(0, 2),
    };
  });
  const highestCount = Math.max(1, ...days.map(({ key }) => progress.days[key] || 0));

  $("#chart").innerHTML = days.map(({ key, label }, index) => {
    const count = progress.days[key] || 0;
    const height = Math.max(5, (count / highestCount) * 62);
    const todayClass = index === 6 ? "today" : "";
    return `<div class="bar-col">
      <div class="bar ${todayClass}" style="height:${height}px;animation-delay:${index * 55}ms" title="${count} Fragen"></div>
      <span>${label}</span>
    </div>`;
  }).join("");

  const weekCount = days.reduce((sum, { key }) => sum + (progress.days[key] || 0), 0);
  $("#weekCount").textContent = `${weekCount} Fragen`;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function baseName(base) {
  return { 2: "Binär", 10: "Dezimal", 16: "Hexadezimal" }[base];
}

function makeChoices(answer, base) {
  const values = new Set([answer]);
  while (values.size < 4) {
    const guess = Math.random() < 0.6
      ? answer + randomInt(-12, 12)
      : randomInt(0, 120);
    if (guess >= 0 && guess !== answer) values.add(guess);
  }
  return [...values]
    .sort(() => Math.random() - 0.5)
    .map((value) => formatNumber(value, base));
}

function makeQuestion() {
  const type = randomInt(0, 4);
  const number = randomInt(3, 200);

  if (type < 3) {
    const fromBase = BASES[type];
    const toBase = BASES[(type + 1) % BASES.length];
    const answer = formatNumber(number, toBase);
    return {
      kind: "Konvertierung",
      prompt: `Wandle ${baseName(fromBase)} in ${baseName(toBase)} um.`,
      context: formatNumber(number, fromBase),
      answer,
      options: makeChoices(number, toBase),
      explanation: `${formatNumber(number, fromBase)} (${baseName(fromBase)}) entspricht ${answer} (${baseName(toBase)}).`,
    };
  }

  const first = randomInt(3, 40);
  const second = randomInt(1, Math.min(first, 16));
  const operator = type === 3 ? "+" : "−";
  const result = operator === "+" ? first + second : first - second;
  const base = BASES[randomInt(0, 2)];
  const answer = formatNumber(result, base);
  return {
    kind: "Rechnen",
    prompt: "Was ist das Ergebnis?",
    context: `${formatNumber(first, base)} ${operator} ${formatNumber(second, base)} · ${baseName(base)}`,
    answer,
    options: makeChoices(result, base),
    explanation: `Das Ergebnis ist ${answer} (${baseName(base)}).`,
  };
}

let questions = [];
let questionIndex = 0;
let quizScore = 0;
let answerLocked = false;

function startQuiz() {
  questions = Array.from({ length: 25 }, makeQuestion);
  questionIndex = 0;
  quizScore = 0;
  $("#quizOverlay").classList.remove("hidden");
  renderQuestion();
}

function closeQuiz() {
  if (confirm("Quiz wirklich beenden? Dein Zwischenstand wird nicht gespeichert.")) {
    $("#quizOverlay").classList.add("hidden");
  }
}

function renderQuestion() {
  answerLocked = false;
  const question = questions[questionIndex];
  const questionNumber = questionIndex + 1;
  const options = question.options.map((option, index) => `
    <button class="answer" data-answer="${index}">
      <span class="answer-key">${String.fromCharCode(65 + index)}</span> ${option}
    </button>`).join("");

  $("#quizModal").innerHTML = `
    <div class="modal-top">
      <span>BITWERK QUIZ · ${String(questionNumber).padStart(2, "0")} / 25</span>
      <button class="close" id="closeQuiz" aria-label="Quiz schließen">×</button>
    </div>
    <div class="q-progress"><div style="width:${questionIndex / 25 * 100}%"></div></div>
    <div class="question-kicker">${question.kind} / Frage ${questionNumber}</div>
    <h2 class="question">${question.prompt}</h2>
    <div class="q-context">${question.context}</div>
    <div class="answers">${options}</div>
    <div class="feedback" id="feedback"></div>
    <div class="modal-actions">
      <span style="font:10px monospace;color:var(--muted)">+10 XP pro richtiger Antwort</span>
      <button class="primary next-btn hidden" id="nextQuestion">
        ${questionNumber === 25 ? "Ergebnis" : "Weiter"} →
      </button>
    </div>`;

  $("#closeQuiz").addEventListener("click", closeQuiz);
  $$(".answer").forEach((button) => {
    button.addEventListener("click", () => chooseAnswer(button));
  });
  $("#nextQuestion").addEventListener("click", nextQuestion);
}

function chooseAnswer(button) {
  if (answerLocked) return;
  answerLocked = true;

  const question = questions[questionIndex];
  const selected = question.options[Number(button.dataset.answer)];
  const isCorrect = selected === question.answer;

  $$(".answer").forEach((option) => {
    option.disabled = true;
    if (question.options[Number(option.dataset.answer)] === question.answer) {
      option.classList.add("correct");
    }
  });

  if (isCorrect) {
    quizScore += 1;
  } else {
    button.classList.add("wrong");
  }

  const feedback = $("#feedback");
  feedback.textContent = isCorrect ? "Richtig! Gut gemacht." : `Noch nicht ganz. ${question.explanation}`;
  feedback.style.color = isCorrect ? "var(--green)" : "var(--red)";
  $("#nextQuestion").classList.remove("hidden");
}

function nextQuestion() {
  questionIndex += 1;
  if (questionIndex === questions.length) {
    finishQuiz();
  } else {
    renderQuestion();
  }
}

function finishQuiz() {
  const today = todayKey();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  progress.points += quizScore * 10;
  progress.answered += 25;
  progress.correct += quizScore;
  progress.quizzes += 1;
  progress.days[today] = (progress.days[today] || 0) + 25;

  if (progress.lastDay !== today) {
    progress.streak = progress.lastDay === todayKey(yesterday) ? progress.streak + 1 : 1;
  }
  progress.lastDay = today;
  saveProgress();
  drawProgress();

  const percentage = Math.round((quizScore / 25) * 100);
  const title = percentage >= 88
    ? "Hervorragend!"
    : percentage >= 68
      ? "Stark gemacht!"
      : percentage >= 40
        ? "Guter Anfang!"
        : "Weiter üben!";

  $("#quizModal").innerHTML = `
    <div class="result-screen">
      <div class="score-ring"><strong>${quizScore}<small>/25</small></strong></div>
      <div class="question-kicker">QUIZ ABGESCHLOSSEN</div>
      <h2>${title}</h2>
      <p>Du hast <b>${quizScore} von 25 Fragen</b> richtig beantwortet (${percentage}%).<br>
        Dafür erhältst du <b>+${quizScore * 10} XP</b>.</p>
      <button class="primary" id="done">Weiterlernen →</button>
    </div>`;
  $("#done").addEventListener("click", () => {
    $("#quizOverlay").classList.add("hidden");
  });
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2400);
}

let reminderInterval;

function sendReminder() {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Zeit für Bitwerk ✦", {
      body: "Ein paar Minuten Übung bringen dich weiter.",
      tag: "bitwerk-daily",
    });
  } else {
    showToast("Zeit für eine kurze Bitwerk-Lernrunde!");
  }
}

function scheduleReminder(time) {
  clearInterval(reminderInterval);
  const [hour, minute] = time.split(":").map(Number);
  let lastReminderDay = "";

  reminderInterval = setInterval(() => {
    const now = new Date();
    const today = todayKey();
    if (now.getHours() === hour && now.getMinutes() === minute && lastReminderDay !== today) {
      lastReminderDay = today;
      sendReminder();
    }
  }, 15000);
  localStorage.setItem("bitwerk-reminder", time);
}

async function enableReminder() {
  const time = $("#reminderTime").value;
  if (!time) {
    showToast("Bitte wähle zuerst eine Uhrzeit.");
    return;
  }

  if ("Notification" in window && Notification.permission === "default") {
    await Notification.requestPermission();
  }

  scheduleReminder(time);
  $("#reminderStatus").textContent = `Erinnerung um ${time} Uhr aktiv, solange diese Seite geöffnet ist.`;
  $("#reminderStatus").classList.add("active");
  showToast("Erinnerung gespeichert.");
}

function restoreReminder() {
  const savedTime = localStorage.getItem("bitwerk-reminder");
  if (!savedTime) return;

  $("#reminderTime").value = savedTime;
  $("#reminderStatus").textContent = "Tägliche Erinnerung aktiv, solange diese Seite geöffnet ist.";
  $("#reminderStatus").classList.add("active");
  scheduleReminder(savedTime);
}

showDate();
drawProgress();
switchTabs();
convertNumber();
calculate();
restoreReminder();

$("#number").addEventListener("input", convertNumber);
$("#base").addEventListener("change", convertNumber);

["leftNum", "rightNum", "leftBase", "rightBase", "operator"].forEach((id) => {
  $(`#${id}`).addEventListener("input", calculate);
  $(`#${id}`).addEventListener("change", calculate);
});

$("#startQuiz").addEventListener("click", startQuiz);
$("#setReminder").addEventListener("click", enableReminder);
