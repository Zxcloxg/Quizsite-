"use strict";

/**
 * I18n — Internationalization module (DE / EN / RU).
 */
var I18n = (function () {
  var STORAGE_KEY = "quizpeace_lang";
  var currentLang = localStorage.getItem(STORAGE_KEY) || "de";

  var translations = {
    de: {
      "welcome":           "Willkommen im System. Wähle eine Datenbank zum Entschlüsseln:",
      "hint":              "_ Cursor bereit. Wähle einen Eintrag.",
      "desc.Personen":     "// Historische Persönlichkeiten",
      "desc.Random":       "// Zufällige Fragen aus allen Bereichen",
      "desc.mathe":        "// Formeln & Gleichungen",
      "desc.noten":        "// Musiknotation erkennen",
      "desc.leaderboard":  "// Highscores",
      "sidebar.module":    "MODUL",
      "sidebar.progress":  "FORTSCHRITT",
      "sidebar.points":    "PUNKTE",
      "sidebar.status":    "DECRYPTING...",
      "btn.menu":          "> HAUPTMENÜ_",
      "btn.next":          "> WEITER_",
      "btn.leaderboard":   "> BESTENLISTE_",
      "btn.back":          "> ZURÜCK ZUM HAUPTMENÜ_",
      "stats.title":       "SYSTEM REPORT",
      "stats.module":      "MODUL ........",
      "stats.questions":   "FRAGEN .......",
      "stats.correct":     "KORREKT ......",
      "stats.wrong":       "FEHLER .......",
      "lb.title":          "BESTENLISTE",
      "lb.empty":          "> KEINE EINTRÄGE_",
      "tab.all":           "GESAMT",
      "cat.Personen":      "DB://PERSONEN",
      "cat.Random":        "DB://RANDOM",
      "cat.mathe":         "DB://MATH",
      "cat.noten":         "DB://MUSIC",
      "feedback.correct":  "> ACCESS GRANTED",
      "feedback.wrong":    "> ACCESS DENIED",
      "music.prompt":      "Identifiziere die angezeigte Note/den Akkord:",
      "nick.title":        "IDENTIFIKATION ERFORDERLICH",
      "nick.label":        "Gib deinen Codenamen ein:",
      "nick.submit":       "> BESTÄTIGEN_",
      "nick.change":       "[NICK ÄNDERN]",
      "nick.greeting":     "HALLO, {NICK}",
      "sidebar.streak":    "STREAK",
      "sidebar.timer":     "ZEIT",
      "combo":             "COMBO x{N}!",
      "timeout":           "> ZEIT ABGELAUFEN!",
      "theme.label":       "PHOSPHOR",
      "achievements":      "ERRUNGENSCHAFTEN",
      "ach.btn":           "> ERRUNGENSCHAFTEN_",
      "desc.achievements": "// Trophäen",
      "ach.first_blood":   "FIRST BLOOD — Erstes Quiz abgeschlossen",
      "ach.perfect":       "FLAWLESS — 100% in einem Quiz",
      "ach.streak5":       "ON FIRE — 5 richtige Antworten in Folge",
      "ach.streak10":      "UNSTOPPABLE — 10 richtige Antworten in Folge",
      "ach.speedster":     "SPEEDSTER — Antwort unter 3 Sekunden",
      "ach.all_cats":      "EXPLORER — Alle 4 Kategorien gespielt",
      "ach.veteran":       "VETERAN — 10 Quizze abgeschlossen",
      "ach.scholar":       "SCHOLAR — 50+ Punkte gesammelt"
    },
    en: {
      "welcome":           "Welcome to the system. Choose a database to decrypt:",
      "hint":              "_ Cursor ready. Select an entry.",
      "desc.Personen":     "// Historical Figures",
      "desc.Random":       "// Random Questions from All Areas",
      "desc.mathe":        "// Formulas & Equations",
      "desc.noten":        "// Music Notation Recognition",
      "desc.leaderboard":  "// Highscores",
      "sidebar.module":    "MODULE",
      "sidebar.progress":  "PROGRESS",
      "sidebar.points":    "POINTS",
      "sidebar.status":    "DECRYPTING...",
      "btn.menu":          "> MAIN MENU_",
      "btn.next":          "> NEXT_",
      "btn.leaderboard":   "> LEADERBOARD_",
      "btn.back":          "> BACK TO MAIN MENU_",
      "stats.title":       "SYSTEM REPORT",
      "stats.module":      "MODULE .......",
      "stats.questions":   "QUESTIONS ....",
      "stats.correct":     "CORRECT ......",
      "stats.wrong":       "ERRORS .......",
      "lb.title":          "LEADERBOARD",
      "lb.empty":          "> NO ENTRIES_",
      "tab.all":           "TOTAL",
      "cat.Personen":      "DB://PERSONEN",
      "cat.Random":        "DB://RANDOM",
      "cat.mathe":         "DB://MATH",
      "cat.noten":         "DB://MUSIC",
      "feedback.correct":  "> ACCESS GRANTED",
      "feedback.wrong":    "> ACCESS DENIED",
      "music.prompt":      "Identify the displayed note/chord:",
      "nick.title":        "IDENTIFICATION REQUIRED",
      "nick.label":        "Enter your codename:",
      "nick.submit":       "> CONFIRM_",
      "nick.change":       "[CHANGE NICK]",
      "nick.greeting":     "HELLO, {NICK}",
      "sidebar.streak":    "STREAK",
      "sidebar.timer":     "TIME",
      "combo":             "COMBO x{N}!",
      "timeout":           "> TIME'S UP!",
      "theme.label":       "PHOSPHOR",
      "achievements":      "ACHIEVEMENTS",
      "ach.btn":           "> ACHIEVEMENTS_",
      "desc.achievements": "// Trophies",
      "ach.first_blood":   "FIRST BLOOD — First quiz completed",
      "ach.perfect":       "FLAWLESS — 100% on a quiz",
      "ach.streak5":       "ON FIRE — 5 correct answers in a row",
      "ach.streak10":      "UNSTOPPABLE — 10 correct answers in a row",
      "ach.speedster":     "SPEEDSTER — Answer under 3 seconds",
      "ach.all_cats":      "EXPLORER — Played all 4 categories",
      "ach.veteran":       "VETERAN — 10 quizzes completed",
      "ach.scholar":       "SCHOLAR — 50+ points collected"
    },
    ru: {
      "welcome":           "Добро пожаловать в систему. Выберите базу данных для расшифровки:",
      "hint":              "_ Курсор готов. Выберите запись.",
      "desc.Personen":     "// Исторические личности",
      "desc.Random":       "// Случайные вопросы из всех областей",
      "desc.mathe":        "// Формулы и уравнения",
      "desc.noten":        "// Распознавание нот",
      "desc.leaderboard":  "// Рекорды",
      "sidebar.module":    "МОДУЛЬ",
      "sidebar.progress":  "ПРОГРЕСС",
      "sidebar.points":    "ОЧКИ",
      "sidebar.status":    "РАСШИФРОВКА...",
      "btn.menu":          "> ГЛАВНОЕ МЕНЮ_",
      "btn.next":          "> ДАЛЕЕ_",
      "btn.leaderboard":   "> ТАБЛИЦА ЛИДЕРОВ_",
      "btn.back":          "> НАЗАД В ГЛАВНОЕ МЕНЮ_",
      "stats.title":       "ОТЧЁТ СИСТЕМЫ",
      "stats.module":      "МОДУЛЬ .......",
      "stats.questions":   "ВОПРОСЫ ......",
      "stats.correct":     "ВЕРНО ........",
      "stats.wrong":       "ОШИБКИ .......",
      "lb.title":          "ТАБЛИЦА ЛИДЕРОВ",
      "lb.empty":          "> НЕТ ЗАПИСЕЙ_",
      "tab.all":           "ВСЕ",
      "cat.Personen":      "DB://ПЕРСОНЫ",
      "cat.Random":        "DB://СЛУЧАЙНЫЕ",
      "cat.mathe":         "DB://MATH",
      "cat.noten":         "DB://MUSIC",
      "feedback.correct":  "> ДОСТУП РАЗРЕШЁН",
      "feedback.wrong":    "> ДОСТУП ЗАПРЕЩЁН",
      "music.prompt":      "Определите отображённую ноту/аккорд:",
      "nick.title":        "ТРЕБУЕТСЯ ИДЕНТИФИКАЦИЯ",
      "nick.label":        "Введите своё кодовое имя:",
      "nick.submit":       "> ПОДТВЕРДИТЬ_",
      "nick.change":       "[СМЕНИТЬ НИК]",
      "nick.greeting":     "ПРИВЕТ, {NICK}",
      "sidebar.streak":    "СЕРИЯ",
      "sidebar.timer":     "ВРЕМЯ",
      "combo":             "КОМБО x{N}!",
      "timeout":           "> ВРЕМЯ ВЫШЛО!",
      "theme.label":       "ФОСФОР",
      "achievements":      "ДОСТИЖЕНИЯ",
      "ach.btn":           "> ДОСТИЖЕНИЯ_",
      "desc.achievements": "// Трофеи",
      "ach.first_blood":   "FIRST BLOOD — Первый квиз пройден",
      "ach.perfect":       "FLAWLESS — 100% в квизе",
      "ach.streak5":       "ON FIRE — 5 правильных подряд",
      "ach.streak10":      "UNSTOPPABLE — 10 правильных подряд",
      "ach.speedster":     "SPEEDSTER — Ответ быстрее 3 секунд",
      "ach.all_cats":      "EXPLORER — Все 4 категории пройдены",
      "ach.veteran":       "VETERAN — 10 квизов пройдено",
      "ach.scholar":       "SCHOLAR — 50+ очков набрано"
    }
  };

  // Fallback API questions per language
  var fallbackQuestions = {
    de: [
      { id: -1,  a: "Was bedeutet HTTP?",               l: ["HyperText Transfer Protocol", "High Tech Protocol", "HyperText TCP", "Home Transfer Protocol"] },
      { id: -2,  a: "Was ist eine IP-Adresse?",          l: ["Eindeutige Netzwerkadresse eines Geräts", "Internetprotokoll-Passwort", "Interner PC-Name", "Sicherheits-ID"] },
      { id: -3,  a: "Was bedeutet DNS?",                 l: ["Domain Name System", "Data Network Service", "Digital Node Setup", "Direct Name Server"] },
      { id: -4,  a: "Welches Protokoll verschlüsselt?",  l: ["HTTPS", "HTTP", "FTP", "SMTP"] },
      { id: -5,  a: "Was ist ein Router?",               l: ["Netzwerkgerät zum Weiterleiten von Paketen", "Ein Webserver", "Ein Browser-Plugin", "Ein Betriebssystem"] },
      { id: -6,  a: "Was steht hinter Port 443?",        l: ["HTTPS", "HTTP", "FTP", "SSH"] },
      { id: -7,  a: "Was ist eine URL?",                 l: ["Adresse einer Ressource im Internet", "Typ einer Netzwerkkarte", "Name eines Servers", "Verschlüsselungskey"] },
      { id: -8,  a: "Was bedeutet TCP?",                 l: ["Transmission Control Protocol", "Transfer Connection Protocol", "Terminal Control Program", "Text Communication Protocol"] },
      { id: -9,  a: "Was ist ein Cookie im Web?",        l: ["Kleine Datei zur Sitzungsspeicherung", "Ein Virus", "Ein Bildformat", "Eine API-Anfrage"] },
      { id: -10, a: "Was ist REST?",                     l: ["Architekturstil für Web-APIs", "Datenbanksprache", "Ein Betriebssystem", "Ein Verschlüsselungsverfahren"] },
      { id: -11, a: "Was ist eine API?",                 l: ["Schnittstelle zur Kommunikation zwischen Programmen", "Ein Datenbanktyp", "Eine Programmiersprache", "Ein Netzwerkprotokoll"] },
      { id: -12, a: "Was bedeutet JSON?",                l: ["JavaScript Object Notation", "Java Sync Object Network", "Joint System Object Node", "Java Standard Output Notation"] }
    ],
    en: [
      { id: -1,  a: "What does HTTP stand for?",           l: ["HyperText Transfer Protocol", "High Tech Protocol", "HyperText TCP", "Home Transfer Protocol"] },
      { id: -2,  a: "What is an IP address?",              l: ["Unique network address of a device", "Internet Protocol Password", "Internal PC Name", "Security ID"] },
      { id: -3,  a: "What does DNS stand for?",            l: ["Domain Name System", "Data Network Service", "Digital Node Setup", "Direct Name Server"] },
      { id: -4,  a: "Which protocol provides encryption?", l: ["HTTPS", "HTTP", "FTP", "SMTP"] },
      { id: -5,  a: "What is a router?",                   l: ["Network device for forwarding packets", "A web server", "A browser plugin", "An operating system"] },
      { id: -6,  a: "What runs on port 443?",              l: ["HTTPS", "HTTP", "FTP", "SSH"] },
      { id: -7,  a: "What is a URL?",                      l: ["Address of a resource on the Internet", "Type of network card", "Name of a server", "Encryption key"] },
      { id: -8,  a: "What does TCP stand for?",            l: ["Transmission Control Protocol", "Transfer Connection Protocol", "Terminal Control Program", "Text Communication Protocol"] },
      { id: -9,  a: "What is a web cookie?",               l: ["Small file for session storage", "A virus", "An image format", "An API request"] },
      { id: -10, a: "What is REST?",                       l: ["Architectural style for web APIs", "Database language", "An operating system", "An encryption method"] },
      { id: -11, a: "What is an API?",                     l: ["Interface for communication between programs", "A database type", "A programming language", "A network protocol"] },
      { id: -12, a: "What does JSON stand for?",           l: ["JavaScript Object Notation", "Java Sync Object Network", "Joint System Object Node", "Java Standard Output Notation"] }
    ],
    ru: [
      { id: -1,  a: "Что означает HTTP?",                    l: ["HyperText Transfer Protocol", "High Tech Protocol", "HyperText TCP", "Home Transfer Protocol"] },
      { id: -2,  a: "Что такое IP-адрес?",                   l: ["Уникальный сетевой адрес устройства", "Пароль интернет-протокола", "Внутреннее имя ПК", "ID безопасности"] },
      { id: -3,  a: "Что означает DNS?",                     l: ["Domain Name System", "Data Network Service", "Digital Node Setup", "Direct Name Server"] },
      { id: -4,  a: "Какой протокол обеспечивает шифрование?", l: ["HTTPS", "HTTP", "FTP", "SMTP"] },
      { id: -5,  a: "Что такое маршрутизатор?",              l: ["Сетевое устройство для пересылки пакетов", "Веб-сервер", "Плагин браузера", "Операционная система"] },
      { id: -6,  a: "Что работает на порту 443?",            l: ["HTTPS", "HTTP", "FTP", "SSH"] },
      { id: -7,  a: "Что такое URL?",                        l: ["Адрес ресурса в Интернете", "Тип сетевой карты", "Имя сервера", "Ключ шифрования"] },
      { id: -8,  a: "Что означает TCP?",                     l: ["Transmission Control Protocol", "Transfer Connection Protocol", "Terminal Control Program", "Text Communication Protocol"] },
      { id: -9,  a: "Что такое cookie в вебе?",              l: ["Небольшой файл для хранения сессии", "Вирус", "Формат изображения", "API-запрос"] },
      { id: -10, a: "Что такое REST?",                       l: ["Архитектурный стиль для веб-API", "Язык баз данных", "Операционная система", "Метод шифрования"] },
      { id: -11, a: "Что такое API?",                        l: ["Интерфейс для связи между программами", "Тип базы данных", "Язык программирования", "Сетевой протокол"] },
      { id: -12, a: "Что означает JSON?",                    l: ["JavaScript Object Notation", "Java Sync Object Network", "Joint System Object Node", "Java Standard Output Notation"] }
    ]
  };

  function setLang(lang) {
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
  }

  function getLang() {
    return currentLang;
  }

  function t(key) {
    return (translations[currentLang] && translations[currentLang][key])
      || translations["de"][key]
      || key;
  }

  function getFallbackQuestions() {
    return fallbackQuestions[currentLang] || fallbackQuestions["de"];
  }

  function getDateLocale() {
    if (currentLang === "en") return "en-US";
    if (currentLang === "ru") return "ru-RU";
    return "de-DE";
  }

  return {
    setLang: setLang,
    getLang: getLang,
    t: t,
    getFallbackQuestions: getFallbackQuestions,
    getDateLocale: getDateLocale
  };
})();
