"use strict";

/**
 * Model — manages quiz data, state, and question retrieval.
 * Personen & Random categories from remote API, Mathematik & Noten from local JSON.
 */
const Model = (function () {
  let localQuestions = {};
  let apiQuizzes = [];
  let currentCategory = "";
  let currentQuestions = [];
  let currentIndex = 0;
  let score = 0;
  let totalQuestions = 10;
  let answers = [];
  let usedApiIds = [];
  let streak = 0;
  let bestStreak = 0;
  let questionStartTime = 0;

  var PROXY = "api/proxy.php";
  var CATEGORIES = ["Personen", "Random", "mathe", "noten"];

  var ACH_KEYS = ["first_blood", "perfect", "streak5", "streak10", "speedster", "all_cats", "veteran", "scholar"];

  async function loadQuestions() {
    // Load local questions
    try {
      var resp = await fetch("data/questions.json");
      localQuestions = await resp.json();
    } catch (e) {
      localQuestions = {};
    }

    // Load API questions
    try {
      var response = await fetch(PROXY + "?action=quizzes&page=0&size=200", {
        headers: { "Accept": "application/json" }
      });
      if (!response.ok) throw new Error("API failed");
      var data = await response.json();
      apiQuizzes = data.content || data;
    } catch (e) {
      apiQuizzes = [];
    }
  }

  function getCategories() {
    return CATEGORIES;
  }

  function isLocalCategory(cat) {
    return cat === "mathe" || cat === "noten";
  }

  function setCategory(cat) {
    currentCategory = cat;
    currentIndex = 0;
    score = 0;
    answers = [];
    streak = 0;
    bestStreak = 0;
    usedApiIds = [];
    currentQuestions = [];

    if (isLocalCategory(cat)) {
      var pool = localQuestions[cat];
      if (!pool) return;
      var shuffled = pool.slice().sort(function () { return Math.random() - 0.5; });
      currentQuestions = shuffled.slice(0, totalQuestions);
    } else if (cat === "Personen") {
      var pool = apiQuizzes.filter(function (q) { return q.title === "Personen"; });
      var shuffled = pool.slice().sort(function () { return Math.random() - 0.5; });
      currentQuestions = shuffled.slice(0, totalQuestions);
    } else if (cat === "Random") {
      // Everything except Personen
      var pool = apiQuizzes.filter(function (q) { return q.title !== "Personen"; });
      var shuffled = pool.slice().sort(function () { return Math.random() - 0.5; });
      currentQuestions = shuffled.slice(0, totalQuestions);
    }
  }

  function getCurrentQuestion() {
    if (currentIndex >= currentQuestions.length) return null;
    return currentQuestions[currentIndex];
  }

  function getShuffledAnswers(question) {
    var opts = question.options || question.l || [];
    var correct = opts[0];
    var shuffled = opts.slice().sort(function () { return Math.random() - 0.5; });
    return { answers: shuffled, correct: correct };
  }

  function startQuestionTimer() {
    questionStartTime = Date.now();
  }

  function getAnswerTime() {
    return (Date.now() - questionStartTime) / 1000;
  }

  function checkAnswer(selected, correct) {
    var isCorrect = selected === correct;
    if (isCorrect) {
      score++;
      streak++;
      if (streak > bestStreak) bestStreak = streak;
    } else {
      streak = 0;
    }
    answers.push({ correct: isCorrect });
    return isCorrect;
  }

  function getStreak() { return streak; }
  function getBestStreak() { return bestStreak; }

  function nextQuestion() {
    currentIndex++;
  }

  function isFinished() {
    return currentIndex >= currentQuestions.length;
  }

  function getStats() {
    var total = answers.length;
    return {
      total: total,
      correct: score,
      wrong: total - score,
      percent: total > 0 ? Math.round((score / total) * 100) : 0,
      category: currentCategory,
      bestStreak: bestStreak
    };
  }

  function getProgress() {
    var total = currentQuestions.length;
    return {
      current: currentIndex + 1,
      total: total,
      percent: total > 0 ? Math.round(((currentIndex) / total) * 100) : 0
    };
  }

  function getCategory() { return currentCategory; }

  async function checkApiAnswer(quizId, answerIndex) {
    if (quizId < 0) return answerIndex === 0;
    try {
      var response = await fetch(PROXY + "?action=solve&id=" + quizId, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ answer: [answerIndex] })
      });
      var result = await response.json();
      return result.success === true;
    } catch (e) {
      return answerIndex === 0;
    }
  }

  // Nickname
  function getNickname() { return localStorage.getItem("quizpeace_nick") || null; }

  function setNickname(name) {
    var oldNick = getNickname();
    var clean = name.replace(/[<>]/g, "").trim().substring(0, 16);
    localStorage.setItem("quizpeace_nick", clean);
    if (oldNick) {
      var key = "quizpeace_lb";
      var entries = JSON.parse(localStorage.getItem(key) || "[]");
      var changed = false;
      entries.forEach(function (e) { if (e.nick === oldNick) { e.nick = clean; changed = true; } });
      if (changed) localStorage.setItem(key, JSON.stringify(entries));
    }
    return clean;
  }

  // Leaderboard
  var HIGHSCORE_API = "api/highscore.php";

  function saveScore(stats) {
    var nick = getNickname() || "ANON";
    var entry = {
      category: stats.category,
      score: stats.correct,
      total: stats.total,
      percent: stats.percent,
      date: new Date().toLocaleDateString(I18n.getDateLocale()),
      nick: nick
    };

    var key = "quizpeace_lb";
    var entries = JSON.parse(localStorage.getItem(key) || "[]");
    entries.push(entry);
    localStorage.setItem(key, JSON.stringify(entries));

    fetch(HIGHSCORE_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry)
    }).catch(function () {});
  }

  async function getLeaderboard() {
    var result = { all: [] };
    CATEGORIES.forEach(function (cat) { result[cat] = []; });

    try {
      var response = await fetch(HIGHSCORE_API);
      if (!response.ok) throw new Error("Server error");
      var all = await response.json();
      result.all = all.map(function (e) {
        e.percent = e.total > 0 ? Math.round((e.score / e.total) * 100) : 0;
        return e;
      });

      for (var i = 0; i < CATEGORIES.length; i++) {
        var catResp = await fetch(HIGHSCORE_API + "?cat=" + encodeURIComponent(CATEGORIES[i]));
        if (catResp.ok) {
          var catData = await catResp.json();
          result[CATEGORIES[i]] = catData.map(function (e) {
            e.percent = e.total > 0 ? Math.round((e.score / e.total) * 100) : 0;
            return e;
          });
        }
      }
      return result;
    } catch (e) {
      return getLeaderboardLocal();
    }
  }

  function getLeaderboardLocal() {
    var entries = JSON.parse(localStorage.getItem("quizpeace_lb") || "[]");

    function aggregate(list) {
      var map = {};
      list.forEach(function (e) {
        var nick = e.nick || "ANON";
        if (!map[nick]) map[nick] = { nick: nick, score: 0, total: 0, games: 0, lastDate: e.date };
        map[nick].score += e.score;
        map[nick].total += e.total;
        map[nick].games += 1;
        map[nick].lastDate = e.date;
      });
      var arr = [];
      Object.keys(map).forEach(function (k) {
        var p = map[k];
        p.percent = p.total > 0 ? Math.round((p.score / p.total) * 100) : 0;
        arr.push(p);
      });
      return arr.sort(function (a, b) { return b.score - a.score || b.percent - a.percent; }).slice(0, 10);
    }

    var result = { all: aggregate(entries) };
    CATEGORIES.forEach(function (cat) {
      result[cat] = aggregate(entries.filter(function (e) { return e.category === cat; }));
    });
    return result;
  }

  // Achievements
  function getUnlockedAchievements() {
    return JSON.parse(localStorage.getItem("quizpeace_ach") || "[]");
  }

  function unlockAchievement(key) {
    var unlocked = getUnlockedAchievements();
    if (unlocked.indexOf(key) >= 0) return false;
    unlocked.push(key);
    localStorage.setItem("quizpeace_ach", JSON.stringify(unlocked));
    return true;
  }

  function checkAchievements(stats) {
    var newlyUnlocked = [];
    var entries = JSON.parse(localStorage.getItem("quizpeace_lb") || "[]");
    var unlocked = getUnlockedAchievements();

    if (entries.length >= 1 && unlocked.indexOf("first_blood") < 0) {
      if (unlockAchievement("first_blood")) newlyUnlocked.push("first_blood");
    }

    if (stats.percent === 100 && unlocked.indexOf("perfect") < 0) {
      if (unlockAchievement("perfect")) newlyUnlocked.push("perfect");
    }

    if (bestStreak >= 5 && unlocked.indexOf("streak5") < 0) {
      if (unlockAchievement("streak5")) newlyUnlocked.push("streak5");
    }

    if (bestStreak >= 10 && unlocked.indexOf("streak10") < 0) {
      if (unlockAchievement("streak10")) newlyUnlocked.push("streak10");
    }

    var playedCats = {};
    entries.forEach(function (e) { playedCats[e.category] = true; });
    var allPlayed = CATEGORIES.every(function (c) { return playedCats[c]; });
    if (allPlayed && unlocked.indexOf("all_cats") < 0) {
      if (unlockAchievement("all_cats")) newlyUnlocked.push("all_cats");
    }

    if (entries.length >= 10 && unlocked.indexOf("veteran") < 0) {
      if (unlockAchievement("veteran")) newlyUnlocked.push("veteran");
    }

    var totalPoints = 0;
    entries.forEach(function (e) { totalPoints += e.score; });
    if (totalPoints >= 50 && unlocked.indexOf("scholar") < 0) {
      if (unlockAchievement("scholar")) newlyUnlocked.push("scholar");
    }

    return newlyUnlocked;
  }

  function checkSpeedster(answerTime) {
    if (answerTime < 3) {
      var unlocked = getUnlockedAchievements();
      if (unlocked.indexOf("speedster") < 0) {
        if (unlockAchievement("speedster")) return true;
      }
    }
    return false;
  }

  // Theme
  function getTheme() { return localStorage.getItem("quizpeace_theme") || "green"; }
  function setTheme(theme) { localStorage.setItem("quizpeace_theme", theme); }

  return {
    loadQuestions, getCategories, isLocalCategory, setCategory, getCurrentQuestion, getShuffledAnswers,
    checkAnswer, nextQuestion, isFinished, getStats, getProgress, getCategory,
    checkApiAnswer,
    getNickname, setNickname,
    saveScore, getLeaderboard,
    getStreak, getBestStreak,
    startQuestionTimer, getAnswerTime,
    getUnlockedAchievements, checkAchievements, checkSpeedster, ACH_KEYS,
    getTheme, setTheme,
    get currentIndex() { return currentIndex; },
    set currentIndex(val) { currentIndex = val; }
  };
})();
