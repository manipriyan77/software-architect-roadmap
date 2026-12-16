(function () {
  "use strict";

  function create(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function visualType(svg, units) {
    const first = units[0]?.dataset.tip || "";
    if (svg.querySelector(".dg-life")) return "sequence";
    if (first.startsWith("Root - ")) return "tree";
    if (first.includes("(repeats)")) return "cycle";
    if (/^Layer \d/.test(first)) {
      const rectangles = units.map(unit => unit.querySelector("rect")?.getAttribute("width"));
      return new Set(rectangles).size > 1 ? "nest" : "layers";
    }
    if (!/^Step \d/.test(first)) return "compare";
    return "flow";
  }

  const modelLabels = {
    sequence: ["Interaction trace", "Read each row as a message or a local action. Order is top to bottom."],
    compare: ["Side-by-side comparison", "Select an option to read its properties while keeping the alternatives visible."],
    tree: ["Hierarchy", "The root gives the shared context. Select a branch to inspect what belongs under it."],
    cycle: ["Feedback loop", "Follow one turn through the loop, then inspect where the next iteration begins."],
    nest: ["Nested boundaries", "Start outside and work inward. Each inner layer sits within the one before it."],
    layers: ["Layer model", "Read down the stack. The rows describe separate responsibilities."],
    flow: ["Process trace", "Walk through the stages and inspect what each stage has to produce for the next."]
  };

  const tones = ["violet", "teal", "amber", "rose", "sky"];

  function eventStyle(state, kind, index) {
    if (kind !== "sequence") {
      return { tone: tones[index % tones.length], label: "" };
    }
    if (state.note) return { tone: "amber", label: "Note" };
    if (state.reply) return { tone: "teal", label: "Response" };
    if (state.actor && !state.actor.includes(" to ")) return { tone: "violet", label: "Local action" };
    return { tone: "sky", label: "Message" };
  }

  function parts(unit, kind) {
    const text = unit.dataset.tip || "";
    const segments = text.split(" - ");
    if (kind === "sequence") {
      if (unit.querySelector(".dg-note")) return { title: segments.slice(1).join(" - ") || text, note: true };
      const action = segments.length > 2 ? segments.slice(2).join(" - ") : segments[1];
      return {
        title: action || text,
        actor: segments.length > 2 ? segments[1] : "",
        reply: Boolean(unit.querySelector(".dg-flow[stroke-dasharray]"))
      };
    }
    if (kind === "compare") {
      const heading = Array.from(unit.querySelectorAll(".dg-th"), node => node.textContent).join(" ");
      const items = [];
      for (const node of unit.children) {
        if (node.classList.contains("dg-dot")) items.push("");
        if (node.classList.contains("dg-t") && items.length) {
          const last = items.length - 1;
          items[last] += (items[last] ? " " : "") + node.textContent;
        }
      }
      return { title: heading || segments[0], items: items.filter(Boolean) };
    }
    if (kind === "tree") {
      const label = Array.from(unit.querySelectorAll(".dg-t, .dg-th"), node => node.textContent).join(" ");
      return { title: label || segments[1] || text, detail: segments.slice(2).join(" · ") };
    }
    if (kind === "cycle" && text.startsWith("The loop repeats")) return { title: "Start the next iteration", detail: text };
    return { title: segments[1] || text, detail: segments.slice(2).join(" · ") };
  }

  function relations(kind, states, index) {
    const before = states[index - 1]?.title;
    const after = states[index + 1]?.title;
    if (kind === "compare") {
      const alternatives = states.filter((_, at) => at !== index).map(state => state.title);
      return alternatives.length ? [["Compare with", alternatives.join(" · ")]] : [];
    }
    if (kind === "tree") {
      return index === 0
        ? [["Branches", states.slice(1).map(state => state.title).join(" · ")]]
        : [["Parent", states[0].title]];
    }
    if (kind === "nest" || kind === "layers") {
      return [[kind === "nest" ? "Outer boundary" : "Layer above", before],
        [kind === "nest" ? "Inner boundary" : "Layer below", after]];
    }
    if (kind === "cycle") return [["Previous stage", before], ["Next stage", after || states[0].title]];
    if (kind === "sequence") return [["Previous message", before], ["Next message", after]];
    return [["Previous stage", before], ["Next stage", after]];
  }

  function addTranscript(section, kind, states) {
    const explanation = section?.querySelector(".concept-explanation");
    if (!explanation || explanation.querySelector(".concept-transcript")) return;
    const transcript = create("details", "concept-transcript");
    const rows = create(kind === "compare" || kind === "tree" ? "ul" : "ol");
    states.forEach((state, index) => {
      const row = create("li");
      const heading = state.actor ? state.actor + " — " + state.title : state.title;
      row.append(create("strong", "", heading));
      if (state.detail) row.append(create("span", "", " · " + state.detail));
      if (state.items?.length) {
        const properties = create("ul");
        state.items.forEach(item => properties.append(create("li", "", item)));
        row.append(properties);
      }
      if (kind === "tree" && index > 0) row.append(create("span", "", " · Branch of " + states[0].title));
      rows.append(row);
    });
    transcript.append(create("summary", "", "Read the model in words"), create("p", "", modelLabels[kind][1]), rows);
    explanation.append(transcript);
  }

  function explorer(figure, index, highlightTerm) {
    const svg = figure.querySelector(".dg");
    const controls = figure.querySelector(".dctl");
    const caption = figure.querySelector("figcaption");
    if (!svg || !controls || !caption) return;
    const units = Array.from(svg.querySelectorAll(".u"));
    if (!units.length) return;
    const section = figure.closest(".concept");
    const name = section?.querySelector("h2")?.textContent || "Concept overview";
    // Archive the original figure as a static view if its source includes operational attack examples.
    const securityContext = /security|xss|injection|attack|exploit|ssrf|csrf/i.test(document.body.dataset.slug + " " + name);
    const attackExample = /<script[^>]*>[^<]+|onerror\s*=|curl\s+.*\b169\.254|sqlmap|reverse shell|metasploit|exploit command|bypass payload/i;
    if (securityContext && units.some(unit => attackExample.test(unit.dataset.tip || ""))) {
      controls.classList.add("static-diagram-controls");
      return;
    }
    const kind = visualType(svg, units);
    const states = units.map((unit, index) => {
      const state = parts(unit, kind);
      if (kind === "sequence" || kind === "flow") {
        const position = new RegExp("^" + (index + 1) + "[.)]\\s+");
        state.title = state.title.replace(position, "");
      }
      return state;
    });
    addTranscript(section, kind, states);
    const [model, guidance] = modelLabels[kind];
    const title = create("h3", "explorer-title", model);
    const hint = create("p", "explorer-hint", guidance);
    const description = create("div", "explorer-description");
    description.append(title, hint);

    const views = create("div", "explorer-views");
    views.setAttribute("role", "group");
    views.setAttribute("aria-label", "Diagram view");
    const diagramView = create("button", "explorer-view", "Interactive");
    const schematicView = create("button", "explorer-view", "Schematic");
    diagramView.type = schematicView.type = "button";
    diagramView.setAttribute("aria-label", "Show interactive model");
    schematicView.setAttribute("aria-label", "Show schematic");
    views.append(diagramView, schematicView);
    description.append(views);
    figure.prepend(description);
    figure.classList.add("concept-explorer");

    const structure = create("ol", "explorer-model model-" + kind);
    const nodes = states.map((state, at) => {
      const row = create("li");
      const style = eventStyle(state, kind, at);
      row.dataset.tone = style.tone;
      units[at].dataset.tone = style.tone;
      const button = create("button", "explorer-node");
      button.type = "button";
      const text = create("span", "node-reading");
      if (state.actor) {
        const path = create("span", "node-path");
        const actors = state.actor.split(" to ");
        if (actors.length === 2) {
          path.append(create("span", "actor", actors[0]), create("span", "node-arrow", state.reply ? "⤏" : "→"), create("span", "actor", actors[1]));
        } else path.append(create("span", "", state.actor));
        text.append(path);
      }
      text.append(create("strong", "", state.title));
      if (state.detail) text.append(create("span", "node-detail", state.detail));
      button.append(create("span", "node-index", String(at + 1).padStart(2, "0")), text);
      if (style.label) button.append(create("span", "node-role", style.label));
      row.append(button);
      if (state.items?.length) {
        const list = create("ul", "node-properties");
        state.items.forEach(item => list.append(create("li", "", item)));
        row.append(list);
      }
      structure.append(row);
      return button;
    });
    svg.before(structure);
    svg.classList.add("explorer-schematic");
    svg.setAttribute("aria-label", name + " schematic");
    svg.querySelectorAll("[id]").forEach(marker => {
      const old = marker.id;
      marker.id = "explorer-" + index + "-" + old;
      svg.querySelectorAll("[marker-start], [marker-end], [marker-mid]").forEach(path => {
        for (const attribute of ["marker-start", "marker-end", "marker-mid"]) {
          if (path.getAttribute(attribute) === "url(#" + old + ")") path.setAttribute(attribute, "url(#" + marker.id + ")");
        }
      });
    });

    const back = create("button", "", "← Previous");
    back.type = "button";
    const play = controls.querySelector('[data-a="play"]');
    const next = controls.querySelector('[data-a="step"]');
    const reset = controls.querySelector('[data-a="reset"]');
    const status = controls.querySelector(".dstat");
    play.type = next.type = reset.type = "button";
    function playLabel(label, glyph) {
      const symbol = create("span", "play-symbol", glyph);
      symbol.setAttribute("aria-hidden", "true");
      play.replaceChildren(symbol, create("span", "", label));
    }
    playLabel("Play", "▶");
    next.textContent = "Next →";
    reset.textContent = "Reset";
    controls.insertBefore(back, next);
    const range = create("input", "explorer-scrubber");
    Object.assign(range, { type: "range", min: 0, max: states.length, step: 1, value: 0 });
    range.setAttribute("aria-label", name + " diagram position");
    controls.append(range);
    const readout = create("div", "explorer-readout");
    readout.setAttribute("aria-live", "polite");
    svg.after(readout);

    let position = 0;
    let timer;
    function update(at) {
      position = at;
      range.value = at;
      range.style.setProperty("--position", at / states.length * 100 + "%");
      range.setAttribute("aria-valuetext", at ? states[at - 1].title : "Overview");
      status.textContent = at ? "Step " + at + " of " + states.length : "Overview · " + states.length + " parts";
      back.disabled = at === 0;
      next.disabled = at === states.length;
      nodes.forEach((button, i) => {
        button.setAttribute("aria-pressed", String(at === i + 1));
        button.parentElement.classList.toggle("node-visited", at > i);
      });
      svg.classList.toggle("stepping", at > 0);
      units.forEach((unit, i) => {
        unit.classList.toggle("on", i < at);
        unit.classList.toggle("cur", i === at - 1);
      });
      const state = states[at - 1];
      readout.replaceChildren();
      if (state) {
          readout.dataset.tone = eventStyle(state, kind, at - 1).tone;
        readout.append(create("strong", "", state.title));
        if (state.actor) readout.append(create("span", "", state.actor + (state.reply ? " · response" : "")));
        if (state.detail) readout.append(create("span", "", state.detail));
        if (state.items?.length) {
          const list = create("ul");
          state.items.forEach(item => list.append(create("li", "", item)));
          readout.append(list);
        }
        const context = create("dl", "explorer-context");
        for (const [label, value] of relations(kind, states, at - 1)) {
          if (!value) continue;
          const row = create("div");
          row.append(create("dt", "", label), create("dd", "", value));
          context.append(row);
        }
        if (context.childElementCount) readout.append(context);
      }
      readout.hidden = !state;
    }
    function stop() {
      clearInterval(timer);
      timer = undefined;
      playLabel("Play", "▶");
      play.setAttribute("aria-pressed", "false");
    }
    function move(at) {
      stop();
      update(at);
    }
    back.onclick = () => move(Math.max(0, position - 1));
    next.onclick = () => move(Math.min(states.length, position + 1));
    reset.onclick = () => move(0);
    range.oninput = () => move(Number(range.value));
    play.onclick = () => {
      if (timer) {
        stop();
        return;
      }
      if (position === 0 || position === states.length) update(1);
      if (position === states.length) return;
      playLabel("Pause", "Ⅱ");
      play.setAttribute("aria-pressed", "true");
      timer = setInterval(() => {
        update(position + 1);
        if (position === states.length) stop();
      }, 1800);
    };
    function showView(schematic) {
      figure.classList.toggle("show-schematic", schematic);
      diagramView.setAttribute("aria-pressed", String(!schematic));
      schematicView.setAttribute("aria-pressed", String(schematic));
    }
    diagramView.onclick = () => showView(false);
    schematicView.onclick = () => showView(true);
    showView(false);
    nodes.forEach((button, at) => { button.onclick = () => move(at + 1); });
    units.forEach((unit, at) => {
      unit.addEventListener("click", event => {
        move(at + 1);
        if (event.shiftKey) {
          const label = unit.querySelector("text");
          if (label) highlightTerm(label.textContent);
        }
      });
    });
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) stop();
      });
      observer.observe(figure);
    }
    update(0);
  }

  function formatExplanation(section) {
    const definition = section.querySelector(".defn");
    const intuition = section.querySelector(".plain");
    const cap = section.querySelector("figcaption");
    const heading = definition?.querySelector("b");
    if (!heading || !intuition || !cap) return;
    heading.textContent = "What it means";
    const box = create("div", "concept-explanation");
    definition.before(box);
    box.append(definition, intuition);
    const tip = create("div", "concept-evidence");
    tip.append(create("strong", "", "Key behavior"), create("p", "", cap.textContent));
    box.append(tip);
    cap.classList.add("explorer-source-caption");
  }

  function relatedMechanism(section, reading, expanded) {
    const box = section.querySelector(".concept-explanation");
    if (!box) return;
    const note = create("div", "definition-depth related-mechanism");
    if (!expanded) {
      note.append(create("h3", "", reading.title));
      for (const paragraph of reading.explanation) note.append(create("p", "", paragraph));
    }
    const link = create("a", "model-reference", "Read course lesson: " + reading.title);
    link.href = document.body.dataset.root + reading.href;
    note.append(link);
    box.append(note);
  }

  function measurementChart(spec) {
    const chart = create("div", "model-measurement");
    const largest = Math.max(...spec.rows.map(([, pieces]) => pieces.reduce((sum, [, value]) => sum + value, 0)));
    chart.append(create("p", "measurement-axis", "Common scale · " + spec.unit));
    const rows = spec.rows.map(([name, pieces]) => {
      const row = create("div", "measurement-row");
      const bar = create("div", "measurement-bar");
      bar.setAttribute("aria-hidden", "true");
      pieces.forEach(([label, value], i) => {
        const part = create("span", "measure-segment measure-segment-" + i);
        part.style.width = (value / largest * 100) + "%";
        bar.append(part);
      });
      const summary = pieces.length > 1
        ? pieces.map(([label, value]) => label + " " + value).join(" · ")
        : pieces[0][1] + " " + spec.unit;
      row.append(create("strong", "", name), bar, create("span", "measurement-summary", summary));
      chart.append(row);
      return row;
    });
    const labels = spec.rows[0][1];
    if (labels.length > 1) {
      const key = create("ul", "measurement-key");
      labels.forEach(([label], i) => {
        const item = create("li");
        const swatch = create("i", "measure-segment-" + i);
        swatch.setAttribute("aria-hidden", "true");
        item.append(swatch, create("span", "", label));
        key.append(item);
      });
      chart.append(key);
    }
    return { chart, rows };
  }

  function workedModel(section, spec) {
    const wrapper = create("section", "worked-model");
    wrapper.append(create("h3", "", spec.title));
    const expansion = create("div", "definition-depth");
    expansion.append(create("h3", "", "How it works"));
    for (const paragraph of spec.explanation) expansion.append(create("p", "", paragraph));
    section.querySelector(".concept-explanation")?.append(expansion);
    const controls = create("div", "model-choices");
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Choose an input or condition");
    const graph = create("ol", "model-scenario");
    const result = create("div", "model-result");
    result.setAttribute("aria-live", "polite");
    const measurement = spec.measurement && measurementChart(spec.measurement);
    const buttons = spec.scenarios.map((scenario, index) => {
      const button = create("button");
      button.type = "button";
      button.dataset.tone = index ? "amber" : "violet";
      const spot = create("span", "scenario-letter", String.fromCharCode(65 + index));
      spot.setAttribute("aria-hidden", "true");
      button.append(spot, create("span", "", scenario.name));
      controls.append(button);
      button.onclick = () => show(index);
      return button;
    });
    function show(index) {
      const state = spec.scenarios[index];
      wrapper.dataset.tone = index ? "amber" : "violet";
      buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
      measurement?.rows.forEach((row, i) => row.classList.toggle("is-selected", i === index));
      graph.replaceChildren();
      for (const [at, [label, detail]] of state.stages.entries()) {
        const step = create("li");
        step.dataset.tone = tones[at % tones.length];
        step.append(create("strong", "", label), create("span", "", detail));
        graph.append(step);
      }
      result.replaceChildren(create("strong", "", "Outcome"), create("span", "", state.outcome));
    }
    const practice = create("details", "model-practice");
    practice.append(create("summary", "", spec.question), create("p", "", spec.answer));
    wrapper.append(controls);
    if (measurement) wrapper.append(measurement.chart);
    wrapper.append(graph, result, practice);
    if (spec.url) {
      const link = create("a", "model-reference", spec.reference || "Further reading");
      link.href = spec.url;
      wrapper.append(link);
    }
    show(0);
    const visual = section.querySelector("figure");
    if (visual) visual.after(wrapper);
    else section.append(wrapper);
  }

  window.initConceptExplorers = function (highlightTerm) {
    document.querySelectorAll(".concept").forEach(formatExplanation);
    document.querySelectorAll("figure.fg").forEach((figure, index) => explorer(figure, index, highlightTerm));
    const slug = document.body.dataset.slug;
    if (!slug) return;
    function loadData(file) {
      return new Promise(resolve => {
        const source = document.createElement("script");
        source.src = document.body.dataset.root + "assets/" + file;
        source.onload = source.onerror = resolve;
        document.head.append(source);
      });
    }
    Promise.all([loadData("concept-models.js"), loadData("concept-reading.js")]).then(() => {
      const models = window.CONCEPT_MODELS?.[slug] || [];
      const readings = (window.CONCEPT_READING?.[slug] || []).map(reading => ({
        ...reading, match: new RegExp(reading.pattern, "i")
      }));
      document.querySelectorAll(".concept").forEach(section => {
        const name = section.querySelector("h2")?.textContent.trim();
        if (!name) return;
        const model = models.find(spec => spec.names.some(term => name.toLowerCase() === term.toLowerCase()));
        if (model) workedModel(section, model);
        const reading = readings.find(entry => entry.match.test(name));
        if (reading) relatedMechanism(section, reading, Boolean(model));
      });
    });
  };
})();
