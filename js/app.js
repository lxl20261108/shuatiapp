(function () {
  "use strict";

  const SPEED = Array.isArray(window.SPEED_BANK) ? window.SPEED_BANK : [];
  const RECITE = Array.isArray(window.RECITE_BANK) ? window.RECITE_BANK : [];
  const KEYPOINTS = Array.isArray(window.KEYPOINTS_BANK) ? window.KEYPOINTS_BANK : [];
  const TECHNOLOGY = Array.isArray(window.TECH_BANK) ? window.TECH_BANK : [];
  const HIGH_FREQUENCY_SPEED = SPEED.filter((item) => item.source === "338生化高频题背诵版");
  const HIGH_FREQUENCY_RECITE = RECITE.filter((item) => item.source === "338生化高频题背诵版");

  const app = document.getElementById("app");
  const toast = document.getElementById("toast");
  const welcomeLayer = document.getElementById("welcomeLayer");
  const welcomeClose = document.getElementById("welcomeClose");

  const typeLabels = {
    choice: "选择题",
    fill: "填空题",
    judge: "判断题",
  };

  const keypointCategories = [
    {
      value: "名词解释",
      label: "名词解释",
      type: "名词解释",
      bank: "recite",
      mode: "reading",
      icon: "book",
      note: "先看题，再展开答案",
    },
    {
      value: "choice",
      label: "单选题",
      type: "choice",
      bank: "speed",
      mode: "quiz",
      icon: "quiz",
      note: "四选一，提交后判定",
    },
    {
      value: "fill",
      label: "填空题",
      type: "fill",
      bank: "speed",
      mode: "quiz",
      icon: "list",
      note: "填写后查看参考答案",
    },
    {
      value: "judge",
      label: "判断题",
      type: "judge",
      bank: "speed",
      mode: "quiz",
      icon: "check",
      note: "判断正误并核对答案",
    },
    {
      value: "简答",
      label: "简答题",
      type: "简答",
      bank: "recite",
      mode: "reading",
      icon: "layers",
      note: "回忆要点，再展开答案",
    },
    {
      value: "论述",
      label: "论述题",
      type: "论述",
      bank: "recite",
      mode: "reading",
      icon: "book",
      note: "梳理结构，再展开答案",
    },
  ];

  const icons = {
    home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 21v-9h6v9"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.8 2.8 0 0 1 5.4 1c0 2-2.8 2.2-2.8 4"/><path d="M12 18h.01"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    flask: '<path d="M9 3h6"/><path d="M10 3v6l-5.4 9.5A1.8 1.8 0 0 0 6.2 21h11.6a1.8 1.8 0 0 0 1.6-2.5L14 9V3"/><path d="M7.5 15h9"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
  };

  const state = {
    speed: {
      scope: "all",
      type: "all",
      category: "all",
      index: 0,
      selected: null,
      submitted: false,
      response: "",
    },
    recite: {
      query: "",
      currentId: null,
      showAnswer: false,
    },
    technology: {
      query: "",
      currentId: null,
      showAnswer: false,
    },
    keypoints: {
      category: null,
      index: 0,
      selected: null,
      submitted: false,
      response: "",
      showAnswer: false,
    },
  };

  let toastTimer = 0;
  let welcomeTimer = 0;

  function icon(name, className) {
    return `<svg class="${className || "icon"}" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ""}</svg>`;
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return entities[char];
    });
  }

  function unique(values) {
    return [...new Set(values.filter(Boolean))];
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("show");
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function hideWelcome() {
    window.clearTimeout(welcomeTimer);
    if (!welcomeLayer || welcomeLayer.classList.contains("is-hiding")) return;
    welcomeLayer.classList.add("is-hiding");
    window.setTimeout(() => {
      welcomeLayer.hidden = true;
    }, 600);
  }

  welcomeTimer = window.setTimeout(hideWelcome, 10000);
  welcomeClose.addEventListener("click", hideWelcome);

  function navigate(route) {
    const next = `#${route}`;
    if (window.location.hash === next) {
      render();
      return;
    }
    window.location.hash = route;
  }

  function render() {
    const route = (window.location.hash || "#home").slice(1) || "home";
    window.scrollTo({ top: 0, behavior: "auto" });
    if (route === "speed") {
      app.innerHTML = renderSpeed();
    } else if (route === "recite") {
      app.innerHTML = renderBankPage("recite");
    } else if (route === "technology") {
      app.innerHTML = renderBankPage("technology");
    } else if (route === "keypoints") {
      app.innerHTML = renderKeypoints();
    } else {
      app.innerHTML = renderHome();
    }
  }

  function renderHome() {
    return `
      <div class="page">
        <header class="topbar">
          <div class="brand">
            <span class="brand-mark">${icon("book")}</span>
            <div class="brand-copy">
              <strong>考研刷题</strong>
              <span>本地题库 · 双击即用</span>
            </div>
          </div>
        </header>

        <section class="home-intro" aria-labelledby="homeTitle">
          <div>
            <h1 id="homeTitle">把最后一程走稳</h1>
            <p>按题型进入，随时返回首页。</p>
          </div>
          <div class="totals" aria-label="题库总数">
            <span class="total-chip">速刷 ${SPEED.length} 题</span>
            <span class="total-chip">速记 ${RECITE.length} 题</span>
            <span class="total-chip">重点 ${KEYPOINTS.length} 条</span>
            <span class="total-chip">工艺学 ${TECHNOLOGY.length} 条</span>
          </div>
        </section>

        <nav class="module-grid" aria-label="题库入口">
          <button class="module-card" type="button" data-page="speed">
            <span class="module-icon">${icon("quiz")}</span>
            <span class="module-copy">
              <strong>选择填空判断速刷</strong>
              <span>${SPEED.filter((item) => item.type === "choice").length} 选择 · ${SPEED.filter((item) => item.type === "fill").length} 填空 · ${SPEED.filter((item) => item.type === "judge").length} 判断</span>
            </span>
            ${icon("chevronRight")}
          </button>

          <button class="module-card" type="button" data-page="recite">
            <span class="module-icon">${icon("book")}</span>
            <span class="module-copy">
              <strong>名词解释论述速记</strong>
              <span>${RECITE.length} 题 · 目录进入 · 展开答案</span>
            </span>
            ${icon("chevronRight")}
          </button>

          <button class="module-card" type="button" data-page="keypoints">
            <span class="module-icon">${icon("layers")}</span>
            <span class="module-copy">
              <strong>重点</strong>
              <span>${KEYPOINTS.length} 题 · 按 6 类刷题</span>
            </span>
            ${icon("chevronRight")}
          </button>

          <button class="module-card" type="button" data-page="technology">
            <span class="module-icon">${icon("flask")}</span>
            <span class="module-copy">
              <strong>工艺学重点速记</strong>
              <span>${TECHNOLOGY.length} 条 · 按章节自动归类</span>
            </span>
            ${icon("chevronRight")}
          </button>
        </nav>

        <p class="source-note">题库来源：生化习题 1、338 生化高频题背诵版、考研工艺学重点整理与真题分析。原文未附答案的题目会在答案区明确标注。</p>
      </div>
    `;
  }

  function pageHeader(title, subtitle, extraActions) {
    return `
      <header class="page-header">
        <div class="page-title">
          <h1>${escapeHtml(title)}</h1>
          <p>${escapeHtml(subtitle)}</p>
        </div>
        <div class="header-actions">
          ${extraActions || ""}
          <button class="icon-button" type="button" data-action="home" aria-label="返回首页" title="返回首页">${icon("home")}</button>
        </div>
      </header>
    `;
  }

  function getSpeedItems() {
    const sourceMap = {
      all: "",
      exercises: "生化习题 1",
      highfreq: "338生化高频题背诵版",
    };
    const source = sourceMap[state.speed.scope];
    return SPEED.filter((item) => {
      if (source && item.source !== source) return false;
      if (state.speed.type !== "all" && item.type !== state.speed.type) return false;
      if (state.speed.category !== "all" && item.category !== state.speed.category) return false;
      return true;
    });
  }

  function getSpeedCategories() {
    const sourceMap = {
      all: "",
      exercises: "生化习题 1",
      highfreq: "338生化高频题背诵版",
    };
    const source = sourceMap[state.speed.scope];
    return unique(
      SPEED.filter((item) => {
        if (source && item.source !== source) return false;
        if (state.speed.type !== "all" && item.type !== state.speed.type) return false;
        return true;
      }).map((item) => item.category),
    );
  }

  function resetSpeedAnswerState() {
    state.speed.selected = null;
    state.speed.submitted = false;
    state.speed.response = "";
  }

  function renderSpeed() {
    const categories = getSpeedCategories();
    if (state.speed.category !== "all" && !categories.includes(state.speed.category)) {
      state.speed.category = "all";
    }
    const items = getSpeedItems();
    if (state.speed.index >= items.length) state.speed.index = 0;
    const current = items[state.speed.index];
    const currentNo = items.length ? state.speed.index + 1 : 0;

    return `
      <div class="page">
        ${pageHeader("选择填空判断速刷", `${items.length} 道当前题目`, "")}

        <section class="toolbar" aria-label="速刷筛选">
          <div class="toolbar-row">
            <div class="field">
              <label for="speedScope">题库范围</label>
              <select class="select" id="speedScope">
                <option value="all"${state.speed.scope === "all" ? " selected" : ""}>全部题库</option>
                <option value="exercises"${state.speed.scope === "exercises" ? " selected" : ""}>生化习题 1</option>
                <option value="highfreq"${state.speed.scope === "highfreq" ? " selected" : ""}>338 高频题</option>
              </select>
            </div>
            <div class="field">
              <label>题型</label>
              <div class="segment" role="group" aria-label="题型筛选">
                ${[
                  ["all", "全部"],
                  ["choice", "选择"],
                  ["fill", "填空"],
                  ["judge", "判断"],
                ]
                  .map(
                    ([value, label]) =>
                      `<button type="button" data-action="speed-type" data-value="${value}" aria-pressed="${state.speed.type === value}">${label}</button>`,
                  )
                  .join("")}
              </div>
            </div>
          </div>
          <div class="toolbar-row">
            <div class="field">
              <label for="speedCategory">分类</label>
              <select class="select" id="speedCategory">
                <option value="all"${state.speed.category === "all" ? " selected" : ""}>全部分类</option>
                ${categories
                  .map(
                    (category) =>
                      `<option value="${escapeHtml(category)}"${state.speed.category === category ? " selected" : ""}>${escapeHtml(category)}</option>`,
                  )
                  .join("")}
              </select>
            </div>
          </div>
        </section>

        ${
          current
            ? `
              <div class="progress-row">
                <span>${currentNo} / ${items.length}</span>
                <span class="progress-track" aria-hidden="true"><span class="progress-fill" style="width:${(currentNo / items.length) * 100}%"></span></span>
                <span>${typeLabels[current.type] || ""}</span>
              </div>
              ${renderQuestion(current, currentNo, items.length)}
            `
            : renderEmpty("当前筛选没有题目", "换一个题型或分类继续。")
        }
      </div>
    `;
  }

  function renderQuestion(item, currentNo, total, mode) {
    const isKeypoint = mode === "keypoints";
    const practice = isKeypoint ? state.keypoints : state.speed;
    const actionPrefix = isKeypoint ? "kp" : "speed";
    const fillInputId = isKeypoint ? "kpFillInput" : "speedFillInput";
    const isSimpleJudge =
      item.type === "judge" && (item.answer === "A" || item.answer === "B" || item.answer === "√" || item.answer === "×");
    const hasOptions = item.type === "choice" || isSimpleJudge;
    const submitted = practice.submitted;
    const selected = practice.selected;

    return `
      <article class="question-panel" aria-labelledby="questionStem">
        <div class="meta-row">
          <span class="tag type">${typeLabels[item.type] || "题目"}</span>
          <span class="tag source">${escapeHtml(item.source || "题库")}</span>
          ${item.meta ? `<span class="tag">${escapeHtml(item.meta)}</span>` : ""}
        </div>
        <p class="question-category">${escapeHtml(item.category || "")}</p>
        <h2 class="question-stem" id="questionStem">${escapeHtml(item.question)}</h2>

        ${
          hasOptions
            ? `
              <div class="options" role="group" aria-label="选择答案">
                ${item.options
                  .map((option) => {
                    const isCorrect = submitted && option.key === item.answer;
                    const isWrong = submitted && selected === option.key && option.key !== item.answer;
                    const selectedClass = !submitted && selected === option.key ? " selected" : "";
                    return `
                      <button class="option${isCorrect ? " correct" : ""}${isWrong ? " wrong" : ""}${selectedClass}" type="button" data-action="${actionPrefix}-option" data-value="${escapeHtml(option.key)}"${submitted ? " disabled" : ""}>
                        <span class="option-key">${escapeHtml(option.key)}</span>
                        <span class="option-text">${escapeHtml(option.text)}</span>
                      </button>
                    `;
                  })
                  .join("")}
              </div>
            `
            : item.type === "fill"
              ? `
                <label class="field" for="${fillInputId}">
                  <span class="sr-only">填写答案</span>
                  <textarea class="textarea" id="${fillInputId}" placeholder="在这里填写答案"${submitted ? " readonly" : ""}>${escapeHtml(practice.response)}</textarea>
                </label>
              `
              : `
                <div class="feedback">
                  <div class="feedback-title">${icon("list")}本题含多个判断项</div>
                  <p>先书面判断，再提交查看题库完整答案。</p>
                </div>
              `
        }

        <div class="answer-actions">
          ${
            submitted
              ? `<span class="tag">${item.type === "fill" || !hasOptions ? "答案已显示" : selected === item.answer ? "回答正确" : "回答错误"}</span>`
              : `<button class="primary-button" type="button" data-action="${actionPrefix}-submit"${hasOptions && !selected ? " disabled" : ""}>${icon("check")}提交答案</button>`
          }
        </div>

        ${submitted ? renderFeedback(item, selected, hasOptions) : ""}

        <div class="question-nav">
          <button class="ghost-button" type="button" data-action="${actionPrefix}-prev"${currentNo <= 1 ? " disabled" : ""}>${icon("arrowLeft")}上一题</button>
          <button class="secondary-button" type="button" data-action="${actionPrefix}-next"${currentNo >= total ? " disabled" : ""}>下一题${icon("arrowRight")}</button>
        </div>
      </article>
    `;
  }

  function renderFeedback(item, selected, hasOptions) {
    const simpleJudge = item.type === "judge" && (item.answer === "A" || item.answer === "B");
    const isCorrect = hasOptions && selected === item.answer;
    const resultClass = hasOptions ? (isCorrect ? " correct" : " wrong") : "";
    const selectedOption = item.options.find((option) => option.key === selected);
    const correctOption = item.options.find((option) => option.key === item.answer);
    let correctAnswer = item.answerText || item.answer;

    if (item.type === "choice" && correctOption) {
      correctAnswer = `${item.answer}. ${correctOption.text}`;
    } else if (simpleJudge && correctOption) {
      correctAnswer = `${item.answer}. ${correctOption.text}`;
    }

    return `
      <section class="feedback${resultClass}" aria-live="polite">
        <div class="feedback-title">${hasOptions ? (isCorrect ? icon("check") : icon("x")) : icon("list")}${hasOptions ? (isCorrect ? "回答正确" : "回答错误") : "参考答案"}</div>
        ${hasOptions && !isCorrect ? `<p>你的选择：<strong>${escapeHtml(selectedOption?.text || selected || "未选择")}</strong></p>` : ""}
        <p><strong>正确答案</strong></p>
        <p>${escapeHtml(correctAnswer || "见题库原文")}</p>
        <p><strong>解析</strong></p>
        <p>${escapeHtml(item.explanation || "按题库原文核对。")}</p>
      </section>
    `;
  }

  function renderEmpty(title, text) {
    return `
      <section class="empty-state">
        ${icon("search")}
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(text)}</p>
      </section>
    `;
  }

  function bankConfig(kind) {
    if (kind === "technology") {
      return {
        bank: TECHNOLOGY,
        state: state.technology,
        title: "工艺学重点速记",
        subtitle: "按分类与标题自动整理",
        action: "technology-item",
        empty: "没有匹配的工艺学重点",
      };
    }
    return {
      bank: RECITE,
      state: state.recite,
      title: "名词解释论述速记",
      subtitle: "目录进入，先看题再展开答案",
      action: "recite-item",
      empty: "没有匹配的速记题",
    };
  }

  function renderBankPage(kind) {
    const config = bankConfig(kind);
    const current = config.state.currentId ? config.bank.find((item) => item.id === config.state.currentId) : null;
    if (current) return renderReadingDetail(config, current);

    return `
      <div class="page">
        ${pageHeader(config.title, `${config.bank.length} 题 · ${config.subtitle}`, "")}
        <section class="directory-panel">
          <div class="directory-search">
            <div class="search-wrap">
              ${icon("search")}
              <input class="input" id="${kind}Search" type="search" value="${escapeHtml(config.state.query)}" placeholder="搜索题目或分类" autocomplete="off">
            </div>
          </div>
          <div id="${kind}Directory">
            ${renderDirectoryGroups(config, getFilteredBank(config))}
          </div>
        </section>
      </div>
    `;
  }

  function getFilteredBank(config) {
    const query = config.state.query.trim().toLowerCase();
    if (!query) return config.bank;
    return config.bank.filter((item) =>
      [item.title, item.category, item.meta, item.answer, item.content]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }

  function renderDirectoryGroups(config, items) {
    if (!items.length) return renderEmpty(config.empty, "换一个关键词试试。");
    const grouped = new Map();
    items.forEach((item) => {
      const category = item.category || "其他";
      if (!grouped.has(category)) grouped.set(category, []);
      grouped.get(category).push(item);
    });
    const hasQuery = Boolean(config.state.query.trim());
    let index = 0;

    return [...grouped.entries()]
      .map(([category, entries], groupIndex) => {
        const open = hasQuery || groupIndex === 0;
        return `
          <details class="directory-group"${open ? " open" : ""}>
            <summary>
              <span>${escapeHtml(category)}</span>
              <span class="summary-count">${entries.length} 条</span>
              ${icon("chevronRight")}
            </summary>
            <div class="directory-list">
              ${entries
                .map((item) => {
                  index += 1;
                  return `
                    <button class="directory-item" type="button" data-action="${config.action}" data-id="${escapeHtml(item.id)}">
                      <span class="directory-number">${String(index).padStart(2, "0")}</span>
                      <span class="directory-item-text">${escapeHtml(item.title)}${item.meta ? `<br><small>${escapeHtml(item.meta)}</small>` : ""}</span>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </details>
        `;
      })
      .join("");
  }

  function renderReadingDetail(config, current) {
    const index = config.bank.findIndex((item) => item.id === current.id);
    const content =
      current.answer ||
      current.content ||
      "附件原文未附参考答案，请按教材对应章节复习。";
    const missing = !current.answer && !current.content;

    return `
      <div class="page">
        ${pageHeader(
          config.title,
          `${index + 1} / ${config.bank.length}`,
          `<button class="ghost-button" type="button" data-action="${config.action === "technology-item" ? "technology-directory" : "recite-directory"}">${icon("list")}目录</button>`,
        )}
        <article class="reading-panel" aria-labelledby="readingTitle">
          <div class="reading-meta">
            <span class="tag">${escapeHtml(current.category || "题库")}</span>
            ${current.type ? `<span class="tag type">${escapeHtml(current.type)}</span>` : ""}
            ${current.meta ? `<span class="tag source">${escapeHtml(current.meta)}</span>` : ""}
          </div>
          <h2 class="reading-title" id="readingTitle">${escapeHtml(current.title)}</h2>

          <button class="secondary-button answer-toggle" type="button" data-action="toggle-answer">
            ${config.state.showAnswer ? "收起答案" : "显示答案"}
          </button>

          ${
            config.state.showAnswer
              ? `
                <section class="reading-answer" aria-live="polite">
                  <h2>${config.action === "technology-item" ? "内容" : "参考答案"}</h2>
                  <div class="prose${missing ? " answer-missing" : ""}">${escapeHtml(content)}</div>
                </section>
              `
              : ""
          }

          <div class="reading-nav">
            <button class="ghost-button" type="button" data-action="${config.action === "technology-item" ? "technology-prev" : "recite-prev"}"${index <= 0 ? " disabled" : ""}>${icon("arrowLeft")}上一题</button>
            <button class="secondary-button" type="button" data-action="${config.action === "technology-item" ? "technology-next" : "recite-next"}"${index >= config.bank.length - 1 ? " disabled" : ""}>下一题${icon("arrowRight")}</button>
          </div>
        </article>
      </div>
    `;
  }

  function renderKeypoints() {
    const category = keypointCategories.find((item) => item.value === state.keypoints.category);
    if (!category) {
      return `
        <div class="page">
          ${pageHeader("重点刷题", `${KEYPOINTS.length} 题 · 338 高频 · 按 6 类整理`, "")}
          <nav class="module-grid" aria-label="重点六类">
            ${keypointCategories
              .map((item) => {
                const count = getKeypointItems(item.value).length;
                return `
                  <button class="module-card" type="button" data-action="kp-category" data-value="${escapeHtml(item.value)}">
                    <span class="module-icon">${icon(item.icon)}</span>
                    <span class="module-copy">
                      <strong>${escapeHtml(item.label)}</strong>
                      <span>${count} 题 · ${escapeHtml(item.note)}</span>
                    </span>
                    ${icon("chevronRight")}
                  </button>
                `;
              })
              .join("")}
          </nav>
        </div>
      `;
    }

    const items = getKeypointItems(category.value);
    if (!items.length) return renderEmpty("该类暂无题目", "请返回六类入口重新选择。");
    if (state.keypoints.index >= items.length) state.keypoints.index = 0;
    const current = items[state.keypoints.index];
    if (category.mode === "reading") {
      return renderKeypointReading(category, current, items.length);
    }
    return renderKeypointQuiz(category, current, items.length);
  }

  function getKeypointItems(categoryValue) {
    const category = keypointCategories.find((item) => item.value === categoryValue);
    if (!category) return [];
    const bank = category.bank === "speed" ? HIGH_FREQUENCY_SPEED : HIGH_FREQUENCY_RECITE;
    return bank.filter((item) => item.type === category.type);
  }

  function keypointBackButton() {
    return `<button class="ghost-button" type="button" data-action="kp-categories">${icon("list")}六类</button>`;
  }

  function renderKeypointQuiz(category, current, total) {
    const currentNo = state.keypoints.index + 1;
    return `
      <div class="page">
        ${pageHeader(`${category.label}刷题`, `${currentNo} / ${total} · 338 高频`, keypointBackButton())}
        <div class="progress-row">
          <span>${currentNo} / ${total}</span>
          <span class="progress-track" aria-hidden="true"><span class="progress-fill" style="width:${(currentNo / total) * 100}%"></span></span>
          <span>${escapeHtml(category.label)}</span>
        </div>
        ${renderQuestion(current, currentNo, total, "keypoints")}
      </div>
    `;
  }

  function renderKeypointReading(category, current, total) {
    const currentNo = state.keypoints.index + 1;
    return `
      <div class="page">
        ${pageHeader(`${category.label}速记`, `${currentNo} / ${total} · 先看题再展开答案`, keypointBackButton())}
        <article class="reading-panel" aria-labelledby="keypointReadingTitle">
          <div class="reading-meta">
            <span class="tag">${escapeHtml(current.category || "338 高频")}</span>
            <span class="tag type">${escapeHtml(current.type || category.label)}</span>
            ${current.meta ? `<span class="tag source">${escapeHtml(current.meta)}</span>` : ""}
          </div>
          <h2 class="reading-title" id="keypointReadingTitle">${escapeHtml(current.title)}</h2>
          <button class="secondary-button answer-toggle" type="button" data-action="kp-toggle-answer">
            ${state.keypoints.showAnswer ? "收起答案" : "显示答案"}
          </button>
          ${
            state.keypoints.showAnswer
              ? `
                <section class="reading-answer" aria-live="polite">
                  <h2>参考答案</h2>
                  <div class="prose">${escapeHtml(current.answer || "附件原文未附参考答案。")}</div>
                </section>
              `
              : ""
          }
          <div class="reading-nav">
            <button class="ghost-button" type="button" data-action="kp-prev"${currentNo <= 1 ? " disabled" : ""}>${icon("arrowLeft")}上一题</button>
            <button class="secondary-button" type="button" data-action="kp-next"${currentNo >= total ? " disabled" : ""}>下一题${icon("arrowRight")}</button>
          </div>
        </article>
      </div>
    `;
  }

  function currentSpeedItem() {
    return getSpeedItems()[state.speed.index];
  }

  function moveSpeed(delta) {
    const items = getSpeedItems();
    const next = Math.min(items.length - 1, Math.max(0, state.speed.index + delta));
    if (next === state.speed.index) return;
    state.speed.index = next;
    resetSpeedAnswerState();
    render();
  }

  function resetKeypointState() {
    state.keypoints.index = 0;
    state.keypoints.selected = null;
    state.keypoints.submitted = false;
    state.keypoints.response = "";
    state.keypoints.showAnswer = false;
  }

  function currentKeypointItem() {
    return getKeypointItems(state.keypoints.category)[state.keypoints.index];
  }

  function moveKeypoint(delta) {
    const items = getKeypointItems(state.keypoints.category);
    const next = Math.min(items.length - 1, Math.max(0, state.keypoints.index + delta));
    if (next === state.keypoints.index) return;
    state.keypoints.index = next;
    state.keypoints.selected = null;
    state.keypoints.submitted = false;
    state.keypoints.response = "";
    state.keypoints.showAnswer = false;
    render();
  }

  function openBankItem(kind, id) {
    const config = bankConfig(kind);
    config.state.currentId = id;
    config.state.showAnswer = false;
    render();
  }

  function moveBankItem(kind, delta) {
    const config = bankConfig(kind);
    const index = config.bank.findIndex((item) => item.id === config.state.currentId);
    const next = index + delta;
    if (next < 0 || next >= config.bank.length) return;
    config.state.currentId = config.bank[next].id;
    config.state.showAnswer = false;
    render();
  }

  app.addEventListener("click", (event) => {
    const pageButton = event.target.closest("[data-page]");
    if (pageButton) {
      navigate(pageButton.dataset.page);
      return;
    }

    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "home") {
      navigate("home");
      return;
    }

    if (action === "kp-category") {
      state.keypoints.category = button.dataset.value;
      resetKeypointState();
      render();
      return;
    }

    if (action === "kp-categories") {
      state.keypoints.category = null;
      resetKeypointState();
      render();
      return;
    }

    if (action === "speed-type") {
      state.speed.type = button.dataset.value;
      state.speed.category = "all";
      state.speed.index = 0;
      resetSpeedAnswerState();
      render();
      return;
    }

    if (action === "speed-option") {
      if (state.speed.submitted) return;
      state.speed.selected = button.dataset.value;
      render();
      return;
    }

    if (action === "speed-submit") {
      const item = currentSpeedItem();
      if (!item) return;
      const simpleJudge = item.type === "judge" && (item.answer === "A" || item.answer === "B");
      const needsChoice = item.type === "choice" || simpleJudge;
      const fillValue = document.getElementById("speedFillInput")?.value ?? state.speed.response;
      state.speed.response = fillValue;
      if (needsChoice && !state.speed.selected) {
        showToast("请先选择一个答案");
        return;
      }
      if (item.type === "fill" && !fillValue.trim()) {
        showToast("请先填写答案");
        return;
      }
      state.speed.submitted = true;
      render();
      return;
    }

    if (action === "speed-prev") {
      moveSpeed(-1);
      return;
    }

    if (action === "speed-next") {
      moveSpeed(1);
      return;
    }

    if (action === "kp-option") {
      if (state.keypoints.submitted) return;
      state.keypoints.selected = button.dataset.value;
      render();
      return;
    }

    if (action === "kp-submit") {
      const item = currentKeypointItem();
      if (!item) return;
      const simpleJudge = item.type === "judge" && (item.answer === "A" || item.answer === "B");
      const needsChoice = item.type === "choice" || simpleJudge;
      const fillValue = document.getElementById("kpFillInput")?.value ?? state.keypoints.response;
      state.keypoints.response = fillValue;
      if (needsChoice && !state.keypoints.selected) {
        showToast("请先选择一个答案");
        return;
      }
      if (item.type === "fill" && !fillValue.trim()) {
        showToast("请先填写答案");
        return;
      }
      state.keypoints.submitted = true;
      render();
      return;
    }

    if (action === "kp-prev") {
      moveKeypoint(-1);
      return;
    }

    if (action === "kp-next") {
      moveKeypoint(1);
      return;
    }

    if (action === "kp-toggle-answer") {
      state.keypoints.showAnswer = !state.keypoints.showAnswer;
      render();
      return;
    }

    if (action === "recite-item") {
      openBankItem("recite", button.dataset.id);
      return;
    }

    if (action === "technology-item") {
      openBankItem("technology", button.dataset.id);
      return;
    }

    if (action === "recite-directory" || action === "technology-directory") {
      const kind = action.startsWith("technology") ? "technology" : "recite";
      bankConfig(kind).state.currentId = null;
      bankConfig(kind).state.showAnswer = false;
      render();
      return;
    }

    if (action === "toggle-answer") {
      const route = (window.location.hash || "").slice(1);
      if (route === "technology") {
        state.technology.showAnswer = !state.technology.showAnswer;
      } else {
        state.recite.showAnswer = !state.recite.showAnswer;
      }
      render();
      return;
    }

    if (action === "recite-prev") {
      moveBankItem("recite", -1);
      return;
    }

    if (action === "recite-next") {
      moveBankItem("recite", 1);
      return;
    }

    if (action === "technology-prev") {
      moveBankItem("technology", -1);
      return;
    }

    if (action === "technology-next") {
      moveBankItem("technology", 1);
      return;
    }

  });

  app.addEventListener("change", (event) => {
    const target = event.target;
    if (target.id === "speedScope") {
      state.speed.scope = target.value;
      state.speed.category = "all";
      state.speed.index = 0;
      resetSpeedAnswerState();
      render();
      return;
    }
    if (target.id === "speedCategory") {
      state.speed.category = target.value;
      state.speed.index = 0;
      resetSpeedAnswerState();
      render();
    }
  });

  app.addEventListener("input", (event) => {
    const target = event.target;
    if (target.id === "speedFillInput") {
      state.speed.response = target.value;
      return;
    }
    if (target.id === "kpFillInput") {
      state.keypoints.response = target.value;
      return;
    }
    if (target.id === "reciteSearch") {
      state.recite.query = target.value;
      const container = document.getElementById("reciteDirectory");
      if (container) container.innerHTML = renderDirectoryGroups(bankConfig("recite"), getFilteredBank(bankConfig("recite")));
      return;
    }
    if (target.id === "technologySearch") {
      state.technology.query = target.value;
      const container = document.getElementById("technologyDirectory");
      if (container) container.innerHTML = renderDirectoryGroups(bankConfig("technology"), getFilteredBank(bankConfig("technology")));
      return;
    }
  });

  window.addEventListener("hashchange", render);
  render();
})();
