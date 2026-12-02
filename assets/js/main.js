/* =========================================================
   OFF THE MAP — interactions
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const storage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (error) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        /* private mode or storage full — the page still works */
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        /* ignore */
      }
    }
  };

  function arrowTabs(container, selector, select) {
    if (!container) return;
    container.addEventListener("keydown", (event) => {
      const tabs = $$(selector, container);
      const index = tabs.indexOf(document.activeElement);
      if (index < 0) return;
      let next = -1;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next < 0) return;
      event.preventDefault();
      tabs[next].focus();
      select(tabs[next]);
    });
  }

  /* ---------- scroll progress / active nav ---------- */
  const header = $("[data-header]");
  const topProgress = $("[data-top-progress]");
  const railProgress = $("[data-rail-progress]");
  const sections = ["trajectory", "position", "navigation", "trace"].map((id) => document.getElementById(id)).filter(Boolean);

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const percent = height > 0 ? Math.min(100, Math.max(0, (scrollTop / height) * 100)) : 0;
    if (topProgress) topProgress.style.width = percent + "%";
    if (railProgress) railProgress.style.height = percent + "%";
    if (header) header.classList.toggle("is-scrolled", scrollTop > 26);

    let current = "";
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= window.innerHeight * 0.42) current = section.id;
    });

    $$("[data-nav]").forEach((link) => {
      link.classList.toggle("is-active", link.dataset.nav === current);
    });
    $$("[data-rail]").forEach((link) => {
      link.classList.toggle("is-active", link.dataset.rail === current);
    });
  }

  let scrollTick = false;
  window.addEventListener("scroll", () => {
    if (scrollTick) return;
    scrollTick = true;
    window.requestAnimationFrame(() => {
      updateScrollUI();
      scrollTick = false;
    });
  }, { passive: true });
  window.addEventListener("resize", updateScrollUI);
  updateScrollUI();

  /* ---------- reveal on scroll ---------- */
  const revealItems = $$(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-in"));
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -32px 0px" });
    revealItems.forEach((el, index) => {
      el.style.setProperty("--delay", ((index % 4) * 0.06).toFixed(2) + "s");
      revealObserver.observe(el);
    });
  }

  /* ---------- career timeline ---------- */
  const timeline = $("[data-timeline]");
  if (timeline) {
    const stageTabs = $$(".stage-tab", timeline);
    const stagePanels = $$(".stage-panel", timeline);

    function activateStage(name) {
      stageTabs.forEach((tab) => {
        const active = tab.dataset.stage === name;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
      });
      stagePanels.forEach((panel) => {
        const active = panel.dataset.panel === name;
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });
    }

    stageTabs.forEach((tab) => {
      tab.addEventListener("click", () => activateStage(tab.dataset.stage));
    });
    activateStage("academic");
    arrowTabs($(".timeline-tabs", timeline), ".stage-tab", (tab) => activateStage(tab.dataset.stage));

    $$("[data-map-stage]").forEach((button) => {
      button.addEventListener("click", () => {
        activateStage(button.dataset.mapStage);
        const target = timeline;
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      });
    });
  }

  /* ---------- 產官學 questions ---------- */
  const ask = $("[data-ask]");
  if (ask) {
    const askData = {
      academic: {
        label: "那時候，最常被問的是⋯",
        questions: ["資料如何取得？", "數據可信嗎？", "這個現象怎麼解釋？"],
        care: "可重現、可解釋",
        weapon: "觀測、分析、推論",
        note: "先問「為什麼」，再問「怎麼做」。"
      },
      government: {
        label: "案子裡，最常被問的是⋯",
        questions: ["這個案子怎麼交付？", "怎麼驗收？", "符不符合規範？"],
        care: "時程、規範、交付",
        weapon: "系統、文件、協作",
        note: "先問「怎麼交付」，再問「技術多好」。"
      },
      business: {
        label: "會議室裡，最常被問的是⋯",
        questions: ["這件事能不能省成本？", "能不能增加營收？", "明天就能用嗎？"],
        care: "成本、營收、速度",
        weapon: "落地、迭代、轉化",
        note: "先問「有沒有用」，再問「模型多準」。"
      }
    };
    const askTabs = $$("[data-ask-tab]", ask);
    const askQuestions = $("[data-ask-questions]", ask);
    const askLabel = $("[data-ask-label]", ask);
    const askCare = $("[data-ask-care]", ask);
    const askWeapon = $("[data-ask-weapon]", ask);
    const askNote = $("[data-ask-note]", ask);
    let askTimer = 0;

    function renderAsk(key) {
      const data = askData[key];
      if (!data) return;
      askTabs.forEach((tab) => {
        const active = tab.dataset.askTab === key;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      askLabel.textContent = data.label;
      askQuestions.innerHTML = "";
      data.questions.forEach((question) => {
        const li = document.createElement("li");
        li.textContent = question;
        askQuestions.appendChild(li);
      });
      askCare.textContent = data.care;
      askWeapon.textContent = data.weapon;
      askNote.textContent = data.note;
    }

    function selectAsk(key) {
      ask.classList.add("is-switching");
      window.clearTimeout(askTimer);
      askTimer = window.setTimeout(() => {
        renderAsk(key);
        ask.classList.remove("is-switching");
      }, 160);
    }

    askTabs.forEach((tab) => {
      tab.addEventListener("click", () => selectAsk(tab.dataset.askTab));
    });
    renderAsk("academic");
    arrowTabs($(".ask-tabs", ask), "[data-ask-tab]", (tab) => selectAsk(tab.dataset.askTab));
  }

  /* ---------- GPS / GIS / RS venn ---------- */
  const venn = $(".venn");
  if (venn) {
    const buttons = $$("[data-venn]", venn.parentElement);
    const notes = $$("[data-venn-note]", venn.parentElement);

    function setVenn(key) {
      buttons.forEach((button) => {
        const active = button.dataset.venn === key;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      notes.forEach((note) => note.classList.toggle("is-active", note.dataset.vennNote === key));
    }

    buttons.forEach((button) => {
      ["mouseenter", "focus", "click"].forEach((eventName) => {
        button.addEventListener(eventName, () => setVenn(button.dataset.venn));
      });
    });
    setVenn("gps");
  }

  /* ---------- pipeline mode ---------- */
  const pipeline = $("[data-pipeline]");
  if (pipeline) {
    const buttons = $$("[data-pipe]", pipeline);
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        pipeline.dataset.mode = button.dataset.pipe;
        buttons.forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
      });
    });
  }

  /* ---------- course chips ---------- */
  const courseBoard = $("[data-course-board]");
  if (courseBoard) {
    const KEY = "offthemap.courses.v1";
    const chips = $$(".chip", courseBoard);
    const countEl = $("[data-course-count]");
    const noteEl = $("[data-course-note]");
    const reset = $("[data-course-reset]");
    let picked = new Set(storage.get(KEY, []));

    function courseNote(count) {
      if (count === 0) return "還沒開始也沒關係，先看看你已經帶走了什麼。";
      if (count <= 5) return "還在探索，很正常。先從有感覺的科目開始。";
      if (count <= 11) return "跨域的輪廓開始出現了。這些科目之間，有沒有一條線？";
      if (count < 19) return "你其實已經有一整個工具箱，接下來是怎麼把它們組起來。";
      return "全部碰過一輪了。接下來，挑一兩個真正想深入的吧。";
    }

    function renderCourses() {
      chips.forEach((chip) => {
        const on = picked.has(chip.dataset.course);
        chip.classList.toggle("is-picked", on);
        chip.setAttribute("aria-pressed", String(on));
      });
      if (countEl) countEl.textContent = String(picked.size);
      if (noteEl) noteEl.textContent = courseNote(picked.size);
      storage.set(KEY, Array.from(picked));
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        if (picked.has(chip.dataset.course)) picked.delete(chip.dataset.course);
        else picked.add(chip.dataset.course);
        renderCourses();
      });
    });
    if (reset) {
      reset.addEventListener("click", () => {
        picked = new Set();
        renderCourses();
      });
    }
    renderCourses();
  }

  /* ---------- flip cards ---------- */
  $$(".flip-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.setAttribute("aria-pressed", String(card.getAttribute("aria-pressed") !== "true"));
    });
  });

  /* ---------- word picks ---------- */
  const wordDisplay = $("[data-word]");
  if (wordDisplay) {
    const picks = $$("[data-word-pick]");
    picks.forEach((button) => {
      button.addEventListener("click", () => {
        picks.forEach((item) => item.classList.toggle("is-active", item === button));
        wordDisplay.style.opacity = "0";
        window.setTimeout(() => {
          wordDisplay.textContent = button.dataset.wordPick;
          wordDisplay.style.opacity = "1";
        }, reducedMotion ? 0 : 140);
      });
    });
  }

  /* ---------- ability note ---------- */
  const abilityInput = $("#abilityInput");
  if (abilityInput) {
    const KEY = "offthemap.ability.v1";
    const savedNote = $("[data-saved-note]");
    const savedText = $("[data-saved-text]");
    const saveButton = $("[data-save-ability]");
    const clearButton = $("[data-clear-ability]");

    const existing = storage.get(KEY, "");
    if (existing) {
      abilityInput.value = existing;
      savedText.textContent = existing;
      savedNote.hidden = false;
    }

    saveButton.addEventListener("click", () => {
      const value = abilityInput.value.trim();
      if (!value) {
        abilityInput.focus();
        return;
      }
      savedText.textContent = value;
      savedNote.hidden = false;
      storage.set(KEY, value);
    });

    clearButton.addEventListener("click", () => {
      storage.remove(KEY);
      abilityInput.value = "";
      savedNote.hidden = true;
      savedText.textContent = "";
      abilityInput.focus();
    });
  }

  /* ---------- opportunity constellation ---------- */
  const oppsRoot = $("[data-opps]");
  if (oppsRoot) {
    const catNames = {
      env: "環境與國土",
      eng: "工程與顧問",
      gov: "政府與國營",
      data: "資料與軟體",
      life: "生活與服務"
    };
    const opps = {
      "測量": { cat: "env", desc: "把地表上的每一個點，變成可以信任的座標。從控制點、地形到工程放樣，是很多建設的第一哩路。" },
      "環境工程": { cat: "env", desc: "用資料與模式處理水、土、空氣的問題，讓環境治理從經驗走向證據。" },
      "顧問": { cat: "eng", desc: "把複雜的環境與工程課題，翻譯成客戶聽得懂、也做得到的方案。" },
      "營建": { cat: "eng", desc: "讓工程在真實的地形、地質與氣候條件下站得住腳，而不只是圖面上的完美。" },
      "航測": { cat: "env", desc: "用無人機與影像快速重建大範圍地表，讓「現在長什麼樣」變成可量測的資料。" },
      "水利": { cat: "eng", desc: "從降雨、河川到淹水，讀懂水的路徑，也讀懂風險會在哪裡發生。" },
      "土木": { cat: "eng", desc: "把地質、地形與結構放在同一張圖上看，讓基礎建設與土地相處得更好。" },
      "水保": { cat: "env", desc: "看見坡地風險，提前把災害擋在外面。很多時候，最好的工程是避免災害發生。" },
      "地震": { cat: "env", desc: "從觀測、監測到防災，學會與不確定性共處，也學會把科學轉成預警。" },
      "農業": { cat: "env", desc: "用遙測與氣象，讓每一塊田都有數據；從產量預測到水資源管理。" },
      "林業": { cat: "env", desc: "從樹冠到碳匯，管理大尺度的自然資源，追蹤森林的變化。" },
      "政府部門": { cat: "gov", desc: "把專業放進公共決策，讓資料與科學真的影響一個城市怎麼運作。" },
      "能源": { cat: "gov", desc: "為風、光、地熱找到最適合的位置，也評估它們對環境的影響。" },
      "國營事業": { cat: "gov", desc: "在大型系統裡，讓資料與現場對得上，讓每一個決策都有依據。" },
      "防災": { cat: "gov", desc: "把預警變成行動，把資料變成安全；災前減災、災中應變、災後復原。" },
      "氣象": { cat: "gov", desc: "看懂大氣的脾氣，也看懂風險的語言；從天氣預報到氣候調適。" },
      "交通": { cat: "gov", desc: "從人流、車流到路網，優化移動的效率，也改善每個人的日常。" },
      "運輸": { cat: "gov", desc: "讓每一趟配送少走一點冤枉路，讓時間與油耗都花得更值得。" },
      "物流": { cat: "data", desc: "用路線優化與需求預測，讓貨物準時到達，也讓倉儲與車隊更有效率。" },
      "資訊": { cat: "data", desc: "把實體世界的資料接進軟體與服務，讓空間資訊成為產品的一部分。" },
      "資料服務": { cat: "data", desc: "從資料清理、治理到 API，讓資料真的能被使用，而不只是被收藏。" },
      "軟體服務": { cat: "data", desc: "把領域知識包裝成可規模化的產品，讓專業變成別人也能用的工具。" },
      "APP": { cat: "data", desc: "讓使用者在手機上，看見身邊的環境、風險與變化。" },
      "GIS": { cat: "data", desc: "把地圖從「看」變成「分析」與「決策」，用圖層說一個空間的故事。" },
      "Web": { cat: "data", desc: "用互動地圖與視覺化，讓複雜的空間資料變得可以被理解。" },
      "旅遊": { cat: "life", desc: "用位置與行為資料，設計更好的旅程，也理解人怎麼移動。" },
      "行銷": { cat: "life", desc: "用空間與行為標籤，找到對的人、對的時機、對的地點。" },
      "永續": { cat: "life", desc: "把環境成本算進商業決策裡，讓成長不以透支環境為代價。" },
      "教育": { cat: "life", desc: "把地科的視野，變成下一代的問題解決力；讓知識走出教室。" }
    };
    const filters = $$("[data-filter]", oppsRoot);
    const tags = $$(".opp-tag", oppsRoot);
    const catEl = $("[data-opp-cat]", oppsRoot);
    const titleEl = $("[data-opp-title]", oppsRoot);
    const descEl = $("[data-opp-desc]", oppsRoot);

    function selectOpp(button) {
      tags.forEach((tag) => tag.classList.toggle("is-active", tag === button));
      const info = opps[button.dataset.key];
      if (!info) return;
      catEl.textContent = catNames[info.cat] || "職涯座標";
      titleEl.textContent = button.dataset.key;
      descEl.textContent = info.desc;
    }

    filters.forEach((filter) => {
      filter.addEventListener("click", () => {
        filters.forEach((item) => {
          const active = item === filter;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        const cat = filter.dataset.filter;
        tags.forEach((tag) => {
          tag.classList.toggle("is-hidden", cat !== "all" && tag.dataset.cat !== cat);
        });
      });
      filter.setAttribute("aria-pressed", String(filter.classList.contains("is-active")));
    });

    tags.forEach((tag) => tag.addEventListener("click", () => selectOpp(tag)));
  }

  /* ---------- AI role blur ---------- */
  const blur = $("[data-blur]");
  if (blur) {
    const buttons = $$("[data-blur-tab]", blur);
    const panels = $$("[data-blur-panel]", blur);
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.blurTab;
        buttons.forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        panels.forEach((panel) => {
          const active = panel.dataset.blurPanel === key;
          panel.classList.toggle("is-active", active);
          panel.hidden = !active;
        });
      });
    });
  }

  /* ---------- AI team cards ---------- */
  $$(".team-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.setAttribute("aria-pressed", String(card.getAttribute("aria-pressed") !== "true"));
    });
  });

  /* ---------- map puzzle case ---------- */
  const caseRoot = $("[data-case]");
  if (caseRoot) {
    const pins = $$(".store-pin", caseRoot);
    const ring = $("[data-dupe-ring]", caseRoot);
    const messageBox = $("[data-map-message]", caseRoot);
    const messageText = messageBox ? $("p", messageBox) : null;
    const statusMark = messageBox ? $(".status-mark", messageBox) : null;
    const reveal = $("[data-case-reveal]", caseRoot);
    const hintButton = $("[data-case-hint]", caseRoot);
    const skipButton = $("[data-case-skip]", caseRoot);
    let solved = false;
    let wrongCount = 0;
    let hintTimer = 0;

    function setCaseMessage(type, text, mark) {
      if (!messageBox || !messageText || !statusMark) return;
      messageBox.classList.remove("is-success", "is-error");
      if (type) messageBox.classList.add("is-" + type);
      messageText.textContent = text;
      statusMark.textContent = mark;
    }

    function solveCase() {
      solved = true;
      pins.forEach((pin) => {
        if (pin.dataset.pin === "3" || pin.dataset.pin === "5") pin.classList.add("is-found");
      });
      if (ring) ring.classList.add("is-visible");
      if (reveal) reveal.hidden = false;
      setCaseMessage("success", "找到了。3 號和 5 號，兩個不同地址，卻落在同一個座標。", "✓");
    }

    pins.forEach((pin) => {
      pin.addEventListener("click", () => {
        if (solved) return;
        if (pin.dataset.pin === "3" || pin.dataset.pin === "5") {
          solveCase();
          return;
        }
        wrongCount += 1;
        pin.classList.add("is-wrong");
        window.setTimeout(() => pin.classList.remove("is-wrong"), 450);
        const text = wrongCount >= 2
          ? "提示：6 筆資料，只有 5 個位置。看看哪兩個編號靠得特別近？"
          : "這家店只出現一次。再找找，哪裡有兩筆資料擠在同一個位置？";
        setCaseMessage("error", text, "!");
      });
    });

    if (hintButton) {
      hintButton.addEventListener("click", () => {
        if (solved) return;
        window.clearTimeout(hintTimer);
        pins.forEach((pin) => {
          if (pin.dataset.pin === "3" || pin.dataset.pin === "5") pin.classList.add("is-hint");
        });
        setCaseMessage("", "提示：3 號和 5 號之間，好像沒什麼距離。", "?");
        hintTimer = window.setTimeout(() => {
          pins.forEach((pin) => pin.classList.remove("is-hint"));
        }, 2400);
      });
    }

    if (skipButton) {
      skipButton.addEventListener("click", () => {
        if (reveal) reveal.hidden = false;
        setCaseMessage("", "沒關係，直接看故事。這是一個關於「驗收」的案例。", "→");
      });
    }

    const resetButton = $("[data-case-reset]", caseRoot);
    if (resetButton) {
      resetButton.addEventListener("click", () => {
        solved = false;
        wrongCount = 0;
        pins.forEach((pin) => pin.classList.remove("is-wrong", "is-found", "is-hint"));
        if (ring) ring.classList.remove("is-visible");
        if (reveal) reveal.hidden = true;
        setCaseMessage("", "先數一數：6 筆資料，地圖上卻只有 5 個位置。哪一個點怪怪的？", "?");
      });
    }
  }

  /* ---------- amplifier slider ---------- */
  const ampRange = $("#ampRange");
  if (ampRange) {
    const ampOut = $("[data-amp-out]");
    const blobs = $$("[data-amp-blob]");
    function renderAmp() {
      const value = Number(ampRange.value);
      if (ampOut) ampOut.textContent = value.toFixed(1) + "×";
      blobs.forEach((blob) => blob.style.setProperty("--scale", String(value)));
    }
    ampRange.addEventListener("input", renderAmp);
    renderAmp();
  }

  /* ---------- infobesity ---------- */
  const info = $("[data-info]");
  if (info) {
    const tabs = $$("[data-info-tab]", info);
    const particlesEl = $("[data-particles]", info);
    const meter = $("[data-info-meter]", info);
    const percentEl = $("[data-info-percent]", info);
    const calmButton = $("[data-info-calm]", info);
    const calmMsg = $("[data-info-calm-msg]", info);
    const config = {
      before: { count: 26, meter: 72, colors: ["#b2573b", "#5b7c8d", "#7e8f6e", "#8f671d"] },
      after: { count: 72, meter: 26, colors: ["#b2573b", "#5b7c8d", "#7e8f6e", "#8f671d", "#7d5a74"] }
    };
    const labels = ["IDEA", "BUILD", "USER"];
    let mode = "before";
    let calmLevel = 0;

    function renderInfo() {
      const cfg = config[mode];
      const count = Math.max(7, Math.round(cfg.count * Math.pow(0.55, calmLevel)));
      const value = Math.min(93, cfg.meter + calmLevel * 9);
      if (particlesEl) {
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < count; i += 1) {
          const particle = document.createElement("span");
          particle.textContent = labels[Math.floor(Math.random() * labels.length)];
          particle.style.setProperty("--x", (Math.random() * 94 + 2).toFixed(1) + "%");
          particle.style.setProperty("--delay", (-Math.random() * 6).toFixed(2) + "s");
          particle.style.setProperty("--dur", (3.4 + Math.random() * 3.8).toFixed(2) + "s");
          particle.style.setProperty("--fs", (7 + Math.random() * 3).toFixed(1) + "px");
          particle.style.setProperty("--rot", (Math.random() * 16 - 8).toFixed(1) + "deg");
          particle.style.setProperty("--c", cfg.colors[i % cfg.colors.length]);
          fragment.appendChild(particle);
        }
        particlesEl.replaceChildren(fragment);
      }
      if (meter) meter.style.width = value + "%";
      if (percentEl) percentEl.textContent = value + "%";
      if (calmMsg) {
        calmMsg.textContent = calmLevel === 0
          ? ""
          : calmLevel === 1
            ? "少看一點，不是少學一點；是留一點空間給自己消化。"
            : calmLevel === 2
              ? "注意力回來一點了。現在，挑一件真正想深入的事。"
              : "清爽多了。資訊不是拿來囤積的，是拿來用的。";
      }
      if (calmButton) {
        calmButton.disabled = calmLevel >= 3;
        calmButton.textContent = calmLevel === 0
          ? "幫我關掉一半的分頁"
          : calmLevel === 1
            ? "再關掉一些"
            : calmLevel === 2
              ? "再關一些"
              : "已經清爽多了";
      }
      tabs.forEach((tab) => {
        const active = tab.dataset.infoTab === mode;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-pressed", String(active));
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        mode = tab.dataset.infoTab;
        calmLevel = 0;
        renderInfo();
      });
    });
    if (calmButton) {
      calmButton.addEventListener("click", () => {
        if (calmLevel >= 3) return;
        calmLevel += 1;
        renderInfo();
      });
    }
    renderInfo();
  }

  /* ---------- trace checklist ---------- */
  const traceRoot = $("[data-trace]");
  if (traceRoot) {
    const KEY = "offthemap.trace.v1";
    const input = $("#traceTopic");
    const saveButton = $("[data-trace-save]", traceRoot);
    const resetButton = $("[data-trace-reset]", traceRoot);
    const stepButtons = $$("[data-trace-step]", traceRoot);
    const bar = $("[data-trace-bar]", traceRoot);
    const status = $("[data-trace-status]", traceRoot);
    const message = $("[data-trace-msg]", traceRoot);
    const stamp = $("[data-trace-stamp]", traceRoot);
    const topicLine = $("[data-trace-topic]", traceRoot);
    let state = storage.get(KEY, { topic: "", steps: [] });
    if (!state || typeof state !== "object") state = { topic: "", steps: [] };
    if (!Array.isArray(state.steps)) state.steps = [];

    function saveTrace() {
      storage.set(KEY, state);
    }

    function traceMessage(count) {
      if (count === 0) return "走得慢沒關係，有留下痕跡就好。";
      if (count === 1) return "開始了。先從一個你真的想知道的問題出發。";
      if (count === 2) return "有在聊、有在問，路的輪廓慢慢清楚。";
      if (count === 3) return "已經走到實作了，記得把卡住的地方也留下來。";
      return "完成了。這些痕跡，會變成你下次出發的養分。";
    }

    function renderTrace() {
      const count = state.steps.length;
      stepButtons.forEach((button) => {
        const on = state.steps.includes(Number(button.dataset.traceStep));
        button.classList.toggle("is-done", on);
        button.setAttribute("aria-pressed", String(on));
      });
      if (bar) bar.style.width = (count / 4) * 100 + "%";
      if (status) status.textContent = count + " / 4";
      if (message) message.textContent = traceMessage(count);
      if (stamp) stamp.classList.toggle("is-visible", count === 4);
      if (topicLine) {
        const strong = $("strong", topicLine);
        topicLine.hidden = !state.topic;
        if (strong && state.topic) strong.textContent = state.topic;
      }
    }

    if (input) input.value = state.topic || "";
    stepButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const step = Number(button.dataset.traceStep);
        if (state.steps.includes(step)) state.steps = state.steps.filter((item) => item !== step);
        else state.steps.push(step);
        state.steps.sort((a, b) => a - b);
        saveTrace();
        renderTrace();
      });
    });
    if (saveButton) {
      saveButton.addEventListener("click", () => {
        const value = input ? input.value.trim() : "";
        if (!value) {
          if (message) message.textContent = "先幫這條路取個名字吧。寫下你想弄清楚的那件事。";
          if (input) input.focus();
          return;
        }
        state.topic = value;
        saveTrace();
        renderTrace();
        if (message) message.textContent = "這條路開始了。接下來，把它走完一次。";
      });
    }
    if (resetButton) {
      resetButton.addEventListener("click", () => {
        state = { topic: "", steps: [] };
        saveTrace();
        if (input) input.value = "";
        renderTrace();
      });
    }
    renderTrace();
  }

  /* ---------- outputs ---------- */
  const outputsRoot = $("[data-outputs]");
  if (outputsRoot) {
    const KEY = "offthemap.outputs.v1";
    const cards = $$("[data-output]", outputsRoot);
    const countEl = $("[data-output-count]");
    let picked = new Set(storage.get(KEY, []));

    function renderOutputs() {
      cards.forEach((card, index) => {
        const on = picked.has(index);
        card.classList.toggle("is-stamped", on);
        card.setAttribute("aria-pressed", String(on));
      });
      if (countEl) {
        const count = picked.size;
        countEl.textContent = count === 5
          ? "五種都試過了。接下來，挑一種真的做做看。"
          : "你已經留下 " + count + " 種痕跡。";
      }
      storage.set(KEY, Array.from(picked));
    }

    cards.forEach((card, index) => {
      card.addEventListener("click", () => {
        if (picked.has(index)) picked.delete(index);
        else picked.add(index);
        renderOutputs();
      });
    });
    renderOutputs();
  }

  /* ---------- reflection highlight ---------- */
  const highlightButton = $("[data-highlight]");
  if (highlightButton) {
    const notebook = $(".notebook");
    highlightButton.addEventListener("click", () => {
      const on = !notebook.classList.contains("is-highlighted");
      notebook.classList.toggle("is-highlighted", on);
      highlightButton.textContent = on ? "收起重點" : "幫我畫重點";
      highlightButton.setAttribute("aria-pressed", String(on));
    });
    highlightButton.setAttribute("aria-pressed", "false");
  }

  window.setTimeout(updateScrollUI, 120);

})();
