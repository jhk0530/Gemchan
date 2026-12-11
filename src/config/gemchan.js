(() => {
  const GEMCHAN_EXPRESSIONS = [
    { id: '05-bright-smile', label: '활짝 웃음', file: 'assets/gemchan/05-bright-smile.png', tag: '기본' },
    { id: '07-thinking', label: '생각 중', file: 'assets/gemchan/07-thinking.png', tag: '생성 중' },
    { id: '02-wink', label: '윙크', file: 'assets/gemchan/02-wink.png', tag: '추천/팁' },
    { id: '01-smirk', label: '장난 미소', file: 'assets/gemchan/01-smirk.png', tag: '자신감' },
    { id: '03-teasing', label: '약 올리기', file: 'assets/gemchan/03-teasing.png', tag: '장난' },
    { id: '04-playful-innocence', label: '순진한 척', file: 'assets/gemchan/04-playful-innocence.png', tag: '궁금' },
    { id: '06-surprised', label: '깜짝 놀람', file: 'assets/gemchan/06-surprised.png', tag: '놀람' },
    { id: '08-pout', label: '삐침', file: 'assets/gemchan/08-pout.png', tag: '아쉬움' }
  ];

  const AVATAR_SIZE_MIN = 52;
  const AVATAR_SIZE_MAX = 100;
  const AVATAR_SIZE_STEP = 4;

  const DEFAULT_SETTINGS = {
    enabled: true,
    aiName: '젬쨩',
    defaultExpression: '05-bright-smile',
    autoExpression: true,
    splitBubbles: false,
    showTimestamp: true,
    avatarSize: 60,
    customAvatarDataUrl: ''
  };

  function clampAvatarSize(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return DEFAULT_SETTINGS.avatarSize;
    const snapped = Math.round(num / AVATAR_SIZE_STEP) * AVATAR_SIZE_STEP;
    return Math.max(AVATAR_SIZE_MIN, Math.min(AVATAR_SIZE_MAX, snapped));
  }

  function getExpressionById(id) {
    return GEMCHAN_EXPRESSIONS.find((e) => e.id === id) || GEMCHAN_EXPRESSIONS[0];
  }

  function isExtensionEnvironment() {
    return typeof chrome !== 'undefined' && Boolean(chrome.runtime);
  }

  function isExtensionContextValid() {
    try {
      return isExtensionEnvironment() && Boolean(chrome.runtime.id);
    } catch {
      return false;
    }
  }

  function resolveAssetUrl(relativePath) {
    if (isExtensionEnvironment()) {
      if (!isExtensionContextValid()) return '';
      try {
        return chrome.runtime.getURL(relativePath);
      } catch {
        return '';
      }
    }
    if (typeof location !== 'undefined' && location.pathname.includes('/src/popup/')) {
      return `../../${relativePath}`;
    }
    return relativePath;
  }

  function detectExpressionFromText(text, fallbackId = '05-bright-smile') {
    if (!text || text.trim().length < 2) return fallbackId;
    const t = text.trim();

    if (/(\?!|!\?|놀라|깜짝|대박|헉|어머|세상에|오호|와!|wow|whoa|surprise)/i.test(t)) {
      return '06-surprised';
    }
    if (/(죄송|미안|안타깝|할 수 없|불가능|오류가|실패|삐|ㅠㅠ|ㅜㅜ|sorry|cannot|unable)/i.test(t)) {
      return '08-pout';
    }
    if (/(ㅋㅋ|ㅎㅎ|메롱|농담|장난|놀리|히히|헤헤|hehe|teas)/i.test(t)) {
      return '03-teasing';
    }
    if (/(꿀팁|팁|추천|완벽|성공|해결|짜잔|좋아요|최고|도움이 되|😉|✨|tip|recommend|perfect)/i.test(t)) {
      return '02-wink';
    }
    if (/(당연|쉽죠|간단|물론|맡겨|문제없|자신|오케이|easy|of course|no problem)/i.test(t)) {
      return '01-smirk';
    }
    if (/(글쎄|혹시|아마|어떨까|궁금|몰라|생각해 보|maybe|perhaps|wonder)/i.test(t)) {
      return '04-playful-innocence';
    }
    return fallbackId;
  }

  function normalizeSettings(raw) {
    const merged = { ...DEFAULT_SETTINGS, ...(raw || {}) };
    merged.avatarSize = clampAvatarSize(merged.avatarSize);
    merged.autoExpression = true;
    merged.splitBubbles = false;
    merged.showTimestamp = true;
    return merged;
  }

  function loadSettings() {
    return new Promise((resolve) => {
      if (isExtensionEnvironment()) {
        if (!isExtensionContextValid()) {
          resolve(normalizeSettings());
          return;
        }
        try {
          chrome.storage.local.get(DEFAULT_SETTINGS, (items) => {
            if (chrome.runtime && chrome.runtime.lastError) {
              resolve(normalizeSettings());
              return;
            }
            resolve(normalizeSettings(items));
          });
        } catch {
          resolve(normalizeSettings());
        }
      } else {
        try {
          const raw = localStorage.getItem('aichan_gemchan_settings');
          resolve(normalizeSettings(raw ? JSON.parse(raw) : null));
        } catch {
          resolve(normalizeSettings());
        }
      }
    });
  }

  function saveSettings(partial) {
    const safePatch = { ...partial };
    if ('avatarSize' in safePatch) {
      safePatch.avatarSize = clampAvatarSize(safePatch.avatarSize);
    }
    return new Promise((resolve) => {
      if (isExtensionEnvironment()) {
        if (!isExtensionContextValid()) {
          resolve();
          return;
        }
        try {
          chrome.storage.local.set(safePatch, () => resolve());
        } catch {
          resolve();
        }
      } else {
        try {
          const raw = localStorage.getItem('aichan_gemchan_settings');
          const merged = normalizeSettings({ ...(raw ? JSON.parse(raw) : {}), ...safePatch });
          localStorage.setItem('aichan_gemchan_settings', JSON.stringify(merged));
        } catch {
          // ignore
        }
        resolve();
      }
    });
  }

  window.GemChanConfig = {
    EXPRESSIONS: GEMCHAN_EXPRESSIONS,
    AVATAR_SIZE_MIN,
    AVATAR_SIZE_MAX,
    AVATAR_SIZE_STEP,
    DEFAULT_SETTINGS,
    clampAvatarSize,
    getExpressionById,
    isExtensionEnvironment,
    isExtensionContextValid,
    resolveAssetUrl,
    detectExpressionFromText,
    loadSettings,
    saveSettings
  };
})();
