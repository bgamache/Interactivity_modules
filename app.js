const modules = [
  {
    id: "counter",
    title: "Counter",
    description: "Simple increment/decrement with optimistic UI updates.",
    mount: (host, log) => {
      const wrapper = document.createElement("div");
      wrapper.className = "controls";

      const value = document.createElement("div");
      value.className = "badge";
      value.textContent = "Value: 0";

      const inc = document.createElement("button");
      inc.textContent = "+1";

      const dec = document.createElement("button");
      dec.textContent = "-1";

      let count = 0;
      const render = () => {
        value.textContent = `Value: ${count}`;
      };

      inc.addEventListener("click", () => {
        count += 1;
        render();
        log(`Counter incremented to ${count}`);
      });

      dec.addEventListener("click", () => {
        count -= 1;
        render();
        log(`Counter decremented to ${count}`);
      });

      wrapper.append(dec, inc, value);
      host.appendChild(wrapper);
      render();

      return () => {
        wrapper.remove();
      };
    },
  },
  {
    id: "color-play",
    title: "Color Playground",
    description: "Hue/saturation/lightness controls with solid or gradient modes.",
    mount: (host, log) => {
      const state = {
        mode: "gradient",
        hue: 210,
        sat: 80,
        light: 55,
      };

      const container = document.createElement("div");
      container.className = "controls";

      const value = document.createElement("div");
      value.className = "badge";
      value.textContent = "Mode: Gradient | H:210 S:80% L:55%";

      const modeField = document.createElement("div");
      modeField.className = "field";
      modeField.innerHTML = `<span class="eyebrow">Mode</span>`;
      const modeSelect = document.createElement("select");
      modeSelect.innerHTML = `<option value="gradient">Gradient</option><option value="solid">Solid</option>`;
      modeSelect.value = state.mode;
      modeSelect.addEventListener("change", () => {
        state.mode = modeSelect.value;
        apply();
        log(`Color mode set to ${state.mode}`);
      });
      modeField.appendChild(modeSelect);

      const sliders = document.createElement("div");
      sliders.style.display = "grid";
      sliders.style.gap = "10px";

      const makeSlider = (label, min, max, initial, onChange) => {
        const wrap = document.createElement("div");
        wrap.className = "field";
        wrap.innerHTML = `<span class="eyebrow">${label}</span>`;
        const input = document.createElement("input");
        input.type = "range";
        input.min = String(min);
        input.max = String(max);
        input.value = String(initial);
        input.addEventListener("input", () => onChange(Number(input.value)));
        wrap.appendChild(input);
        sliders.appendChild(wrap);
        return input;
      };

      const hueSlider = makeSlider("Hue", 0, 360, state.hue, (val) => {
        state.hue = val;
        apply();
        log(`Hue changed to ${val}`);
      });
      const satSlider = makeSlider("Saturation", 0, 100, state.sat, (val) => {
        state.sat = val;
        apply();
        log(`Saturation changed to ${val}%`);
      });
      const lightSlider = makeSlider("Lightness", 0, 100, state.light, (val) => {
        state.light = val;
        apply();
        log(`Lightness changed to ${val}%`);
      });

      const apply = () => {
        const { hue, sat, light, mode } = state;
        if (mode === "gradient") {
          const hue2 = (hue + 40) % 360;
          const sat2 = Math.min(100, sat + 5);
          const light2 = Math.max(0, light - 10);
          host.style.background = `linear-gradient(120deg, hsl(${hue}, ${sat}%, ${light}%), hsl(${hue2}, ${sat2}%, ${light2}%))`;
        } else {
          host.style.background = `hsl(${hue}, ${sat}%, ${light}%)`;
        }
        value.textContent = `Mode: ${mode === "gradient" ? "Gradient" : "Solid"} | H:${hue} S:${sat}% L:${light}%`;
      };

      container.append(modeField, sliders, value);
      host.appendChild(container);
      apply();

      return () => {
        host.style.background = "";
        container.remove();
      };
    },
  },
  {
    id: "MC Question",
    title: "MC Question",
    description: "Configurable prompt with button-style choices and editable options.",
    mount: (host, log) => {
      const state = {
        prompt: "Which pattern feels best for async UI?",
        options: ["Optimistic updates", "Skeleton loading", "Blocking spinner"],
        selected: 0,
      };

      const container = document.createElement("div");
      container.className = "quizlet";

      const config = document.createElement("div");
      config.className = "quizlet__config";

      const play = document.createElement("div");
      play.className = "quizlet__play";

      // Prompt editor
      const promptField = document.createElement("div");
      promptField.className = "field";
      promptField.innerHTML = `<span class="eyebrow">Prompt</span>`;
      const promptInput = document.createElement("input");
      promptInput.type = "text";
      promptInput.value = state.prompt;
      promptInput.addEventListener("input", () => {
        state.prompt = promptInput.value;
        promptDisplay.textContent = state.prompt || "Untitled question";
        log("Prompt updated");
      });
      promptField.appendChild(promptInput);

      // Choice count
      const countField = document.createElement("div");
      countField.className = "field";
      countField.innerHTML = `<span class="eyebrow">Choices</span>`;
      const countInput = document.createElement("input");
      countInput.type = "number";
      countInput.min = "2";
      countInput.max = "8";
      countInput.value = state.options.length;
      countInput.addEventListener("change", () => {
        let next = parseInt(countInput.value, 10);
        if (Number.isNaN(next)) next = state.options.length;
        next = Math.min(Math.max(next, 2), 8);
        countInput.value = String(next);
        resizeOptions(next);
      });
      countField.appendChild(countInput);

      const optionInputs = document.createElement("div");
      optionInputs.className = "quizlet__inputs";

      const promptDisplay = document.createElement("h3");
      promptDisplay.className = "quizlet__prompt";
      promptDisplay.textContent = state.prompt;

      const choices = document.createElement("div");
      choices.className = "quizlet__choices";

      const submit = document.createElement("button");
      submit.textContent = "Submit Answer";
      const status = document.createElement("div");
      status.className = "badge";
      status.textContent = "No selection";

      function resizeOptions(target) {
        const current = state.options.length;
        if (target > current) {
          for (let i = current; i < target; i += 1) {
            state.options.push(`Option ${i + 1}`);
          }
        } else if (target < current) {
          state.options.splice(target);
        }
        if (state.selected >= state.options.length) {
          state.selected = null;
          status.textContent = "No selection";
        }
        renderOptionInputs();
        renderChoices();
        log(`Choices set to ${target}`);
      }

      function renderOptionInputs() {
        optionInputs.innerHTML = "";
        state.options.forEach((label, idx) => {
          const field = document.createElement("div");
          field.className = "field";
          field.innerHTML = `<span class="eyebrow">Button ${idx + 1}</span>`;
          const input = document.createElement("input");
          input.type = "text";
          input.value = label;
          input.placeholder = `Option ${idx + 1}`;
          input.addEventListener("input", () => {
            state.options[idx] = input.value;
            renderChoices();
          });
          field.appendChild(input);
          optionInputs.appendChild(field);
        });
      }

      function renderChoices() {
        choices.innerHTML = "";
        state.options.forEach((label, idx) => {
          const btn = document.createElement("button");
          btn.className = "option-btn";
          if (state.selected === idx) btn.classList.add("is-selected");
          btn.textContent = label || `Option ${idx + 1}`;
          btn.addEventListener("click", () => {
            state.selected = idx;
            renderChoices();
            status.textContent = `Selected: ${btn.textContent}`;
            log(`Choice selected: ${btn.textContent}`);
          });
          choices.appendChild(btn);
        });
        if (state.selected != null && state.selected < state.options.length) {
          const current = state.options[state.selected] || `Option ${state.selected + 1}`;
          status.textContent = `Selected: ${current}`;
        }
      }

      submit.addEventListener("click", () => {
        if (state.selected == null) {
          status.textContent = "No selection";
          log("Submission blocked: no choice selected");
          return;
        }
        const value = state.options[state.selected] || `Option ${state.selected + 1}`;
        status.textContent = `Submitted: ${value}`;
        log(`Poll submitted: ${value}`);
      });

      config.append(promptField, countField, optionInputs);
      play.append(promptDisplay, choices, submit, status);
      container.append(config, play);
      host.appendChild(container);

      renderOptionInputs();
      renderChoices();

      return () => {
        container.remove();
      };
    },
  },
  {
    id: "flip-card",
    title: "Flip Card",
    description: "Front/back card that flips on click; supports text or image per side.",
    mount: (host, log) => {
      const state = {
        front: { mode: "text", value: "Tap to flip me" },
        back: {
          mode: "image",
          value: "https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=800&q=80",
        },
      };

      const container = document.createElement("div");
      container.className = "controls";

      const card = document.createElement("div");
      card.className = "flip-card";

      const inner = document.createElement("div");
      inner.className = "flip-card__inner";

      const frontFace = document.createElement("div");
      frontFace.className = "flip-card__face flip-card__face--front";

      const backFace = document.createElement("div");
      backFace.className = "flip-card__face flip-card__face--back";

      inner.append(frontFace, backFace);
      card.append(inner);

      const controlsWrap = document.createElement("div");
      controlsWrap.className = "flip-controls";

      const createControls = (label, sideKey) => {
        const wrapper = document.createElement("div");
        wrapper.className = "flip-control";

        const title = document.createElement("p");
        title.className = "eyebrow";
        title.textContent = label;

        const mode = document.createElement("select");
        mode.innerHTML = `<option value="text">Text</option><option value="image">Image URL</option>`;
        mode.value = state[sideKey].mode;

        const input = document.createElement("input");
        input.type = "text";
        input.value = state[sideKey].value;
        input.placeholder = state[sideKey].mode === "text" ? "Enter text" : "Enter image URL";

        mode.addEventListener("change", () => {
          state[sideKey].mode = mode.value;
          input.placeholder = mode.value === "text" ? "Enter text" : "Enter image URL";
          log(`${label} mode set to ${mode.value}`);
          render();
        });

        input.addEventListener("input", () => {
          state[sideKey].value = input.value;
          render();
        });

        wrapper.append(title, mode, input);
        return wrapper;
      };

      controlsWrap.append(createControls("Front", "front"), createControls("Back", "back"));

      function renderSide(el, sideState, sideName) {
        el.innerHTML = "";
        el.style.backgroundImage = "";
        el.classList.remove("flip-card__face--image");

        if (sideState.mode === "image" && sideState.value) {
          el.classList.add("flip-card__face--image");
          el.style.backgroundImage = `url("${sideState.value}")`;
          const overlay = document.createElement("div");
          overlay.className = "flip-card__overlay";
          overlay.textContent = `${sideName} image`;
          el.appendChild(overlay);
        } else {
          const text = document.createElement("div");
          text.className = "flip-card__text";
          text.textContent = sideState.value || `${sideName} text`;
          el.appendChild(text);
        }
      }

      function render() {
        renderSide(frontFace, state.front, "Front");
        renderSide(backFace, state.back, "Back");
      }

      card.addEventListener("click", () => {
        inner.classList.toggle("is-flipped");
        const side = inner.classList.contains("is-flipped") ? "Back" : "Front";
        log(`Flip card toggled, showing ${side}`);
      });

      render();
      host.append(card, controlsWrap);

      return () => {
        card.remove();
        controlsWrap.remove();
      };
    },
  },
];

const host = document.getElementById("module-host");
const modulesList = document.getElementById("modules-list");
const eventLog = document.getElementById("event-log");
const mountedStatus = document.getElementById("mounted-status");
const moduleName = document.getElementById("module-name");
const resetLogBtn = document.getElementById("reset-log");
const unmountBtn = document.getElementById("unmount-module");

let activeCleanup = null;
let activeModuleId = null;

function logEvent(message) {
  const entry = document.createElement("li");
  const time = new Date().toLocaleTimeString();
  entry.textContent = `[${time}] ${message}`;
  eventLog.prepend(entry);
  while (eventLog.children.length > 50) {
    eventLog.removeChild(eventLog.lastChild);
  }
}

function clearHost() {
  host.innerHTML = "";
  host.style.background = "";
  if (!host.classList.contains("module-host")) {
    host.className = "module-host";
  }
}

function setMountedLabels(mod) {
  if (mod) {
    mountedStatus.textContent = "Mounted";
    moduleName.textContent = mod.title;
  } else {
    mountedStatus.textContent = "Nothing mounted";
    moduleName.textContent = "None";
  }
}

function unmountActive() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  activeModuleId = null;
  clearHost();
  host.innerHTML = '<p class="empty">Select a module to render it here.</p>';
  setMountedLabels(null);
  logEvent("Module unmounted");
}

function mountModule(mod) {
  unmountActive();
  clearHost();
  activeCleanup = mod.mount(host, logEvent);
  activeModuleId = mod.id;
  setMountedLabels(mod);
  logEvent(`Mounted module: ${mod.title}`);
}

function renderModuleCard(mod) {
  const card = document.createElement("div");
  card.className = "module-card";

  const header = document.createElement("header");
  const title = document.createElement("h3");
  title.textContent = mod.title;

  const badge = document.createElement("div");
  badge.className = "pill";
  badge.textContent = mod.id;

  const desc = document.createElement("p");
  desc.className = "lede";
  desc.textContent = mod.description;

  const action = document.createElement("button");
  action.textContent = "Mount";
  action.addEventListener("click", () => mountModule(mod));

  header.append(title, badge);
  card.append(header, desc, action);
  return card;
}

function renderList() {
  modulesList.innerHTML = "";
  modules.forEach((mod) => {
    modulesList.appendChild(renderModuleCard(mod));
  });
}

resetLogBtn.addEventListener("click", () => {
  eventLog.innerHTML = "";
});

unmountBtn.addEventListener("click", () => {
  unmountActive();
});

renderList();
setMountedLabels(null);
logEvent("Ready for interaction testing");
