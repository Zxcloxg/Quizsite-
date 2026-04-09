"use strict";

var CACHE_NAME = "quizpeace-v1";
var ASSETS = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/i18n.js",
  "./js/model.js",
  "./js/view.js",
  "./js/presenter.js",
  "./js/app.js",
  "./data/questions.json",
  "./manifest.json",
  "./images/icon-192.svg",
  "./images/icon-512.svg"
];

// Install — cache all assets
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(
        names.filter(function (name) {
          return name !== CACHE_NAME;
        }).map(function (name) {
          return caches.delete(name);
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch — cache first, then network
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  if (event.request.url.includes("/api/")) return;

  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (response) {
        if (response.status === 200) {
          var responseClone = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      });
    }).catch(function () {
      if (event.request.mode === "navigate") {
        return caches.match("./index.html");
      }
    })
  );
});
