"use strict";

(function () {
  var root = document.documentElement;
  var storageKey = "maco-rl-theme";
  var systemTheme = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var preference = "system";

  try {
    var saved = localStorage.getItem(storageKey);
    if (saved === "dark" || saved === "light" || saved === "system") preference = saved;
  } catch (error) {
    // The switch remains usable when storage is disabled.
  }

  function applyTheme() {
    root.dataset.theme = preference === "system" ? (systemTheme && systemTheme.matches ? "dark" : "light") : preference;
    document.querySelectorAll("[data-theme-choice]").forEach(function (button) {
      var selected = button.dataset.themeChoice === preference;
      button.setAttribute("aria-checked", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
  }

  function selectTheme(choice) {
    preference = choice;
    applyTheme();
    try {
      localStorage.setItem(storageKey, preference);
    } catch (error) {
      // Keep the user's selection for this visit even without storage.
    }
  }

  // Run before the stylesheet to avoid a flash of the wrong theme.
  applyTheme();

  function initializePicker() {
    var picker = document.getElementById("theme-picker");
    if (!picker) return;
    var buttons = Array.from(picker.querySelectorAll("[data-theme-choice]"));
    buttons.forEach(function (button, index) {
      button.addEventListener("click", function () { selectTheme(button.dataset.themeChoice); });
      button.addEventListener("keydown", function (event) {
        var next;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % buttons.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index + buttons.length - 1) % buttons.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = buttons.length - 1;
        else return;
        event.preventDefault();
        selectTheme(buttons[next].dataset.themeChoice);
        buttons[next].focus();
      });
    });
    applyTheme();
    picker.hidden = false;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initializePicker);
  else initializePicker();

  function followSystemTheme() {
    if (preference === "system") applyTheme();
  }
  if (systemTheme) {
    if (systemTheme.addEventListener) systemTheme.addEventListener("change", followSystemTheme);
    else if (systemTheme.addListener) systemTheme.addListener(followSystemTheme);
  }
}());
