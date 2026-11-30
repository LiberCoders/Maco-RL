"use strict";

(function () {
  var dataElement = document.getElementById("overview-data");
  var container = document.getElementById("interactive-overview");
  var tooltip = document.getElementById("chart-tooltip");
  var comparisonTooltip = document.getElementById("chart-comparison-tooltip");
  if (!dataElement || !container || !tooltip || !comparisonTooltip) return;
  var data;
  try { data = JSON.parse(dataElement.textContent); } catch (error) { return; }

  var modelById = new Map(data.models.map(function (model) { return [model.id, model]; }));
  var curveSvg = container.querySelector(".efficiency-svg");
  var crosshair = document.getElementById("curve-crosshair");
  var picker = document.getElementById("model-picker");
  var pinned = false;
  var motionPreference = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var updateValues = Array.from(new Set(data.curves.mixed.concat(data.curves.single_equal_allocation).map(function (point) { return point.updates; }))).sort(function (a, b) { return a - b; });
  function cardState(node) {
    return {node: node, key: null, anchor: null, panel: null, hideTimer: null, exitTimer: null, revealFrame: null};
  }
  var primary = cardState(tooltip);
  var comparison = cardState(comparisonTooltip);
  var cards = [primary, comparison];

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function cancelTimer(card, name) {
    if (card[name] !== null) window.clearTimeout(card[name]);
    card[name] = null;
  }
  function reducedMotion() { return motionPreference && motionPreference.matches; }
  function keyOf(point) {
    return point.hasAttribute("data-model") ? "model:" + point.getAttribute("data-model") : "update:" + point.getAttribute("data-updates");
  }
  function refreshHighlights() {
    container.querySelectorAll("[data-model], [data-updates]").forEach(function (point) {
      var key = keyOf(point);
      var card = cards.find(function (item) { return item.key === key; });
      point.classList.toggle("is-active", Boolean(card));
      point.classList.toggle("is-pinned-point", pinned && primary.key === key);
      point.setAttribute("aria-pressed", pinned && primary.key === key ? "true" : "false");
      if (card) point.setAttribute("aria-describedby", card.node.id);
      else point.removeAttribute("aria-describedby");
    });
    picker.value = primary.key && primary.key.indexOf("model:") === 0 ? primary.key.slice(6) : "";
    var curveCard = comparison.key && comparison.key.indexOf("update:") === 0 ? comparison : primary;
    if (crosshair && curveCard.key && curveCard.key.indexOf("update:") === 0) {
      var updates = Number(curveCard.key.slice(7));
      var x = data.curveBounds.left + updates / 180 * (data.curveBounds.right - data.curveBounds.left);
      crosshair.setAttribute("x1", x);
      crosshair.setAttribute("x2", x);
      crosshair.setAttribute("visibility", "visible");
    } else if (crosshair) crosshair.setAttribute("visibility", "hidden");
  }

  function hideCard(card, immediate) {
    cancelTimer(card, "hideTimer");
    cancelTimer(card, "exitTimer");
    if (card.revealFrame !== null) window.cancelAnimationFrame(card.revealFrame);
    card.revealFrame = null;
    card.key = null;
    card.anchor = null;
    card.panel = null;
    card.node.classList.remove("is-visible", "is-pinned", "is-comparison");
    card.node.setAttribute("aria-hidden", "true");
    card.node.removeAttribute("tabindex");
    if (immediate || reducedMotion() || card.node.hidden) card.node.hidden = true;
    else card.exitTimer = window.setTimeout(function () {
      card.node.hidden = true;
      card.exitTimer = null;
      positionCards();
    }, 180);
    refreshHighlights();
  }
  function dismiss() {
    pinned = false;
    cards.forEach(function (card) { hideCard(card, false); });
  }
  function scheduleHide(key) {
    var card = cards.find(function (item) { return item.key === key; });
    if (!card || (card === primary && pinned) || card.node.contains(document.activeElement)) return;
    cancelTimer(card, "hideTimer");
    card.hideTimer = window.setTimeout(function () { hideCard(card, false); }, 90);
  }
  function scheduleCurveHide() {
    cards.forEach(function (card) {
      if (card.key && card.key.indexOf("update:") === 0) scheduleHide(card.key);
    });
  }

  function clamp(value, min, max) { return Math.max(min, Math.min(value, max)); }
  function measure(card) {
    var box = card.node.getBoundingClientRect();
    return {width: card.node.offsetWidth || box.width, height: card.node.offsetHeight || box.height};
  }
  function preferredPosition(card, size) {
    var box = typeof card.anchor === "function" ? card.anchor() : card.anchor.getBoundingClientRect();
    var panel = card.panel && card.panel.getBoundingClientRect();
    var left, top = box.top - 16;
    if (panel && panel.width && panel.right + 14 + size.width <= window.innerWidth - 12) {
      left = panel.right + 14;
      top = panel.top + 48;
    } else if (panel && panel.width && panel.left - size.width - 14 >= 12) {
      left = panel.left - size.width - 14;
      top = panel.top + 48;
    } else {
      left = box.right + 14;
      if (left + size.width > window.innerWidth - 12) left = box.left - size.width - 14;
    }
    return {left: clamp(left, 12, window.innerWidth - size.width - 12), top: clamp(top, 12, window.innerHeight - size.height - 12)};
  }
  function place(card, left, top) {
    card.node.style.left = left + "px";
    card.node.style.top = top + "px";
  }
  function positionCards() {
    if (!primary.key || primary.node.hidden || !primary.anchor) return;
    // Keep the reference card stable when comparisons appear or change.
    // Reserve room for a second card as soon as the first one is pinned.
    var comparing = !comparison.node.hidden && (comparison.key || comparison.exitTimer !== null);
    cards.forEach(function (card) { card.node.style.maxHeight = ""; });
    var size = measure(primary);
    var position = preferredPosition(primary, size);
    var gap = 14, margin = 12;
    var sideBySide = window.innerWidth >= 2 * size.width + gap + 2 * margin;
    if (pinned && sideBySide) {
      var rightLimit = window.innerWidth - margin - 2 * size.width - gap;
      var leftLimit = margin + size.width + gap;
      if (position.left > rightLimit && position.left < leftLimit) {
        position.left = position.left - rightLimit < leftLimit - position.left ? rightLimit : leftLimit;
      }
    }
    place(primary, position.left, position.top);
    if (!comparing) return;
    if (sideBySide) {
      var other = measure(comparison);
      var left = position.left + size.width + gap;
      if (left + other.width > window.innerWidth - margin) left = position.left - other.width - gap;
      place(comparison, left, clamp(position.top, margin, window.innerHeight - other.height - margin));
    } else {
      // Narrow viewports stack two separately scrollable cards without overlap.
      var maxHeight = Math.max(1, Math.floor((window.innerHeight - 3 * margin) / 2));
      cards.forEach(function (card) { card.node.style.maxHeight = maxHeight + "px"; });
      var firstHeight = Math.min(measure(primary).height, maxHeight);
      place(primary, position.left, margin);
      place(comparison, position.left, margin + firstHeight + margin);
    }
  }

  function activate(key, trigger, forcePin) {
    if (forcePin && pinned && primary.key === key) { dismiss(); return null; }
    if (!forcePin && pinned && primary.key === key) {
      hideCard(comparison, false);
      return null;
    }
    var card = pinned && !forcePin ? comparison : primary;
    if (forcePin) {
      hideCard(comparison, true);
      pinned = true;
    }
    cancelTimer(card, "hideTimer");
    cancelTimer(card, "exitTimer");
    if (card.key === key && !forcePin) return null;
    card.key = key;
    card.anchor = trigger;
    card.panel = container.querySelector(key.indexOf("model:") === 0 ? ".performance-panel" : ".efficiency-panel");
    card.node.textContent = "";
    card.node.hidden = false;
    card.node.setAttribute("aria-hidden", "false");
    card.node.classList.toggle("is-pinned", card === primary && pinned);
    card.node.classList.toggle("is-comparison", card === comparison);
    if (pinned) {
      card.node.tabIndex = 0;
      card.node.appendChild(element("p", "tooltip-status", card === primary ? "Pinned" : "Compare"));
    } else card.node.removeAttribute("tabindex");
    refreshHighlights();
    return card;
  }
  function presentCard(card) {
    positionCards();
    if (card.node.classList.contains("is-visible")) return;
    if (reducedMotion()) { card.node.classList.add("is-visible"); return; }
    if (card.revealFrame === null) card.revealFrame = window.requestAnimationFrame(function () {
      card.revealFrame = null;
      if (card.key) card.node.classList.add("is-visible");
    });
  }
  function metricRow(list, name, value, className) {
    var row = element("div", "tooltip-metric" + (className ? " " + className : ""));
    row.appendChild(element("dt", "", name));
    row.appendChild(element("dd", "", value));
    list.appendChild(row);
  }

  function showModel(id, trigger, forcePin) {
    var model = modelById.get(id);
    if (!model) return;
    var card = activate("model:" + id, trigger, forcePin);
    if (!card) return;
    var header = element("div", "tooltip-model-heading");
    var logo = element("img", "tooltip-logo");
    logo.src = "./assets/images/models/" + model.brand + ".png";
    logo.alt = "";
    logo.width = 36;
    logo.height = 36;
    var title = element("div", "");
    title.appendChild(element("p", "tooltip-source", model.source));
    title.appendChild(element("h4", "", model.displayName || model.name));
    header.appendChild(logo);
    header.appendChild(title);
    card.node.appendChild(header);
    var score = element("div", "tooltip-overall");
    score.appendChild(element("span", "", "Overall"));
    score.appendChild(element("strong", "", model.overall.toFixed(2) + "%"));
    card.node.appendChild(score);
    var metrics = element("dl", "tooltip-metrics");
    model.metrics.forEach(function (value, index) { metricRow(metrics, data.metricLabels[index], value.toFixed(2) + "%"); });
    card.node.appendChild(metrics);
    var size;
    if (model.totalB && model.activeB) {
      size = model.totalB + "B total · " + model.activeB + "B active · √(total × active) ≈ " + Math.sqrt(model.totalB * model.activeB).toFixed(1) + "B.";
    } else if (model.totalB) size = model.totalB + "B parameters (dense).";
    else size = "Parameter counts are unspecified; chart placement follows the authors’ source visualization.";
    card.node.appendChild(element("p", "tooltip-note", size));
    if (model.note) card.node.appendChild(element("p", "tooltip-note", model.note));
    presentCard(card);
  }

  function curveAnchor(updates) {
    return function () {
      var box = curveSvg.getBoundingClientRect();
      var x = data.curveBounds.left + updates / 180 * (data.curveBounds.right - data.curveBounds.left);
      var displayX = box.left + x / data.curveBounds.viewBoxWidth * box.width;
      return {left: displayX, right: displayX, top: box.top + box.height * 0.25};
    };
  }
  function showUpdate(updates, trigger, forcePin) {
    var card = activate("update:" + updates, trigger || curveAnchor(updates), forcePin);
    if (!card) return;
    card.node.appendChild(element("p", "tooltip-source", "Training efficiency"));
    card.node.appendChild(element("h4", "", updates + " total optimizer updates"));
    card.node.appendChild(element("p", "tooltip-subtitle", "Best-so-far mean Pass@1 (%)"));
    var metrics = element("dl", "tooltip-metrics");
    var scores = [];
    ["mixed", "single_equal_allocation"].forEach(function (series, index) {
      var point = data.curves[series].find(function (p) { return p.updates === updates; });
      scores.push(point ? point.score : null);
      if (point) metricRow(metrics, index === 0 ? "Maco-RL-3.5" : "Single-task RL", point.score.toFixed(2) + "%", index === 0 ? "mixed" : "single");
    });
    card.node.appendChild(metrics);
    if (scores.every(function (value) { return value !== null; })) {
      var gain = scores[0] - scores[1];
      card.node.appendChild(element("p", "tooltip-difference", (gain >= 0 ? "+" : "") + gain.toFixed(2) + " pp · mixed vs. single-task"));
    }
    card.node.appendChild(element("p", "tooltip-note", "Mean across Claw-Eval, Terminal-Bench 2.1, and SWE-bench Verified. Specialist updates are summed across the three training runs."));
    presentCard(card);
  }

  container.querySelectorAll("[data-model]").forEach(function (point) {
    var id = point.getAttribute("data-model");
    point.addEventListener("pointerenter", function (event) { if (event.pointerType !== "touch") showModel(id, point, false); });
    point.addEventListener("pointerleave", function () { scheduleHide("model:" + id); });
    point.addEventListener("focus", function () { showModel(id, point, false); });
    point.addEventListener("blur", function () { scheduleHide("model:" + id); });
    point.addEventListener("click", function () { showModel(id, point, true); });
    point.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); showModel(id, point, true); }
    });
  });
  function updateAtPointer(event) {
    var box = curveSvg.getBoundingClientRect();
    var x = (event.clientX - box.left) / box.width * data.curveBounds.viewBoxWidth;
    var y = (event.clientY - box.top) / box.height * data.curveBounds.viewBoxHeight;
    var b = data.curveBounds;
    if (x < b.left - 12 || x > b.right + 12 || y < b.top - 12 || y > b.bottom + 12) return null;
    var estimate = (x - b.left) / (b.right - b.left) * 180;
    return updateValues.reduce(function (best, value) { return Math.abs(value - estimate) < Math.abs(best - estimate) ? value : best; }, updateValues[0]);
  }
  curveSvg.addEventListener("pointermove", function (event) {
    if (event.pointerType === "touch") return;
    var updates = updateAtPointer(event);
    if (updates !== null) showUpdate(updates, null, false); else scheduleCurveHide();
  });
  curveSvg.addEventListener("pointerleave", scheduleCurveHide);
  curveSvg.addEventListener("click", function (event) {
    var point = event.target.closest("[data-updates]");
    var updates = point ? Number(point.getAttribute("data-updates")) : updateAtPointer(event);
    if (updates !== null) showUpdate(updates, point, true);
  });
  container.querySelectorAll("[data-updates]").forEach(function (point) {
    var updates = Number(point.getAttribute("data-updates"));
    point.addEventListener("focus", function () { showUpdate(updates, point, false); });
    point.addEventListener("blur", function () { scheduleHide("update:" + updates); });
    point.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); showUpdate(updates, point, true); }
    });
  });
  cards.forEach(function (card) {
    card.node.addEventListener("focusin", function () { cancelTimer(card, "hideTimer"); });
    card.node.addEventListener("focusout", function () { scheduleHide(card.key); });
    card.node.addEventListener("pointerenter", function () { cancelTimer(card, "hideTimer"); });
    card.node.addEventListener("pointerleave", function () { scheduleHide(card.key); });
  });
  picker.addEventListener("change", function () {
    if (picker.value) showModel(picker.value, picker, true); else dismiss();
  });
  document.addEventListener("keydown", function (event) { if (event.key === "Escape") dismiss(); });
  document.addEventListener("pointerdown", function (event) {
    if (cards.some(function (card) { return card.node.contains(event.target); })) return;
    if (container.contains(event.target)) {
      if (event.target.closest("[data-model], [data-updates], #model-picker")) return;
      if (curveSvg.contains(event.target) && updateAtPointer(event) !== null) return;
    }
    dismiss();
  });
  window.addEventListener("resize", positionCards);
  window.addEventListener("scroll", function () {
    if (pinned) { hideCard(comparison, true); positionCards(); }
    else dismiss();
  }, {passive: true});
  refreshHighlights();
}());
