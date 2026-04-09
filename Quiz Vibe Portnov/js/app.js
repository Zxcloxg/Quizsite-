"use strict";

// Register Service Worker for PWA
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").then(function (reg) {
      console.log("Service Worker registered:", reg.scope);
    }).catch(function (err) {
      console.log("Service Worker registration failed:", err);
    });
  });
}

// Initialize app when DOM is ready
document.addEventListener("DOMContentLoaded", function () {
  Presenter.init();
});
