"use strict";

/**
 * View — handles all DOM manipulation and rendering.
 */
const View = (function () {
  // Screens
  const screenBoot = document.getElementById("screen-boot");
  const screenNickname = document.getElementById("screen-nickname");
  const screenStart = document.getElementById("screen-start");
  const screenQuiz = document.getElementById("screen-quiz");
  const screenStats = document.getElementById("screen-stats");
  const screenLeaderboard = document.getElementById("screen-leaderboard");
  const screenAchievements = document.getElementById("screen-achievements");

  // Quiz elements
  const categoryLabel = document.getElementById("category-label");
  const questionText = document.getElementById("question-text");
  const answersGrid = document.getElementById("answers-grid");
  const feedback = document.getElementById("feedback");
  const nextBtn = document.getElementById("next-btn");
  const progressFill = document.getElementById("progress-fill");
  const progressText = document.getElementById("progress-text");
  const scoreText = document.getElementById("score-text");
  const streakText = document.getElementById("streak-text");
  const vexflowContainer = document.getElementById("vexflow-container");
  const spinner = document.getElementById("spinner");
  const timerFill = document.getElementById("timer-fill");
  const comboPopup = document.getElementById("combo-popup");

  // Stats elements
  const statsPercent = document.getElementById("stats-percent");
  const statsCircle = document.getElementById("stats-circle");
  const statTotal = document.getElementById("stat-total");
  const statCorrect = document.getElementById("stat-correct");
  const statWrong = document.getElementById("stat-wrong");
  const statCategory = document.getElementById("stat-category");

  // Nickname
  const nickGreeting = document.getElementById("nick-greeting");

  // Typing effect state
  var typingInterval = null;

  var answerLabels = ["A", "B", "C", "D"];

  function getCategoryName(cat) {
    // Try i18n key first, otherwise use raw category name
    var key = "cat." + cat;
    var translated = I18n.t(key);
    return translated !== key ? translated : cat;
  }

  function renderCategories(cats) {
    var container = document.getElementById("category-list");
    container.innerHTML = "";
    cats.forEach(function (cat) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "category-btn";
      btn.dataset.category = cat;

      var descKey = "desc." + cat;
      var desc = I18n.t(descKey);
      if (desc === descKey) desc = "// " + cat;

      btn.innerHTML =
        '<span class="prompt">&gt;</span>' +
        '<span class="cmd">CONNECT</span>' +
        '<span class="arg">db://' + cat.toLowerCase().replace(/[^a-z0-9äöüß]/g, "-") + '</span>' +
        '<span class="desc">' + desc + '</span>';
      container.appendChild(btn);
    });
  }

  function renderLeaderboardTabs(cats) {
    var tabsContainer = document.getElementById("lb-tabs");
    tabsContainer.innerHTML = '<button class="lb-tab active" data-tab="all">GESAMT</button>';
    cats.forEach(function (cat) {
      var btn = document.createElement("button");
      btn.className = "lb-tab";
      btn.dataset.tab = cat;
      btn.textContent = cat.toUpperCase();
      tabsContainer.appendChild(btn);
    });
  }

  function showScreen(name) {
    screenBoot.style.display = "none";
    screenNickname.style.display = "none";
    screenStart.style.display = "none";
    screenQuiz.style.display = "none";
    screenStats.style.display = "none";
    screenLeaderboard.style.display = "none";
    screenAchievements.style.display = "none";

    if (name === "boot") screenBoot.style.display = "flex";
    else if (name === "nickname") screenNickname.style.display = "flex";
    else if (name === "start") screenStart.style.display = "flex";
    else if (name === "quiz") screenQuiz.style.display = "flex";
    else if (name === "stats") screenStats.style.display = "flex";
    else if (name === "leaderboard") screenLeaderboard.style.display = "flex";
    else if (name === "achievements") screenAchievements.style.display = "flex";
  }

  // ===== Typing Effect =====
  function typeText(element, text, callback) {
    clearTyping();
    element.textContent = "";
    var i = 0;
    typingInterval = setInterval(function () {
      element.textContent += text[i];
      i++;
      if (i >= text.length) {
        clearInterval(typingInterval);
        typingInterval = null;
        if (callback) callback();
      }
    }, 25);
  }

  function clearTyping() {
    if (typingInterval) {
      clearInterval(typingInterval);
      typingInterval = null;
    }
  }

  function renderQuestion(questionData, category) {
    clearTyping();
    feedback.className = "feedback";
    feedback.textContent = "";
    nextBtn.classList.remove("show");
    vexflowContainer.innerHTML = "";
    vexflowContainer.style.display = "none";
    comboPopup.className = "combo-popup";

    categoryLabel.textContent = getCategoryName(category);

    if (category === "noten") {
      questionText.textContent = I18n.t("music.prompt");
      renderNotes(questionData.a);
    } else if (category === "mathe") {
      questionText.innerHTML = "";
      katex.render(questionData.a, questionText, { throwOnError: false, displayMode: true });
    } else {
      typeText(questionText, questionData.a);
    }

    // Render answers
    answersGrid.innerHTML = "";
    questionData.shuffled.forEach(function (ans, i) {
      var btn = document.createElement("button");
      btn.className = "answer-btn";
      btn.setAttribute("type", "button");

      var label = answerLabels[i] || String(i + 1);

      if (category === "mathe") {
        var prefix = document.createElement("span");
        prefix.textContent = "[" + label + "] ";
        prefix.style.color = "#555";
        btn.appendChild(prefix);
        var mathSpan = document.createElement("span");
        katex.render(ans, mathSpan, { throwOnError: false });
        btn.appendChild(mathSpan);
      } else {
        btn.textContent = "[" + label + "] " + ans;
      }

      btn.dataset.answer = ans;
      btn.dataset.index = i;
      answersGrid.appendChild(btn);
    });
  }

  function renderNotes(noteStr) {
    vexflowContainer.style.display = "flex";
    vexflowContainer.innerHTML = "";

    try {
      var VF = Vex.Flow;
      var div = document.createElement("div");
      vexflowContainer.appendChild(div);

      var renderer = new VF.Renderer(div, VF.Renderer.Backends.SVG);
      renderer.resize(300, 150);
      var context = renderer.getContext();
      context.setFont("Arial", 10);

      var stave = new VF.Stave(10, 20, 270);
      stave.addClef("treble");
      stave.setContext(context).draw();

      var notes;
      if (noteStr.startsWith("(")) {
        var inner = noteStr.replace(/[()]/g, "").trim();
        var parts = inner.split(/\s+/);
        var keys = parts.map(function (n) { return convertNote(n); });
        notes = [new VF.StaveNote({ clef: "treble", keys: keys, duration: "w" })];
      } else {
        notes = [new VF.StaveNote({ clef: "treble", keys: [convertNote(noteStr)], duration: "w" })];
      }

      var voice = new VF.Voice({ num_beats: 4, beat_value: 4 });
      voice.addTickables(notes);
      new VF.Formatter().joinVoices([voice]).format([voice], 220);
      voice.draw(context, stave);
    } catch (e) {
      vexflowContainer.textContent = "NOTE: " + noteStr;
    }
  }

  function convertNote(noteStr) {
    var match = noteStr.match(/^([A-Ha-h])(\d)$/);
    if (!match) return "c/4";
    var note = match[1].toLowerCase();
    if (note === "h") note = "b";
    return note + "/" + match[2];
  }

  function showFeedback(isCorrect) {
    feedback.className = "feedback show " + (isCorrect ? "correct" : "wrong");
    feedback.textContent = isCorrect ? I18n.t("feedback.correct") : I18n.t("feedback.wrong");
    nextBtn.classList.add("show");
  }

  function showTimeout() {
    feedback.className = "feedback show wrong";
    feedback.textContent = I18n.t("timeout");
    nextBtn.classList.add("show");
  }

  function highlightAnswers(selectedBtn, correctAnswer, category) {
    var buttons = answersGrid.querySelectorAll(".answer-btn");
    buttons.forEach(function (btn) {
      btn.disabled = true;
      if (btn.dataset.answer === correctAnswer) btn.classList.add("correct");
    });
    if (selectedBtn && selectedBtn.dataset.answer !== correctAnswer) {
      selectedBtn.classList.add("wrong");
    }
  }

  function disableAllAnswers() {
    answersGrid.querySelectorAll(".answer-btn").forEach(function (btn) { btn.disabled = true; });
  }

  function updateProgress(progress) {
    var cur = String(progress.current).padStart(2, "0");
    var tot = String(progress.total).padStart(2, "0");
    progressText.textContent = "[" + cur + "/" + tot + "]";
    scoreText.textContent = String(progress.score || 0);
    progressFill.style.width = progress.percent + "%";
  }

  function updateStreak(s) {
    streakText.textContent = String(s);
  }

  function showCombo(n) {
    if (n < 3) { comboPopup.className = "combo-popup"; return; }
    comboPopup.textContent = I18n.t("combo").replace("{N}", n);
    comboPopup.className = "combo-popup show " + (n >= 7 ? "ultra" : "fire");
    // Reset animation
    comboPopup.style.animation = "none";
    comboPopup.offsetHeight; // trigger reflow
    comboPopup.style.animation = "";
  }

  // ===== Timer =====
  function updateTimer(percent) {
    timerFill.style.width = percent + "%";
    timerFill.className = "timer-fill" + (percent < 20 ? " danger" : percent < 40 ? " warning" : "");
  }

  function showStats(stats) {
    statsPercent.textContent = stats.percent + "%";

    statsCircle.className = "stats-circle";
    if (stats.percent >= 70) statsCircle.classList.add("good");
    else if (stats.percent >= 40) statsCircle.classList.add("ok");
    else statsCircle.classList.add("bad");

    statTotal.textContent = stats.total;
    statCorrect.textContent = stats.correct;
    statWrong.textContent = stats.wrong;
    statCategory.textContent = getCategoryName(stats.category);

    showScreen("stats");
  }

  function showSpinner(visible) {
    spinner.className = visible ? "spinner show" : "spinner";
  }

  function renderNicknameGreeting(nick) {
    nickGreeting.textContent = I18n.t("nick.greeting").replace("{NICK}", nick);
  }

  function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = I18n.t(el.getAttribute("data-i18n"));
    });
    document.documentElement.lang = I18n.getLang();
    var nick = Model.getNickname();
    if (nick) renderNicknameGreeting(nick);
  }

  function updateLangButtons() {
    var lang = I18n.getLang();
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });
  }

  // ===== Theme =====
  function applyTheme(theme) {
    document.getElementById("crt").setAttribute("data-theme", theme);
    document.querySelectorAll(".theme-dot").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.theme === theme);
    });
  }

  // ===== Boot Sequence =====
  function playBootSequence(callback) {
    showScreen("boot");
    var log = document.getElementById("boot-log");
    log.innerHTML = "";

    var lines = [
      "QuizPeace v1.0",
      "Loading modules......... <span class='boot-ok'>OK</span>",
      "Checking database....... <span class='boot-ok'>4 CATEGORIES FOUND</span>",
      "Connecting to server.... <span class='boot-warn'>ONLINE</span>",
      "Preparing quiz engine... <span class='boot-ok'>READY</span>",
      "",
      "Welcome to QuizPeace!"
    ];

    var i = 0;
    var interval = setInterval(function () {
      if (i >= lines.length) {
        clearInterval(interval);
        setTimeout(callback, 600);
        return;
      }
      var div = document.createElement("div");
      div.className = "boot-line";
      div.innerHTML = lines[i];
      log.appendChild(div);
      i++;
    }, 250);
  }

  // ===== Leaderboard =====
  function renderLeaderboard(data, activeTab) {
    document.querySelectorAll(".lb-tab").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.tab === activeTab);
    });

    var list = document.getElementById("lb-list");
    var entries = data[activeTab] || [];

    if (entries.length === 0) {
      list.innerHTML = "<div class='lb-empty'>" + I18n.t("lb.empty") + "</div>";
      return;
    }

    list.innerHTML = entries.map(function (e, i) {
      var rank = "[" + String(i + 1).padStart(2, "0") + "]";
      var bar = Math.round(e.percent / 10);
      var filled = "\u2588".repeat(bar) + "\u2591".repeat(10 - bar);
      return "<div class='lb-row'>" +
        "<span class='lb-rank'>" + rank + "</span>" +
        "<span class='lb-nick'>" + (e.nick || "ANON") + "</span>" +
        "<span class='lb-total-score'>" + e.score + " pts</span>" +
        "<span class='lb-bar'>" + filled + "</span>" +
        "<span class='lb-pct'>" + String(e.percent).padStart(3, " ") + "%</span>" +
        "<span class='lb-games'>" + e.games + "x</span>" +
        "</div>";
    }).join("");
  }

  // ===== Achievements =====
  function renderAchievements() {
    var unlocked = Model.getUnlockedAchievements();
    var list = document.getElementById("ach-list");
    var icons = {
      first_blood: "\u2694", perfect: "\u2605", streak5: "\u2B50", streak10: "\u26A1",
      speedster: "\u23F1", all_cats: "\u2B22", veteran: "\u2660", scholar: "\u2B21"
    };

    list.innerHTML = Model.ACH_KEYS.map(function (key) {
      var isUnlocked = unlocked.indexOf(key) >= 0;
      return "<div class='ach-row'>" +
        "<span class='ach-icon " + (isUnlocked ? "" : "locked") + "'>" + (icons[key] || "\u25CB") + "</span>" +
        "<span class='ach-name " + (isUnlocked ? "unlocked" : "locked") + "'>" + I18n.t("ach." + key) + "</span>" +
        "</div>";
    }).join("");
  }

  function showAchievementToast(key) {
    var toast = document.getElementById("ach-toast");
    toast.innerHTML = "<div class='ach-toast-title'>ACHIEVEMENT UNLOCKED</div>" + I18n.t("ach." + key);
    toast.classList.add("show");
    setTimeout(function () { toast.classList.remove("show"); }, 3000);
  }

  return {
    showScreen, renderQuestion, showFeedback, showTimeout,
    highlightAnswers, disableAllAnswers, updateProgress,
    showStats, showSpinner,
    renderNicknameGreeting, applyTranslations, updateLangButtons,
    applyTheme, playBootSequence,
    updateStreak, showCombo, updateTimer,
    renderLeaderboard, renderLeaderboardTabs, renderAchievements, showAchievementToast,
    renderCategories, clearTyping
  };
})();
