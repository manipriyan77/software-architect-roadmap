(function () {
  "use strict";
  var M = window.MANIFEST, B = document.body, ROOT = B.dataset.root || "";
  var CUR = B.dataset.area && B.dataset.slug ? B.dataset.area + "/" + B.dataset.slug : "";
  var isCourse = B.dataset.course === "1";
  var root = document.documentElement;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function short(t) { return t.split(/[:&,(]/)[0].trim(); }

  /* ---------- theme ---------- */
  root.dataset.theme = get("rm4:theme") || "light";

  /* ---------- state ---------- */
  var T = [], IDX = {};
  var trackColors = {
    frontend: "var(--violet)",
    backend: "var(--teal)",
    cloud: "var(--amber)"
  };
  M.areas.forEach(function (area) { area.color = trackColors[area.id]; });
  M.areas.forEach(function (a) { a.topics.forEach(function (t) { t.area = a.id; t.key = a.id + "/" + t.slug; t.color = a.color; T.push(t); }); });
  M.idx.forEach(function (e) { (IDX[e[0]] = IDX[e[0]] || []).push(e); });
  function st(t) { try { return JSON.parse(get("rm3:" + t.key) || "{}"); } catch (e) { return {}; } }
  function done(t) { var o = st(t), n = 0; for (var k in o) if (o[k]) n++; return n; }
  function bySlug(s) { return T.filter(function (x) { return x.slug === s; })[0]; }
  function byKey(k) { return T.filter(function (x) { return x.key === k; })[0]; }
  function totals() { var d = 0, t = 0; T.forEach(function (x) { d += done(x); t += x.total; }); return [d, t]; }
  function ring(p, size, w) {
    var r = (size - w) / 2, c = 2 * Math.PI * r;
    return '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--line2)" stroke-width="' + w + '"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--ok)" stroke-width="' + w + '" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - p / 100)) + '" style="transition:stroke-dashoffset .5s"/></svg>';
  }
  function toast(m) {
    var t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; B.appendChild(t); }
    t.textContent = m; t.classList.add("on"); setTimeout(function () { t.classList.remove("on"); }, 2600);
  }

  /* ---------- navigation ---------- */
  var icons = {
    home: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    book: '<path d="M4 19V5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1Zm8-13v14"/>',
    map: '<circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="m7 11 10-5m-10 7 10 5"/>',
    chart: '<path d="M4 4v16h16M8 16v-4m5 4V8m5 8V5"/>',
    frontend: '<rect x="3" y="4" width="18" height="15" rx="2"/><path d="M3 8h18m-11 3-2 2 2 2m4-4 2 2-2 2"/>',
    backend: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h2m-2 9h2"/>',
    cloud: '<path d="M7 18a5 5 0 1 1 1-9.9 6 6 0 0 1 11 3 3.5 3.5 0 0 1-.5 6.9Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',
    stack: '<path d="m12 3 9 5-9 5-9-5 9-5Zm9 9-9 5-9-5m18 4-9 5-9-5"/>',
    database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13a8 3 0 0 0 16 0v-13M4 12a8 3 0 0 0 16 0"/>',
    shield: '<path d="m12 3 8 3v6c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3Zm-3 9 2 2 4-4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  function icon(name) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
  }

  var activeArea = M.areas.find(function (a) { return a.id === B.dataset.area; });
  var currentTopic = CUR && byKey(CUR);
  var dashboard = $("#dashboard");
  var destinations = [
    ["index.html", "home", "Home"],
    ["index.html#tracks", "compass", "Tracks"],
    ["courses/index.html", "book", "Courses"],
    ["index.html#skill-map", "map", "Skill map"],
    ["index.html#progress", "chart", "Progress"]
  ];
  function destinationLinks() {
    var chartAnchors = ["#tracks", "#skill-map", "#progress"];
    return destinations.map(function ([href, glyph, label]) {
      var hash = location.hash;
      var active = (href === "index.html" && dashboard && !chartAnchors.includes(hash)) ||
        (href === "courses/index.html" && isCourse) ||
        (href === "index.html#tracks" && activeArea && !isCourse) ||
        (dashboard && chartAnchors.includes(hash) && href === "index.html" + hash);
      return '<a href="' + ROOT + href + '"' + (active ? ' aria-current="location"' : '') +
        '>' + icon(glyph) + '<span>' + label + '</span></a>';
    }).join("");
  }

  var top = document.createElement("header");
  top.className = "top workspace-bar";
  top.innerHTML = '<a class="skip-link" href="#main">Skip to content</a>' +
    '<a class="brand" aria-label="Architect Roadmaps dashboard" href="' + ROOT + 'index.html"><i aria-hidden="true"></i><span>Architect <strong>Roadmaps</strong></span></a>' +
    '<div class="top-main"><div class="search" role="search">' + icon("search") +
    '<input id="q" type="search" aria-label="Search roadmaps and lessons" placeholder="Find a topic or lesson" autocomplete="off" aria-controls="results" aria-expanded="false"><kbd>/</kbd><div id="results"></div></div>' +
    '<button type="button" class="ibtn" id="theme" aria-label="Toggle theme"></button></div>';
  B.classList.add("workspace", "field-layout");
  B.prepend(top);
  var main = $("main");
  main.id = "main";
  main.tabIndex = -1;
  var rail = document.createElement("nav");
  rail.className = "destination-rail";
  rail.setAttribute("aria-label", "Main navigation");
  rail.innerHTML = destinationLinks();
  top.after(rail);
  if (dashboard) window.addEventListener("hashchange", function () {
    var focusIndex = $$("a", rail).indexOf(document.activeElement);
    rail.innerHTML = destinationLinks();
    if (focusIndex >= 0) $$("a", rail)[focusIndex].focus({ preventScroll: true });
  });
  var tip = document.createElement("div");
  tip.id = "tip";
  B.appendChild(tip);
  function themeIcon() {
    var isDark = root.dataset.theme === "dark";
    var button = $("#theme");
    button.innerHTML = icon(isDark ? "sun" : "moon");
    button.title = isDark ? "Switch to light theme" : "Switch to dark theme";
    button.setAttribute("aria-pressed", String(!isDark));
  }
  themeIcon();
  $("#theme").onclick = function () {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    set("rm4:theme", root.dataset.theme);
    themeIcon();
  };

  function refreshChrome() {
    M.areas.forEach(function (a) {
      var d = 0, t = 0; a.topics.forEach(function (x) { var tk = byKey(a.id + "/" + x.slug); d += done(tk); t += tk.total; });
      var track = $('[data-track-progress="' + a.id + '"]');
      if (track) track.textContent = d + " / " + t + " complete";
    });
  }

  /* ---------- global tooltip ---------- */
  function placeTip(e) {
    var x = e.clientX + 16, y = e.clientY + 16, w = tip.offsetWidth, hh = tip.offsetHeight;
    if (x + w > innerWidth - 8) x = e.clientX - w - 12;
    if (y + hh > innerHeight - 8) y = e.clientY - hh - 12;
    tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px";
  }
  document.addEventListener("mousemove", function (e) {
    var el = e.target.closest ? e.target.closest("[data-tip]") : null;
    if (!el) { tip.classList.remove("on"); return; }
    var txt = el.getAttribute("data-tip"), html = "<b>" + esc(txt) + "</b>";
    var fg = el.closest("figure");
    if (fg) { var cap = $("figcaption", fg); if (cap) html += "<i>" + esc(cap.textContent) + "</i>"; }
    if (el.dataset.sub) html += "<i>" + esc(el.dataset.sub) + "</i>";
    tip.innerHTML = html; tip.classList.add("on"); placeTip(e);
  });
  document.addEventListener("mouseleave", function () { tip.classList.remove("on"); });

  /* ---------- search ---------- */
  var q = $("#q"), res = $("#results"), sel = -1;
  if (!window.COURSE_INDEX) {
    var courseScript = document.createElement("script");
    courseScript.src = ROOT + "assets/course-index.js";
    courseScript.addEventListener("load", function () {
      if (document.activeElement === q && q.value.trim().length >= 2) doSearch();
    });
    document.head.append(courseScript);
  }
  function highlightMatch(label, query) {
    var at = label.toLowerCase().indexOf(query);
    if (at < 0) return esc(label);
    return esc(label.slice(0, at)) + "<mark>" + esc(label.slice(at, at + query.length)) + "</mark>" + esc(label.slice(at + query.length));
  }
  function setSearchOpen(open) {
    res.classList.toggle("on", open);
    q.setAttribute("aria-expanded", String(open));
  }
  function doSearch() {
    var query = q.value.trim().toLowerCase();
    sel = -1;
    if (query.length < 2) {
      setSearchOpen(false);
      return;
    }
    var terms = query.split(/\s+/);
    function matches(label) {
      var text = label.toLowerCase();
      return terms.every(function (word) { return text.includes(word); });
    }
    function resultLink(href, title, description) {
      return '<a href="' + ROOT + esc(href) + '"><b>' + highlightMatch(title, query) + '</b><small>' + esc(description) + '</small>' + icon("arrow") + "</a>";
    }
    function group(label, entries) {
      return entries.length ? '<section class="result-group" aria-label="' + label + '"><h2>' + label + '</h2>' + entries.join("") + '</section>' : "";
    }
    var roadmaps = T.filter(function (t) { return matches(t.title + " " + t.tag); }).slice(0, 4).map(function (t) {
      return resultLink(t.key + ".html", t.title, t.tag);
    });
    var lessons = (window.COURSE_INDEX || []).filter(function (lesson) { return matches(lesson[1]); }).slice(0, 5).map(function (lesson) {
      return resultLink(lesson[0], lesson[1], lesson[2]);
    });
    var topics = M.idx.filter(function (entry) { return matches(entry[2]); }).slice(0, 8).map(function (entry) {
      var t = T[entry[0]];
      return resultLink(t.area + "/learn/" + t.slug + "/" + entry[1] + ".html", entry[2], t.title + " · " + entry[4]);
    });
    res.innerHTML = group("Roadmaps", roadmaps) + group("Course lessons", lessons) + group("Checklist topics", topics) ||
      '<div class="none" role="status">No matching roadmaps or lessons.</div>';
    setSearchOpen(true);
  }
  q.addEventListener("input", doSearch);
  q.addEventListener("focus", doSearch);
  q.addEventListener("keydown", function (event) {
    var links = res.classList.contains("on") ? $$("a", res) : [];
    if (links.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      sel = sel < 0 ? (event.key === "ArrowDown" ? 0 : links.length - 1) :
        (sel + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
      links.forEach(function (link, i) { link.classList.toggle("sel", i === sel); });
      links[sel].scrollIntoView({ block: "nearest" });
    }
    if (event.key === "Enter" && links.length) {
      event.preventDefault();
      links[sel < 0 ? 0 : sel].click();
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setSearchOpen(false);
      q.blur();
    }
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest(".search")) setSearchOpen(false);
  });
  $(".search").addEventListener("focusout", function (event) {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false);
  });
  document.addEventListener("keydown", function (event) {
    var target = event.target;
    if (event.key === "/" && !event.altKey && !event.ctrlKey && !event.metaKey &&
      !/INPUT|TEXTAREA|SELECT/.test(target.tagName) && !target.isContentEditable) {
      event.preventDefault();
      q.focus();
      q.select();
    }
    if (event.key === "Escape") clearHighlights();
  });

  /* ---------- step-through diagrams ---------- */
  function initDiagrams() {
    $$("figure.fg").forEach(function (fig) {
      var svg = $("svg.dg", fig); if (!svg) return;
      var units = $$(".u", svg), max = +svg.dataset.steps || units.length, cur = 0, timer = null;
      var stat = $(".dstat", fig), base = stat.textContent, bPlay = $('[data-a="play"]', fig);
      function paint(k) {
        cur = k; svg.classList.add("stepping");
        units.forEach(function (u) { var s = +u.dataset.s; u.classList.toggle("on", s <= k); u.classList.toggle("cur", s === k); });
        stat.textContent = "Step " + k + " of " + max;
      }
      function stop() { if (timer) { clearInterval(timer); timer = null; } bPlay.innerHTML = "&#9654; Play"; bPlay.classList.remove("on"); }
      function reset() { stop(); cur = 0; svg.classList.remove("stepping"); units.forEach(function (u) { u.classList.remove("on", "cur"); }); stat.textContent = base; }
      bPlay.onclick = function () {
        if (timer) { stop(); return; }
        if (cur >= max || cur === 0) paint(1);
        bPlay.innerHTML = "&#10074;&#10074; Pause"; bPlay.classList.add("on");
        timer = setInterval(function () { if (cur < max) paint(cur + 1); else stop(); }, 1200);
      };
      $('[data-a="step"]', fig).onclick = function () { stop(); if (cur >= max) reset(); else paint(cur + 1); };
      $('[data-a="reset"]', fig).onclick = reset;
      units.forEach(function (u) {
        u.addEventListener("click", function (e) {
          e.stopPropagation();
          if (e.shiftKey) { stop(); paint(+u.dataset.s); return; }
          var lab = $("text", u); if (lab) highlightTerm(lab.textContent);
        });
      });
    });
  }

  /* ---------- click a box: highlight the term across the page ---------- */
  function clearHighlights() {
    $$("mark.hl").forEach(function (m) { var p = m.parentNode; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); });
    $$(".dg .u.hit").forEach(function (u) { u.classList.remove("hit"); });
  }
  function highlightTerm(raw) {
    clearHighlights();
    var phrase = raw.split(":")[0].replace(/\(.*?\)/g, "").replace(/[^\w\s\-\/\.]/g, " ").trim().split(/\s+/).slice(0, 3).join(" ");
    if (phrase.length < 3) return;
    var re = new RegExp("(" + phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), count = 0;
    $$(".defn, .plain, .pit, figcaption, .why").forEach(function (box) {
      var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = w.nextNode())) nodes.push(n);
      nodes.forEach(function (tn) {
        re.lastIndex = 0;
        if (!re.test(tn.nodeValue)) return;
        re.lastIndex = 0;
        var span = document.createElement("span");
        span.innerHTML = esc(tn.nodeValue).replace(re, function (m) { count++; return '<mark class="hl">' + m + "</mark>"; });
        tn.parentNode.replaceChild(span, tn);
      });
    });
    $$(".dg .u").forEach(function (u) { var t = $("text", u); if (t && t.textContent.toLowerCase().indexOf(phrase.toLowerCase()) === 0) u.classList.add("hit"); });
    toast(count ? '"' + phrase + '": ' + count + " mention" + (count > 1 ? "s" : "") + " highlighted (Esc to clear)" : '"' + phrase + '" is not mentioned in the text');
  }

  /* ---------- page layouts ---------- */
  function setupDashboard() {
    var hero = $(".hero", dashboard);
    $("h1", hero).innerHTML = "Principal Architect <em>Roadmaps</em>";
    var originalProgress = $(".dash .card", dashboard);
    var progress = document.createElement("section");
    progress.className = "hero-progress";
    progress.setAttribute("aria-label", "Overall learning progress");
    progress.innerHTML = '<div class="hero-progress-top"><span>Study progress</span><a href="#progress" aria-label="View progress charts">' + icon("arrow") + '</a></div>';
    progress.append(originalProgress);
    var legend = document.createElement("div");
    legend.id = "track-progress-legend";
    $("#d-ring", originalProgress).after(legend);
    hero.append(progress);
    var intro = $("p", hero);
    intro.textContent = "A study path through frontend, backend, and cloud architecture, with lessons you can work through at your own pace.";
    var primary = $(".gbtn", hero);
    primary.classList.add("primary-action");
    primary.innerHTML = icon("book") + '<span>Browse courses</span>' + icon("arrow");
    var mapLink = document.createElement("a");
    mapLink.className = "gbtn alt";
    mapLink.href = "#skill-map";
    mapLink.innerHTML = icon("map") + '<span>View skill map</span>';
    primary.after(mapLink);

    var tracks = document.createElement("section");
    tracks.className = "dashboard-tracks";
    tracks.id = "tracks";
    var descriptions = {
      frontend: "Web foundations, design systems and application performance.",
      backend: "APIs, data, distributed systems and software architecture.",
      cloud: "Infrastructure, delivery, reliability and cloud architecture."
    };
    tracks.innerHTML = '<div class="section-head"><h2>Learning tracks</h2><a href="#roadmap-library">All roadmaps ' + icon("arrow") + '</a></div>' +
      '<div class="track-grid">' + M.areas.map(function (area) {
        return '<a class="track-card track-' + area.id + '" href="' + ROOT + area.id + '/index.html"><span class="track-icon">' + icon(area.id) + '</span>' +
          '<span class="track-arrow">' + icon("arrow") + '</span><h3>' + area.name + '</h3><p>' + descriptions[area.id] + '</p>' +
          '<footer><span>' + area.topics.length + ' roadmaps</span><span data-track-progress="' + area.id + '"></span></footer></a>';
      }).join("") + '</div>';
    hero.after(tracks);

    var mapHeading = $("#skillmap").previousElementSibling.previousElementSibling;
    mapHeading.id = "skill-map";
    $("#skillmap").setAttribute("role", "region");
    $("#skillmap").setAttribute("aria-labelledby", "skill-map");
    $("#skillmap").tabIndex = 0;
    var progressHeading = $("#radar").closest(".two").previousElementSibling;
    progressHeading.id = "progress";
    var heatCard = $("#heat").closest(".card");
    var heatDetails = document.createElement("details");
    heatDetails.className = "heat-details";
    heatDetails.innerHTML = '<summary>Completion heatmap ' + icon("down") + '</summary>';
    heatCard.before(heatDetails);
    $("h3", heatCard).remove();
    heatDetails.append(heatCard);

    var firstArea = $(".areahead", dashboard);
    var library = document.createElement("section");
    library.id = "roadmap-library";
    library.className = "dashboard-library";
    library.innerHTML = '<div class="section-head"><h2>Roadmap library</h2></div>';
    firstArea.before(library);
    $$(".areahead", dashboard).forEach(function (header) {
      var cards = header.nextElementSibling;
      var list = document.createElement("details");
      var name = $("h2", header).textContent;
      var area = M.areas.find(function (entry) { return entry.name === name; });
      list.className = "library-group";
      list.innerHTML = '<summary class="track-' + area.id + '">' + icon(area.id) + '<strong>' + esc(name) + '</strong><span>' +
        area.topics.length + ' roadmaps</span>' + icon("down") + '</summary>';
      header.remove();
      list.append(cards);
      library.append(list);
    });
  }

  function setupCatalog() {
    var catalog = $(".course");
    if (!catalog) return;
    var groups = $$(".course-catalog", catalog);
    if (!groups.length) return;
    catalog.classList.add("course-library");
    var title = $("h1", catalog);
    title.textContent = "Course library";
    var header = document.createElement("section");
    header.className = "course-library-hero";
    catalog.prepend(header);
    header.append(title, $(".course-intro", catalog));
    var sections = document.createElement("nav");
    sections.className = "catalog-nav";
    sections.setAttribute("aria-label", "Course areas");
    header.after(sections);
    groups.forEach(function (list, index) {
      var area = M.areas[index];
      var heading = list.previousElementSibling;
      heading.id = "courses-" + area.id;
      var jump = document.createElement("a");
      jump.className = "track-" + area.id;
      jump.href = "#" + heading.id;
      jump.innerHTML = icon(area.id) + '<span>' + area.name + '</span>';
      sections.append(jump);
      list.classList.add("track-" + area.id);
      $$("li", list).forEach(function (item, i) {
        var topic = area.topics[i];
        var link = $("a", item);
        link.innerHTML = "<strong>" + esc(topic.title) + "</strong>" + icon("arrow") + '<span>' + esc(topic.tag) + '</span>';
      });
    });
  }

  function setupTrackDirectory() {
    const wrap = $("main > .wide");
    const cards = $(".cards", wrap);
    const header = $(".hero", wrap);
    if (!header || !cards) return;
    wrap.classList.add("track-path");
    $(".areahead", wrap)?.remove();
    const topics = activeArea.topics.slice().sort((a, b) =>
      (M.map.stage[a.slug] || 1) - (M.map.stage[b.slug] || 1));
    const count = topics.reduce((sum, topic) => sum + topic.total, 0);
    const completed = topics.reduce((sum, topic) => sum + done(topic), 0);
    let recent;
    try { recent = JSON.parse(get("rm3:last") || "null")?.key; } catch (error) { /* Ignore an old invalid value. */ }
    const resume = topics.find(topic => topic.key === recent && done(topic) < topic.total);
    const first = resume || topics.find(topic => done(topic) < topic.total);
    const options = M.areas.map(area => '<a href="' + ROOT + area.id + '/index.html" style="--track:' + area.color + '"' +
      (area === activeArea ? ' aria-current="page"' : "") + '>' + icon(area.id) + '<span>' + area.name + '</span></a>');
    $(".crumb", wrap)?.remove();
    header.className = "path-cover";
    header.innerHTML = '<nav class="track-switch" aria-label="Learning tracks">' + options.join("") + '</nav>' +
      '<div class="path-cover-grid"><div><h1>' + activeArea.name + ' learning path</h1>' +
      '<p>' + esc(({
        frontend: "Start with the web platform, then progress through application development and frontend architecture.",
        backend: "Build programming foundations, apply them in services, and work up to distributed system design.",
        cloud: "Start with infrastructure and deployment, then work through operations and cloud architecture."
      })[activeArea.id]) + '</p></div><aside><strong>' + pct(completed, count) + '%</strong><span>' +
      completed + ' of ' + count + ' items complete</span><div class="bar" aria-hidden="true"><i style="width:' +
      pct(completed, count) + '%"></i></div>' +
      (first ? '<a href="' + ROOT + first.key + '.html">' + (resume || completed ? 'Continue path' : 'Start this path') +
        ' ' + icon("arrow") + '</a>' : '') + '</aside></div>';
    const path = document.createElement("section");
    path.className = "path-lanes";
    path.setAttribute("aria-label", activeArea.name + " study stages");
    const stages = [
      ["Foundations", 1, 3],
      ["Build and deliver", 4, 7],
      ["Design and operate", 8, Infinity]
    ];
    stages.forEach(([title, min, max], index) => {
      const group = topics.filter(topic => {
        const step = M.map.stage[topic.slug] || 1;
        return step >= min && step <= max;
      });
      if (!group.length) return;
      const lane = document.createElement("section");
      lane.className = "path-lane";
      lane.innerHTML = '<header><span class="path-stage">' + (index + 1) + '</span><h2>' + title +
        '</h2><span class="path-stage-count">' + group.length + (group.length === 1 ? ' roadmap' : ' roadmaps') + '</span></header><ol>' +
        group.map(topic => {
          const complete = done(topic);
          return '<li><a class="path-node" href="' + ROOT + topic.key + '.html"><strong>' + esc(topic.title) +
            '</strong>' + icon("arrow") + '<span>' + esc(topic.weeks) + '</span>' +
            '<small>' + complete + ' / ' + topic.total + '</small><div class="bar" aria-hidden="true"><i style="width:' +
            pct(complete, topic.total) + '%"></i></div></a></li>';
        }).join("") + '</ol>';
      path.append(lane);
    });
    cards.before(path);
    cards.hidden = true;
  }

  function makeStudyWorkspace(phases) {
    const wrap = $("main > .wrap");
    const toolbar = $(".tb", wrap);
    const intro = $(".hero", wrap);
    const oldWhy = $(".why", wrap);
    wrap.classList.add("focus-roadmap");
    if (oldWhy) {
      const note = document.createElement("details");
      note.className = "study-overview";
      note.innerHTML = '<summary>Why this roadmap matters</summary>';
      $("strong", oldWhy)?.remove();
      oldWhy.before(note);
      note.append(oldWhy);
    }
    const heroLinks = $$(".gbtn", intro);
    heroLinks.forEach(link => link.classList.add("alt"));
    const jump = document.createElement("a");
    jump.className = "gbtn jump-to-study";
    jump.href = "#study-workspace";
    jump.innerHTML = "Study roadmap " + icon("down");
    if (heroLinks.length) heroLinks[0].before(jump);
    const levelNames = $$(".tab", toolbar).slice(0, phases.length).map(link => link.firstChild.textContent.trim());
    const levels = phases.map((phase, level) => $$(".grp", phase).map(group => {
      const section = { name: $("h4", group).firstChild.textContent.trim(), level, lessons: [] };
      section.lessons = $$("li", group).map(row => ({
        id: row.id, section, name: $("label > span", row)?.textContent.trim(),
        input: $("input", row), href: $("a.lk", row)?.getAttribute("href")
      })).filter(lesson => lesson.input && lesson.name);
      return section;
    }).filter(section => section.lessons.length));
    const lessons = levels.flatMap(level => level.flatMap(section => section.lessons));
    const storageKey = "rm4:lesson:" + CUR;
    const stored = get(storageKey);
    const progress = st(currentTopic);
    const defaultItem = lessons.find(item => !progress[item.id.slice(1)]) || lessons[0];
    let current = lessons.find(item => item.id === stored) || defaultItem;

    const studio = document.createElement("section");
    studio.className = "study-studio";
    studio.id = "study-workspace";
    studio.setAttribute("aria-label", "Roadmap study workspace");
    studio.innerHTML = '<aside class="chapter-index"><label for="study-level">Study level</label><select id="study-level">' +
      levelNames.map((name, index) => '<option value="' + index + '">' + esc(name) + '</option>').join("") +
      '</select><h2>Chapters</h2><nav class="chapter-links" aria-label="Chapters in this level"></nav>' +
      '<button type="button" class="text-action" id="study-reset">Reset roadmap progress</button></aside>' +
      '<div class="lesson-desk"><div class="desk-top"><div class="chapter-label"></div><button type="button" class="workspace-filter lesson-finder-open">' +
      icon("search") + ' Find a lesson</button></div><div class="lesson-spine" role="group" aria-label="Lessons in this chapter"></div>' +
      '<article class="lesson-focus"><p class="lesson-position"></p><h2 tabindex="-1"></h2><div class="lesson-focus-actions"><a class="gbtn lesson-start">Study lesson ' +
      icon("arrow") + '</a><button type="button" class="gbtn alt focus-check"></button></div></article>' +
      '<div class="study-pagination"><button type="button" class="focus-prev">← Previous lesson</button><button type="button" class="focus-next">Next lesson →</button></div></div>';
    const resourceLinks = $$(".tab", toolbar).slice(phases.length).map(link =>
      '<a href="' + link.hash + '">' + esc(link.textContent) + '</a>');
    const resources = document.createElement("nav");
    resources.className = "study-resources desk-resources";
    resources.setAttribute("aria-label", "Roadmap resources");
    resources.innerHTML = resourceLinks.join("");
    toolbar.before(studio, resources);
    toolbar.hidden = true;
    phases.forEach(phase => { phase.hidden = true; });

    const picker = document.createElement("dialog");
    picker.className = "lesson-finder";
    picker.setAttribute("aria-labelledby", "finder-title");
    picker.innerHTML = '<header><h2 id="finder-title">Find a lesson in this roadmap</h2><button type="button" class="ibtn" aria-label="Close lesson finder">' +
      icon("close") + '</button></header><label class="workspace-filter">' + icon("search") +
      '<input type="search" aria-label="Filter roadmap lessons" placeholder="Search lessons or chapters"></label><div class="finder-results"></div>';
    document.body.append(picker);

    const levelSelect = $("#study-level", studio);
    const chooser = $(".lesson-finder-open", studio);
    const finderQuery = $("input", picker);
    const finderResults = $(".finder-results", picker);
    const focus = $(".lesson-focus", studio);
    const title = $("h2", focus);
    const start = $(".lesson-start", focus);
    const check = $(".focus-check", focus);
    const previous = $(".focus-prev", studio);
    const next = $(".focus-next", studio);

    function select(lesson, { remember = true, focusTitle = false } = {}) {
      if (!lesson) return;
      current = lesson;
      if (remember) {
        set(storageKey, lesson.id);
        history.replaceState(null, "", "#" + lesson.id);
      }
      render();
      if (focusTitle) title.focus({ preventScroll: true });
    }
    function render() {
      if (!current) return;
      const chapter = current.section;
      const index = lessons.indexOf(current);
      const chapterIndex = chapter.lessons.indexOf(current);
      levelSelect.value = chapter.level;
      const chapters = $(".chapter-links", studio);
      chapters.replaceChildren();
      for (const section of levels[chapter.level]) {
        const button = document.createElement("button");
        button.type = "button";
        if (section === chapter) button.setAttribute("aria-current", "location");
        const completed = section.lessons.filter(item => item.input.checked).length;
        button.innerHTML = '<strong>' + esc(section.name) + '</strong><span>' + completed + ' / ' + section.lessons.length + '</span>';
        button.onclick = () => select(section.lessons.find(item => !item.input.checked) || section.lessons[0], { focusTitle: true });
        chapters.append(button);
      }
      $(".chapter-label", studio).textContent = chapter.name;
      const spine = $(".lesson-spine", studio);
      spine.replaceChildren();
      chapter.lessons.forEach((lesson, at) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = at + 1;
        button.title = lesson.name;
        button.setAttribute("aria-label", "Lesson " + (at + 1) + " — " + lesson.name + (lesson.input.checked ? " (complete)" : ""));
        if (lesson === current) button.setAttribute("aria-current", "step");
        button.classList.toggle("is-complete", lesson.input.checked);
        button.onclick = () => select(lesson, { focusTitle: true });
        spine.append(button);
      });
      $(".lesson-position", focus).textContent = "Lesson " + (chapterIndex + 1) + " of " + chapter.lessons.length + " in chapter";
      title.textContent = current.name;
      start.hidden = !current.href;
      if (current.href) start.setAttribute("href", current.href);
      check.setAttribute("aria-pressed", String(current.input.checked));
      check.innerHTML = icon("check") + (current.input.checked ? "Completed" : "Mark complete");
      previous.disabled = index <= 0;
      next.disabled = index >= lessons.length - 1;
    }
    function fromHash() {
      const hash = location.hash.slice(1);
      const lesson = lessons.find(item => item.id === hash);
      const level = phases.findIndex(phase => phase.id === hash);
      if (lesson) select(lesson, { remember: false });
      else if (level >= 0) select(levels[level][0]?.lessons[0], { remember: false });
    }
    function listMatches() {
      const query = finderQuery.value.toLowerCase().trim();
      const matching = lessons.filter(lesson =>
        (lesson.name + " " + lesson.section.name + " " + levelNames[lesson.section.level]).toLowerCase().includes(query));
      finderResults.replaceChildren();
      matching.forEach(lesson => {
        const button = document.createElement("button");
        button.type = "button";
        button.innerHTML = '<strong>' + esc(lesson.name) + '</strong><span>' + esc(lesson.section.name) + '</span>';
        button.onclick = () => {
          picker.close("select");
          select(lesson, { focusTitle: true });
        };
        finderResults.append(button);
      });
      if (!matching.length) finderResults.textContent = "No matching lessons.";
    }

    levelSelect.onchange = () => {
      const chapters = levels[Number(levelSelect.value)];
      const lesson = chapters.flatMap(chapter => chapter.lessons).find(item => !item.input.checked) || chapters[0]?.lessons[0];
      select(lesson, { focusTitle: true });
    };
    previous.onclick = () => select(lessons[lessons.indexOf(current) - 1], { focusTitle: true });
    next.onclick = () => select(lessons[lessons.indexOf(current) + 1], { focusTitle: true });
    check.onclick = () => current.input.click();
    chooser.onclick = () => {
      picker.returnValue = "";
      finderQuery.value = "";
      listMatches();
      picker.showModal();
      finderQuery.focus();
    };
    $("header button", picker).onclick = () => picker.close();
    picker.addEventListener("close", () => {
      if (picker.returnValue !== "select") chooser.focus();
    });
    picker.addEventListener("click", event => {
      if (event.target === picker) picker.close();
    });
    finderQuery.oninput = listMatches;
    window.addEventListener("hashchange", fromHash);
    fromHash();
    return render;
  }

  function setupLessonNavigation() {
    if (!currentTopic || !B.dataset.item) return;
    const row = IDX[T.indexOf(currentTopic)] || [];
    const index = row.findIndex(item => String(item[1]) === B.dataset.item);
    if (index < 0) return;
    const here = row[index];
    const nav = document.createElement("nav");
    nav.className = "lesson-route";
    nav.setAttribute("aria-label", "Lesson sequence");
    nav.innerHTML = '<a href="' + ROOT + CUR + '.html#i' + here[1] + '">← Study workspace</a><span>' +
      (index + 1) + ' / ' + row.length + ' · ' + esc(here[3]) + '</span>' +
      (row[index - 1] ? '<a href="' + row[index - 1][1] + '.html">← Previous lesson</a>' : "") +
      (row[index + 1] ? '<a href="' + row[index + 1][1] + '.html">Next lesson ' + icon("arrow") + '</a>' : "");
    $(".hero", main).before(nav);
  }

  function setupReader() {
    var wrap = $("main > .wrap");
    if (!wrap || !currentTopic || roadmapPage) return;
    var entries = [], start;
    if (isCourse) {
      start = $("#reading-path");
      if (start) {
        entries = [["reading-path", "Foundations to principal"], ["chapters", "Applied chapters"], ["mastery", "Mastery project"]];
        var resources = $$(".course > h2").find(function (h) { return h.textContent === "Further reading"; });
        if (resources) {
          resources.id = "further-reading";
          entries.push([resources.id, resources.textContent]);
        }
      } else {
        start = $(".course-model");
        entries = $$(".course-model, .course > section, .course > h2", wrap).map(function (section, index) {
          var label = $("figcaption, h2", section) || section;
          section.id = "lesson-section-" + (index + 1);
          return [section.id, label.textContent.trim()];
        });
      }
    } else {
      start = $(".tb", wrap);
      entries = $$(".tb .tab", wrap).map(function (tab) {
        return [tab.hash.slice(1), tab.firstChild.textContent.trim().replace(/^\d+\.\s+/, "")];
      });
    }
    if (!start || !entries.length) return;
    wrap.classList.add("reader-layout");
    var intro = document.createElement("div");
    intro.className = "reader-intro";
    while (wrap.firstChild !== start) intro.append(wrap.firstChild);
    var rail = document.createElement("details");
    rail.className = "reader-outline";
    rail.innerHTML = '<summary>On this page ' + icon("down") + '</summary><nav aria-label="On this page">' +
      entries.map(function (entry) { return '<a href="#' + esc(entry[0]) + '">' + esc(entry[1]) + '</a>'; }).join("") + "</nav>";
    var article = document.createElement("div");
    article.className = "reader-body";
    article.append.apply(article, Array.from(wrap.childNodes));
    wrap.append(intro, rail, article);
    var wideReader = matchMedia("(min-width: 1150px)");
    function syncOutline() { rail.open = wideReader.matches; }
    wideReader.addEventListener("change", syncOutline);
    syncOutline();
    rail.addEventListener("click", function (event) {
      var link = event.target.closest("nav a");
      if (!link) return;
      var target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      if (target.tagName === "DETAILS") target.open = true;
      if (!wideReader.matches) rail.open = false;
    });
    var outlineLinks = $$("nav a", rail);
    var targets = outlineLinks.map(function (link) { return document.getElementById(link.hash.slice(1)); });
    function markSection() {
      var current = -1;
      targets.forEach(function (section, index) {
        if (section && section.getBoundingClientRect().top < 190) current = index;
      });
      outlineLinks.forEach(function (link, index) {
        if (index === current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    var scheduled = false;
    window.addEventListener("scroll", function () {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(function () {
        markSection();
        scheduled = false;
      });
    }, { passive: true });
    markSection();
  }

  var roadmapPage = currentTopic && !isCourse && !B.dataset.guide && !B.dataset.item;

  if (dashboard) setupDashboard();
  if (activeArea && !currentTopic && !isCourse) setupTrackDirectory();
  if (isCourse) setupCatalog();
  setupLessonNavigation();
  setupReader();

  /* ---------- dashboard ---------- */
  function completionByTrack() {
    return M.areas.map(function (area) {
      var completed = 0, total = 0;
      area.topics.forEach(function (t) { completed += done(t); total += t.total; });
      return { name: area.name, color: area.color, value: pct(completed, total) };
    });
  }
  function renderTrackProgress(overall) {
    var tracks = completionByTrack();
    var chart = tracks.map(function (track, i) {
      var radius = 61 - i * 13;
      return '<g style="--track:' + track.color + '"><circle class="overview-track" r="' + radius +
        '"/><circle class="overview-value" r="' + radius + '" pathLength="100" stroke-dasharray="' + track.value + ' 100"/></g>';
    }).join("");
    $("#d-ring").innerHTML = '<svg viewBox="0 0 144 144" width="144" height="144" aria-hidden="true"><g transform="translate(72 72)">' +
      chart + '</g></svg><div class="c"><b>' + overall + '%</b><span>overall</span></div>';
    $("#track-progress-legend").innerHTML = tracks.map(function (track) {
      return '<div style="--track:' + track.color + '"><i aria-hidden="true"></i><span>' + track.name + '</span><strong>' + track.value + '%</strong></div>';
    }).join("");
  }

  function renderSkillMap() {
    var el = $("#skillmap"); if (!el) return;
    var lanes = { frontend: 105, backend: 305, cloud: 525 }, X0 = 120, DX = 84, R = 24, H = 680, Wd = X0 + 12 * DX + 40;
    var slots = {}, pos = {};
    T.forEach(function (t) { var s = M.map.stage[t.slug] || 1, k = t.area + ":" + s; (slots[k] = slots[k] || []).push(t); });
    Object.keys(slots).forEach(function (k) {
      var l = slots[k], area = k.split(":")[0], s = +k.split(":")[1];
      l.forEach(function (t, i) { pos[t.slug] = { x: X0 + (s - 1) * DX, y: lanes[area] + (i - (l.length - 1) / 2) * 92 }; });
    });
    var svg = '<svg viewBox="0 0 ' + Wd + " " + H + '" role="group" aria-label="Skill map of all roadmaps">';
    M.areas.forEach(function (a) {
      svg += '<rect x="4" rx="13" y="' + (lanes[a.id] - 80) + '" width="' + (Wd - 8) + '" height="' + (a.id === 'frontend' ? 165 : 205) + '" style="fill:' + a.color + ';opacity:.09"/><text class="sm-lane" x="18" y="' + (lanes[a.id] - 58) + '" style="fill:' + a.color + '">' + a.name.toUpperCase() + "</text>";
    });
    for (var s = 1; s <= 12; s++) svg += '<text class="sm-axis" x="' + (X0 + (s - 1) * DX) + '" y="' + (H - 12) + '">STAGE ' + s + "</text>";
    M.map.edges.forEach(function (e) {
      var a = pos[e[0]], b = pos[e[1]]; if (!a || !b) return;
      var x1 = a.x + R, x2 = b.x - R;
      if (b.x <= a.x) { x1 = a.x; x2 = b.x; }
      svg += '<path class="sm-edge" data-a="' + e[0] + '" data-b="' + e[1] + '" d="M' + x1 + " " + a.y + " C" + (x1 + 38) + " " + a.y + " " + (x2 - 38) + " " + b.y + " " + x2 + " " + b.y + '"/>';
    });
    T.forEach(function (t) {
      var p = pos[t.slug], d = done(t), pc = pct(d, t.total), c = 2 * Math.PI * 31, name = short(t.title);
      var words = name.split(" "), l1 = words[0], l2 = "";
      words.slice(1).forEach(function (w) { if (!l2 && (l1 + " " + w).length <= 14) l1 += " " + w; else l2 += (l2 ? " " : "") + w; });
      if (l2.length > 15) l2 = l2.slice(0, 14) + "\u2026";
      svg += '<a class="sm-node" href="' + ROOT + t.key + '.html" tabindex="0" aria-label="' + esc(t.title + ", " + pc + "% complete") + '" style="--c:' + t.color + '" data-slug="' + t.slug + '" data-tip="' + esc(t.title) + '" data-sub="' + pc + "% complete (" + d + "/" + t.total + ' items). Click to open." transform="translate(' + p.x + " " + p.y + ')">' +
        '<circle class="tr" r="31"/><circle class="arc" r="31" transform="rotate(-90)" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - pc / 100)) + '"/>' +
        '<circle class="bg" r="' + R + '"/><text class="pc" y="4">' + pc + "%</text>" +
        '<text y="48">' + esc(l1) + '</text><text y="60">' + esc(l2) + "</text></a>";
    });
    el.innerHTML = svg + "</svg>";
    $$(".sm-node", el).forEach(function (g) {
      var slug = g.dataset.slug;
      function showEdges(active) {
        $$(".sm-edge", el).forEach(function (edge) {
          edge.classList.toggle("hl", active && (edge.dataset.a === slug || edge.dataset.b === slug));
        });
      }
      g.addEventListener("mouseenter", function () { showEdges(true); });
      g.addEventListener("mouseleave", function () { showEdges(false); });
      g.addEventListener("focus", function () { showEdges(true); });
      g.addEventListener("blur", function () { showEdges(false); });
    });
  }
  function renderRadar() {
    var el = $("#radar"); if (!el) return;
    var P = M.map.pillars, n = P.length, cx = 260, cy = 235, Rr = 150;
    var vals = P.map(function (p) { var d = 0, t = 0; p.slugs.forEach(function (s) { var tp2 = bySlug(s); if (tp2) { d += done(tp2); t += tp2.total; } }); return pct(d, t); });
    function pt(i, f) { var a = -Math.PI / 2 + 2 * Math.PI * i / n; return [cx + Rr * f * Math.cos(a), cy + Rr * f * Math.sin(a)]; }
    var svg = '<svg viewBox="0 0 520 470" role="img" aria-label="Skill radar">' +
      '<defs><linearGradient id="radar-tint"><stop stop-color="var(--violet)" stop-opacity=".38"/><stop offset="1" stop-color="var(--rose)" stop-opacity=".34"/></linearGradient></defs>';
    [0.25, 0.5, 0.75, 1].forEach(function (f) { svg += '<polygon class="rd-ring" points="' + P.map(function (_, i) { return pt(i, f).join(","); }).join(" ") + '"/>'; });
    P.forEach(function (p, i) {
      var e = pt(i, 1), l = pt(i, 1.2), anc = l[0] < cx - 8 ? "end" : l[0] > cx + 8 ? "start" : "middle";
      svg += '<line class="rd-axis" x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] +
        '"/><text class="rd-lab" text-anchor="' + anc + '" x="' + l[0] + '" y="' + (l[1] + 4) + '">' + esc(p.name) +
        '<tspan class="rd-val" x="' + l[0] + '" dy="14">' + vals[i] + '%</tspan></text>';
    });
    svg += '<polygon class="rd-poly" style="fill:url(#radar-tint)" points="' + vals.map(function (v, i) { return pt(i, v / 100).join(","); }).join(" ") + '"/>';
    vals.forEach(function (v, i) {
      if (!v) return;
      var point = pt(i, v / 100);
      svg += '<circle class="rd-dot" cx="' + point[0] + '" cy="' + point[1] + '" r="5" data-tip="' + esc(P[i].name) + ": " + v + '%"/>';
    });
    el.innerHTML = svg + "</svg>";
  }
  function renderBars() {
    var el = $("#areabars"); if (!el) return;
    el.innerHTML = M.areas.map(function (a) {
      var d = 0, t = 0, tp3 = 0, td = 0; a.topics.forEach(function (x) { var k = byKey(a.id + "/" + x.slug); d += done(k); t += k.total; if (done(k) === k.total && k.total) td++; tp3++; });
      return '<div class="row"><div><span style="color:' + a.color + '">&#9670; ' + a.name.toUpperCase() + "</span><span>" + d + " / " + t + " items &middot; " + td + " / " + tp3 + ' roadmaps</span></div><div class="bar"><i style="width:' + pct(d, t) + "%;background:" + a.color + '"></i></div></div>';
    }).join("") + nextUp();
  }
  function nextUp() {
    var l = T.filter(function (t) { return done(t) < t.total; }).sort(function (a, b) { return (M.map.stage[a.slug] || 0) - (M.map.stage[b.slug] || 0); }).slice(0, 4);
    if (!l.length) return "";
    return '<h3 style="margin:22px 0 8px;font-size:.85rem;letter-spacing:.1em;text-transform:uppercase;color:var(--acc)">Next up (by learning stage)</h3>' + l.map(function (t) {
      return '<a class="lk" style="display:block;margin:6px 0;padding:6px 10px;white-space:normal" href="' + ROOT + t.key + '.html">STAGE ' + (M.map.stage[t.slug] || "?") + " &middot; " + esc(short(t.title)) + " &rarr;</a>";
    }).join("");
  }
  function renderHeat() {
    var el = $("#heat"); if (!el) return;
    var out = "";
    T.forEach(function (t, ti) {
      var s = st(t), cells = (IDX[ti] || []).map(function (e) {
        var isDone = !!s[e[1]];
        return '<a class="' + (isDone ? "d" : "") + '" href="' + ROOT + t.area + "/learn/" + t.slug + "/" + e[1] + '.html" data-tip="' + esc(e[2]) + '" data-sub="' + (isDone ? "Done" : "Not done yet") + " | " + esc(e[3]) + '"></a>';
      }).join("");
      out += '<div class="hrow" style="--c:' + t.color + '"><div class="hl">' + esc(short(t.title)) + '</div><div class="hc">' + cells + "</div></div>";
    });
    el.innerHTML = out;
  }
  if (dashboard) {
    var tt = totals(), p0 = pct(tt[0], tt[1]);
    var fin = T.filter(function (t) { return t.total && done(t) === t.total; }).length, started = T.filter(function (t) { return done(t) > 0; }).length;
    renderTrackProgress(p0);
    $("#d-stat").innerHTML = "<div><b>" + tt[0] + " <small>/ " + tt[1] + "</small></b><span>Items completed</span></div><div><b>" + started + " <small>/ " + T.length + "</small></b><span>Roadmaps started</span></div><div><b>" + fin + " <small>/ " + T.length + "</small></b><span>Roadmaps finished</span></div>";
    var last = null; try { last = JSON.parse(get("rm3:last") || "null"); } catch (e) { /* ignore */ }
    var lt = last && byKey(last.key);
    $("#d-cont").innerHTML = lt ? "<small>Continue where you left off</small><b style='font-size:1.1rem'>" + esc(lt.title) + "</b><div class='bar'><i style='width:" + pct(done(lt), lt.total) + "%'></i></div><span style='color:var(--mut);font-size:12.5px'>" + done(lt) + " / " + lt.total + " done</span><a class='btn' href='" + lt.key + ".html'>Resume &rarr;</a>" : "<small>Start here</small><b style='font-size:1.1rem'>" + esc(T[0].title) + "</b><a class='btn' href='" + T[0].key + ".html'>Begin &rarr;</a>";
    renderSkillMap(); renderRadar(); renderBars(); renderHeat();
  }
  $$("[data-prog]").forEach(function (el) {
    var t = byKey(el.dataset.prog); if (!t) return;
    var tile = el.closest("a.tc");
    if (tile) tile.style.setProperty("--c", t.color);
    var d = done(t); $("i", el).style.width = pct(d, t.total) + "%"; var s = $(".pg", el); if (s) s.textContent = d + " / " + t.total + " (" + pct(d, t.total) + "%)";
  });
  $$("[data-aprog]").forEach(function (el) {
    var a = M.areas.filter(function (x) { return x.id === el.dataset.aprog; })[0], d = 0, t = 0;
    a.topics.forEach(function (x) { var k = byKey(a.id + "/" + x.slug); d += done(k); t += k.total; });
    $("i", el).style.width = pct(d, t) + "%";
  });

  /* ---------- concept guide checkboxes ---------- */
  if (CUR && B.dataset.guide) {
    var gk = "rm3g:" + CUR, gs = {}; try { gs = JSON.parse(get(gk) || "{}"); } catch (e) { /* ignore */ }
    var gb = $$("input.und");
    var gp = function () { var d = gb.filter(function (b) { return b.checked; }).length; $("#g-ring").innerHTML = ring(pct(d, gb.length), 118, 10) + '<div class="c"><b>' + pct(d, gb.length) + "%</b><span>" + d + "/" + gb.length + "</span></div>"; };
    gb.forEach(function (b) { b.checked = !!gs[b.dataset.i]; b.addEventListener("change", function () { gs[b.dataset.i] = b.checked; set(gk, JSON.stringify(gs)); gp(); }); });
    gp();
  }

  /* ---------- item detail page ---------- */
  if (CUR && B.dataset.item) {
    var ik = byKey(CUR), is = st(ik), ix = B.dataset.item, mk = $("#mark");
    var mp = function () { mk.textContent = is[ix] ? "✓ Understood (click to undo)" : "Mark as understood"; mk.classList.toggle("done", !!is[ix]); };
    mk.onclick = function () { is[ix] = !is[ix]; set("rm3:" + ik.key, JSON.stringify(is)); mp(); refreshChrome(); if (is[ix]) toast("Marked as understood. Checklist updated."); };
    mp();
  }

  /* ---------- roadmap (topic) page ---------- */
  var tp = CUR && !B.dataset.guide && !B.dataset.item && !isCourse && byKey(CUR);
  if (tp) {
    set("rm3:last", JSON.stringify({ key: CUR }));
    var boxes = $$("input[type=checkbox]"), s2 = st(tp), phases = $$("details.ph");
    var refreshStudy = makeStudyWorkspace(phases);
    var paint = function () {
      var d = 0;
      boxes.forEach(function (b) { if (b.checked) d++; b.closest("li").classList.toggle("done", b.checked); });
      var p = pct(d, boxes.length);
      $("#t-ring").innerHTML = ring(p, 118, 10) + '<div class="c"><b>' + p + "%</b><span>" + d + "/" + boxes.length + "</span></div>";
      phases.forEach(function (ph) {
        var bs = $$("input", ph), c = bs.filter(function (b) { return b.checked; }).length;
        $(".pc i", ph).style.width = pct(c, bs.length) + "%"; $(".pc small", ph).textContent = c + " / " + bs.length;
        $$(".grp", ph).forEach(function (g) { var gb2 = $$("input", g); $("h4 em", g).textContent = gb2.filter(function (b) { return b.checked; }).length + "/" + gb2.length; });
      });
      refreshStudy();
    };
    boxes.forEach(function (b, i) {
      b.checked = !!s2[i];
      b.addEventListener("change", function () {
        s2[i] = b.checked; set("rm3:" + tp.key, JSON.stringify(s2)); paint(); refreshChrome();
        if (b.checked && boxes.every(function (x) { return x.checked; })) toast("Roadmap complete. Excellent work.");
      });
    });
    paint();
    $("#study-reset").onclick = function () {
      if (!confirm("Reset all progress for this roadmap?")) return;
      boxes.forEach(function (box) { box.checked = false; });
      s2 = {};
      set("rm3:" + tp.key, "{}");
      paint();
      refreshChrome();
    };

  }

  if ($("figure.fg")) {
    var conceptStyles = document.createElement("link");
    conceptStyles.rel = "stylesheet";
    conceptStyles.href = ROOT + "assets/concepts.css";
    document.head.append(conceptStyles);
    var concepts = document.createElement("script");
    concepts.src = ROOT + "assets/concepts.js";
    concepts.onload = function () { window.initConceptExplorers(highlightTerm); };
    concepts.onerror = initDiagrams;
    document.head.append(concepts);
  }
  refreshChrome();
})();
