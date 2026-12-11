(() => {
  const Config = window.GemChanConfig;
  if (!Config) return;

  let settings = { ...Config.DEFAULT_SETTINGS };
  let domObserver = null;
  let thinkingTimer = null;
  const responseStateMap = new WeakMap();
  const userQueryTimeMap = new WeakMap();

  function teardownIfInvalidated() {
    if (Config.isExtensionEnvironment() && !Config.isExtensionContextValid()) {
      if (domObserver) {
        domObserver.disconnect();
        domObserver = null;
      }
      if (thinkingTimer) {
        clearInterval(thinkingTimer);
        thinkingTimer = null;
      }
      return true;
    }
    return false;
  }

  // --- Helpers ---
  function formatTimeNow() {
    const now = new Date();
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const period = h >= 12 ? '오후' : '오전';
    h = h % 12 || 12;
    return `${period} ${h}:${m}`;
  }

  function detectPageDarkMode() {
    const html = document.documentElement;
    const body = document.body;
    if (!body) return false;
    if (
      body.classList.contains('dark-theme') ||
      html.classList.contains('dark-theme') ||
      body.getAttribute('data-theme') === 'dark'
    ) {
      return true;
    }
    const bg = getComputedStyle(body).backgroundColor;
    const match = bg && bg.match(/\d+/g);
    if (match && match.length >= 3) {
      const [r, g, b] = match.map(Number);
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return luminance < 0.45;
    }
    return false;
  }

  function applyRootClasses() {
    const root = document.documentElement;
    root.classList.toggle('aichan-enabled', Boolean(settings.enabled));
    root.classList.toggle('aichan-split', Boolean(settings.splitBubbles));
    root.classList.toggle('aichan-hide-timestamp', !settings.showTimestamp);
    root.classList.toggle('aichan-dark', detectPageDarkMode());

    const size = Config.clampAvatarSize(settings.avatarSize);
    root.style.setProperty('--aichan-avatar-size', `${size}px`);
  }

  // Dynamically identify Gemini's scroll container, turn containers, input dock, and SINGLE rounded input pill
  function tagGeminiLayoutContainers() {
    const turns = document.querySelectorAll('model-response, user-query');
    turns.forEach((turn) => {
      const container = turn.closest('.conversation-container') || turn.parentElement;
      if (container && container !== document.body && container.dataset.aichanTurnContainer !== 'true') {
        container.dataset.aichanTurnContainer = 'true';
      }
    });

    const scroller =
      document.querySelector('infinite-scroller.chat-history') ||
      document.querySelector('infinite-scroller') ||
      document.querySelector('.chat-history-scroll-container');
    if (scroller && scroller.dataset.aichanScroll !== 'true') {
      scroller.dataset.aichanScroll = 'true';
    }

    const chatWindow =
      document.querySelector('chat-window') ||
      document.querySelector('chat-window-content') ||
      (scroller && scroller.closest('main'));
    if (chatWindow && chatWindow.dataset.aichanChatWindow !== 'true') {
      chatWindow.dataset.aichanChatWindow = 'true';
    }

    // Bottom input dock & exact rounded pill detection (prevents rectangle + pill overlap)
    const dock =
      document.querySelector('input-container') ||
      document.querySelector('.bottom-container');
    if (dock && dock.dataset.aichanInputDock !== 'true') {
      dock.dataset.aichanInputDock = 'true';
    }

    const textarea =
      document.querySelector('input-area-v2 rich-textarea') ||
      document.querySelector('rich-textarea') ||
      document.querySelector('input-container [contenteditable="true"]');

    if (textarea) {
      let pill = null;
      const chain = [];
      let el = textarea.parentElement;

      while (el && el !== dock && el !== document.body) {
        chain.push(el);
        const cs = getComputedStyle(el);
        const radius = parseFloat(cs.borderTopLeftRadius) || 0;
        const rect = el.getBoundingClientRect();
        // Pick the outermost rounded pill enclosing "+", textarea, model picker, and mic
        if (radius >= 16 && rect.width >= 240) {
          pill = el;
        }
        el = el.parentElement;
      }

      if (pill) {
        const pillIndex = chain.indexOf(pill);
        if (pill.dataset.aichanInputPill !== 'true') {
          pill.dataset.aichanInputPill = 'true';
        }
        pill.removeAttribute('data-aichan-input-wrapper');

        // Strip rectangular box/bg/shadow from every wrapper strictly outside the rounded pill
        chain.forEach((node, idx) => {
          if (idx > pillIndex) {
            if (node.dataset.aichanInputWrapper !== 'true') {
              node.dataset.aichanInputWrapper = 'true';
            }
            node.removeAttribute('data-aichan-input-pill');
          } else if (idx < pillIndex) {
            node.removeAttribute('data-aichan-input-pill');
            node.removeAttribute('data-aichan-input-wrapper');
          }
        });
      }
    }
  }

  // Guarantee user chat is right-aligned with clean stacking for uploaded files + text bubble
  function decorateUserQuery(userQueryEl) {
    if (!userQueryTimeMap.has(userQueryEl)) {
      userQueryTimeMap.set(userQueryEl, formatTimeNow());
    }
    const timeStr = userQueryTimeMap.get(userQueryEl);

    const bubble =
      userQueryEl.querySelector('.user-query-bubble-with-background') ||
      userQueryEl.querySelector('.query-text');

    // Clean up any legacy timestamp nodes from previous versions
    userQueryEl.querySelectorAll('.aichan-user-time').forEach((el) => el.remove());

    const queryTextEl = bubble ? bubble.querySelector('.query-text') || bubble : null;
    const bubbleText = queryTextEl ? (queryTextEl.innerText || queryTextEl.textContent || '').trim() : '';
    const hasText = bubbleText.length > 0;

    // Clear stale marks inside this user-query
    userQueryEl.querySelectorAll('[data-aichan-user-bubble], [data-aichan-empty-bubble]').forEach((el) => {
      if (el !== bubble) {
        el.removeAttribute('data-aichan-user-bubble');
        el.removeAttribute('data-aichan-empty-bubble');
        el.removeAttribute('data-aichan-time');
      }
    });

    if (bubble) {
      // Mark every ancestor up to <user-query> as a right-aligned vertical column
      // so file upload carousels stack cleanly above the text bubble without horizontal squishing
      let p = bubble.parentElement;
      while (p && p !== userQueryEl.parentElement) {
        if (p.dataset.aichanUserCol !== 'true') {
          p.dataset.aichanUserCol = 'true';
        }
        p.removeAttribute('data-aichan-user-row');
        p = p.parentElement;
      }

      if (hasText) {
        bubble.dataset.aichanUserBubble = 'true';
        bubble.dataset.aichanTime = timeStr;
        bubble.removeAttribute('data-aichan-empty-bubble');
        userQueryEl.removeAttribute('data-aichan-files-only-time');
      } else {
        // File-only message with empty text bubble: hide the empty yellow bubble completely
        bubble.dataset.aichanEmptyBubble = 'true';
        bubble.removeAttribute('data-aichan-user-bubble');
        bubble.removeAttribute('data-aichan-time');
        userQueryEl.dataset.aichanFilesOnlyTime = timeStr;
      }
    } else {
      // Pure attachment turn without any text bubble element
      userQueryEl.dataset.aichanUserCol = 'true';
      userQueryEl.dataset.aichanFilesOnlyTime = timeStr;
    }
  }

  function getResponseText(modelResponseEl) {
    const contentEl =
      modelResponseEl.querySelector('message-content .markdown') ||
      modelResponseEl.querySelector('.markdown') ||
      modelResponseEl.querySelector('message-content');
    return contentEl ? (contentEl.innerText || contentEl.textContent || '').trim() : '';
  }

  function isResponseGenerating(modelResponseEl, text) {
    if (modelResponseEl.getAttribute('aria-busy') === 'true') return true;
    if (modelResponseEl.querySelector('[aria-busy="true"], .loading, mat-progress-spinner')) {
      return true;
    }

    const allResponses = document.querySelectorAll('model-response');
    const isLast = allResponses.length > 0 && allResponses[allResponses.length - 1] === modelResponseEl;
    if (isLast) {
      const stopBtn = document.querySelector(
        'button[aria-label*="Stop" i], button[aria-label*="중지"], button[aria-label*="멈춤"], .stop-icon'
      );
      if (stopBtn && stopBtn.offsetParent !== null) {
        return true;
      }
    }

    const st = responseStateMap.get(modelResponseEl);
    if (st && st.lastTextLen !== text.length) {
      st.lastTextLen = text.length;
      st.lastChangeAt = Date.now();
      return true;
    }
    if (st && Date.now() - st.lastChangeAt < 1100 && text.length > 0) {
      return true;
    }

    return false;
  }

  function getAvatarUrlForExpression(exprId) {
    if (settings.customAvatarDataUrl) {
      return settings.customAvatarDataUrl;
    }
    const expr = Config.getExpressionById(exprId);
    return Config.resolveAssetUrl(expr.file);
  }

  function pickRandomOtherExpression(currentId) {
    const candidates = Config.EXPRESSIONS.filter((e) => e.id !== currentId);
    const pool = candidates.length > 0 ? candidates : Config.EXPRESSIONS;
    return pool[Math.floor(Math.random() * pool.length)].id;
  }

  function decorateModelResponse(modelResponseEl) {
    if (modelResponseEl.dataset.aichanDecorated === 'true') return;
    modelResponseEl.dataset.aichanDecorated = 'true';

    const initialText = getResponseText(modelResponseEl);
    responseStateMap.set(modelResponseEl, {
      createdAt: formatTimeNow(),
      manualExprId: null,
      currentExprId: settings.defaultExpression,
      lastTextLen: initialText.length,
      lastChangeAt: 0
    });

    const avatarCol = document.createElement('div');
    avatarCol.className = 'aichan-avatar-col';

    const avatarBtn = document.createElement('button');
    avatarBtn.type = 'button';
    avatarBtn.className = 'aichan-avatar-btn';

    const avatarClip = document.createElement('span');
    avatarClip.className = 'aichan-avatar-clip';

    const avatarImg = document.createElement('img');
    avatarImg.className = 'aichan-avatar-img';
    avatarImg.alt = settings.aiName || '젬쨩';

    const statusDot = document.createElement('span');
    statusDot.className = 'aichan-status-dot';

    avatarClip.appendChild(avatarImg);
    avatarBtn.appendChild(avatarClip);
    avatarBtn.appendChild(statusDot);
    avatarCol.appendChild(avatarBtn);

    avatarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (teardownIfInvalidated()) return;
      const st = responseStateMap.get(modelResponseEl);
      if (!st) return;
      st.manualExprId = pickRandomOtherExpression(st.currentExprId);
      updateModelResponse(modelResponseEl);
    });

    const metaRow = document.createElement('div');
    metaRow.className = 'aichan-meta-row';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'aichan-name';

    const typingPill = document.createElement('span');
    typingPill.className = 'aichan-typing-pill';
    typingPill.innerHTML =
      '<span>입력 중</span><span class="aichan-typing-dot"></span><span class="aichan-typing-dot"></span><span class="aichan-typing-dot"></span>';

    const timeSpan = document.createElement('span');
    timeSpan.className = 'aichan-timestamp';
    timeSpan.textContent = responseStateMap.get(modelResponseEl).createdAt;

    metaRow.appendChild(nameSpan);
    metaRow.appendChild(typingPill);
    metaRow.appendChild(timeSpan);

    modelResponseEl.prepend(metaRow);
    modelResponseEl.prepend(avatarCol);
  }

  function updateModelResponse(modelResponseEl) {
    decorateModelResponse(modelResponseEl);

    const st = responseStateMap.get(modelResponseEl);
    const text = getResponseText(modelResponseEl);
    const thinking = isResponseGenerating(modelResponseEl, text);

    modelResponseEl.dataset.aichanThinking = thinking ? 'true' : 'false';

    let exprId = settings.defaultExpression;
    if (st.manualExprId) {
      exprId = st.manualExprId;
    } else if (settings.autoExpression) {
      if (thinking) {
        exprId = '07-thinking';
      } else {
        exprId = Config.detectExpressionFromText(text, settings.defaultExpression);
      }
    }

    st.currentExprId = exprId;

    const img = modelResponseEl.querySelector(':scope > .aichan-avatar-col .aichan-avatar-img');
    const nameEl = modelResponseEl.querySelector(':scope > .aichan-meta-row .aichan-name');

    const desiredSrc = getAvatarUrlForExpression(exprId);
    const isCustom = Boolean(settings.customAvatarDataUrl);
    if (img) {
      if (desiredSrc && img.getAttribute('src') !== desiredSrc) {
        img.setAttribute('src', desiredSrc);
      }
      img.dataset.custom = isCustom ? 'true' : 'false';
    }
    if (nameEl) {
      nameEl.textContent = settings.aiName || '젬쨩';
    }
  }

  function scanAndSyncAll() {
    if (teardownIfInvalidated()) return;
    applyRootClasses();
    if (!settings.enabled) return;

    tagGeminiLayoutContainers();

    document.querySelectorAll('user-query').forEach((uq) => decorateUserQuery(uq));
    document.querySelectorAll('model-response').forEach((mr) => updateModelResponse(mr));
  }

  let rafScheduled = false;
  function scheduleSync() {
    if (teardownIfInvalidated()) return;
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(() => {
      rafScheduled = false;
      scanAndSyncAll();
    });
  }

  function startObserver() {
    domObserver = new MutationObserver((mutations) => {
      if (teardownIfInvalidated()) return;
      for (const m of mutations) {
        if (
          m.target &&
          m.target.closest &&
          m.target.closest('.aichan-avatar-col, .aichan-meta-row, .aichan-user-time')
        ) {
          continue;
        }
        scheduleSync();
        break;
      }
    });

    domObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['class', 'aria-busy', 'data-theme']
    });

    thinkingTimer = setInterval(() => {
      if (teardownIfInvalidated()) return;
      if (settings.enabled && settings.autoExpression) {
        document.querySelectorAll('model-response[data-aichan-thinking="true"]').forEach((el) => {
          updateModelResponse(el);
        });
      }
    }, 1000);
  }

  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      for (const [key, { newValue }] of Object.entries(changes)) {
        settings[key] = newValue;
      }
      scanAndSyncAll();
    });
  }

  window.addEventListener('aichan:settings-changed', (e) => {
    if (e.detail) {
      settings = { ...settings, ...e.detail };
      scanAndSyncAll();
    }
  });

  Config.loadSettings().then((loaded) => {
    settings = loaded;
    scanAndSyncAll();
    startObserver();
  });
})();
