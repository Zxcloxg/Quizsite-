"use strict";

/**
 * Presenter — mediates between Model and View.
 */
const Presenter = (function () {
  let currentCorrectAnswer = "";
  let answered = false;
  let currentQuestion = null;
  let activeLeaderboardTab = "all";
  let timerInterval = null;
  let timerSeconds = 15;
  let timerRemaining = 15;
  var currentScreen = "boot";

  async function init() {
    View.showSpinner(true);
    await Model.loadQuestions();
    View.showSpinner(false);

    View.renderCategories(Model.getCategories());
    bindEvents();

    View.applyTheme(Model.getTheme());
    View.applyTranslations();
    View.updateLangButtons();

    if (!sessionStorage.getItem("quizpeace_booted")) {
      View.playBootSequence(function () {
        sessionStorage.setItem("quizpeace_booted", "1");
        showInitialScreen();
      });
    } else {
      showInitialScreen();
    }
  }

  function showInitialScreen() {
    if (!Model.getNickname()) {
      currentScreen = "nickname";
      View.showScreen("nickname");
    } else {
      currentScreen = "start";
      View.renderNicknameGreeting(Model.getNickname());
      View.showScreen("start");
    }
  }

  function bindEvents() {
    document.getElementById("category-list").addEventListener("click", function (e) {
      var btn = e.target.closest(".category-btn");
      if (!btn) return;
      startQuiz(btn.dataset.category);
    });

    document.getElementById("answers-grid").addEventListener("click", function (e) {
      var btn = e.target.closest(".answer-btn");
      if (!btn || answered) return;
      handleAnswer(btn);
    });

    document.getElementById("next-btn").addEventListener("click", function () {
      nextQuestion();
    });

    document.getElementById("restart-btn").addEventListener("click", function () {
      currentScreen = "start";
      View.showScreen("start");
    });

    document.getElementById("menu-btn").addEventListener("click", function () {
      stopTimer();
      currentScreen = "start";
      View.showScreen("start");
    });

    document.getElementById("nick-submit-btn").addEventListener("click", submitNickname);
    document.getElementById("nick-input").addEventListener("keydown", function (e) {
      if (e.key === "Enter") submitNickname();
    });

    document.getElementById("nick-change-btn").addEventListener("click", function () {
      var input = document.getElementById("nick-input");
      input.value = Model.getNickname() || "";
      currentScreen = "nickname";
      View.showScreen("nickname");
      input.focus();
    });

    document.addEventListener("click", function (e) {
      var btn = e.target.closest(".lang-btn");
      if (!btn) return;
      I18n.setLang(btn.dataset.lang);
      View.applyTranslations();
      View.updateLangButtons();
    });

    document.getElementById("theme-selector").addEventListener("click", function (e) {
      var btn = e.target.closest(".theme-dot");
      if (!btn) return;
      Model.setTheme(btn.dataset.theme);
      View.applyTheme(btn.dataset.theme);
    });

    document.getElementById("lb-open-btn").addEventListener("click", function () {
      openLeaderboard("all");
    });
    document.getElementById("lb-from-stats-btn").addEventListener("click", function () {
      openLeaderboard(Model.getCategory());
    });
    document.getElementById("lb-back-btn").addEventListener("click", function () {
      currentScreen = "start";
      View.showScreen("start");
    });
    document.getElementById("lb-tabs").addEventListener("click", function (e) {
      var btn = e.target.closest(".lb-tab");
      if (!btn) return;
      activeLeaderboardTab = btn.dataset.tab;
      Model.getLeaderboard().then(function (data) { View.renderLeaderboard(data, activeLeaderboardTab); });
    });

    document.getElementById("ach-open-btn").addEventListener("click", function () {
      currentScreen = "achievements";
      View.renderAchievements();
      View.showScreen("achievements");
    });
    document.getElementById("ach-back-btn").addEventListener("click", function () {
      currentScreen = "start";
      View.showScreen("start");
    });

    document.addEventListener("keydown", function (e) {
      if (currentScreen !== "quiz") return;

      var answerIndex = -1;
      if (e.key >= "1" && e.key <= "4") answerIndex = parseInt(e.key) - 1;
      else if (e.key.toLowerCase() === "a") answerIndex = 0;
      else if (e.key.toLowerCase() === "b") answerIndex = 1;
      else if (e.key.toLowerCase() === "c") answerIndex = 2;
      else if (e.key.toLowerCase() === "d") answerIndex = 3;

      if (answerIndex >= 0 && !answered) {
        var buttons = document.querySelectorAll(".answer-btn");
        if (buttons[answerIndex] && !buttons[answerIndex].disabled) {
          handleAnswer(buttons[answerIndex]);
        }
        return;
      }

      if (e.key === "Enter" && answered) {
        nextQuestion();
      }
    });
  }

  function submitNickname() {
    var input = document.getElementById("nick-input");
    var name = input.value.trim();
    if (!name) return;
    Model.setNickname(name);
    View.renderNicknameGreeting(name);
    currentScreen = "start";
    View.showScreen("start");
  }

  function startTimer() {
    stopTimer();
    timerRemaining = timerSeconds;
    View.updateTimer(100);

    timerInterval = setInterval(function () {
      timerRemaining -= 0.5;
      var percent = Math.max(0, (timerRemaining / timerSeconds) * 100);
      View.updateTimer(percent);

      if (timerRemaining <= 0) {
        stopTimer();
        handleTimeout();
      }
    }, 500);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function handleTimeout() {
    if (answered) return;
    answered = true;
    View.clearTyping();

    Model.checkAnswer("__timeout__", currentCorrectAnswer || "__correct__");
    View.disableAllAnswers();

    if (currentCorrectAnswer) {
      var buttons = document.querySelectorAll(".answer-btn");
      buttons.forEach(function (btn) {
        if (btn.dataset.answer === currentCorrectAnswer) btn.classList.add("correct");
      });
    }

    View.updateStreak(Model.getStreak());
    View.showTimeout();
  }

  function startQuiz(category) {
    Model.setCategory(category);
    currentScreen = "quiz";
    View.showScreen("quiz");
    answered = false;
    View.updateStreak(0);
    showCurrentQuestion();
  }

  function showCurrentQuestion() {
    var question = Model.getCurrentQuestion();
    if (!question) {
      stopTimer();
      finishQuiz();
      return;
    }

    answered = false;
    currentQuestion = question;
    var shuffled = Model.getShuffledAnswers(question);
    currentCorrectAnswer = shuffled.correct;

    var progress = Model.getProgress();
    progress.score = Model.getStats().correct;
    View.updateProgress(progress);

    var cat = Model.getCategory();
    var questionText = question.text || question.a || "";
    View.renderQuestion({ a: questionText, shuffled: shuffled.answers }, cat);

    Model.startQuestionTimer();
    startTimer();
  }

  async function handleAnswer(btn) {
    answered = true;
    stopTimer();
    View.clearTyping();
    var selected = btn.dataset.answer;
    var answerTime = Model.getAnswerTime();
    var cat = Model.getCategory();

    if (!Model.isLocalCategory(cat) && currentQuestion.id && currentQuestion.id > 0) {
      // API question — verify via server
      View.showSpinner(true);
      var originalIndex = (currentQuestion.options || []).indexOf(selected);
      var apiCorrect = await Model.checkApiAnswer(currentQuestion.id, originalIndex);
      View.showSpinner(false);

      Model.checkAnswer(apiCorrect ? selected : "wrong", apiCorrect ? selected : "correct");
      btn.classList.add(apiCorrect ? "correct" : "wrong");
      View.disableAllAnswers();
      if (apiCorrect) currentCorrectAnswer = selected;
      View.showFeedback(apiCorrect);
    } else {
      // Local question — correct answer known
      var isCorrect = Model.checkAnswer(selected, currentCorrectAnswer);
      View.highlightAnswers(btn, currentCorrectAnswer, cat);
      View.showFeedback(isCorrect);
    }

    var streak = Model.getStreak();
    View.updateStreak(streak);
    View.showCombo(streak);

    if (Model.checkSpeedster(answerTime)) {
      View.showAchievementToast("speedster");
    }
  }

  function openLeaderboard(tab) {
    activeLeaderboardTab = tab || "all";
    currentScreen = "leaderboard";
    View.showScreen("leaderboard");
    View.renderLeaderboardTabs(Model.getCategories());
    Model.getLeaderboard().then(function (data) { View.renderLeaderboard(data, activeLeaderboardTab); });
  }

  function finishQuiz() {
    var stats = Model.getStats();
    Model.saveScore(stats);

    var newAch = Model.checkAchievements(stats);
    View.showStats(stats);

    newAch.forEach(function (key, i) {
      setTimeout(function () {
        View.showAchievementToast(key);
      }, 500 + i * 3500);
    });

    currentScreen = "stats";
  }

  function nextQuestion() {
    Model.nextQuestion();

    if (Model.isFinished()) {
      stopTimer();
      finishQuiz();
      return;
    }

    showCurrentQuestion();
  }

  return { init };
})();
