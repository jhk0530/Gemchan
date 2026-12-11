(() => {
  const Config = window.GemChanConfig;
  if (!Config) return;

  let settings = { ...Config.DEFAULT_SETTINGS };

  const elToggleEnabled = document.getElementById('toggleEnabled');
  const elBrandAvatar = document.getElementById('brandAvatar');
  const elAiName = document.getElementById('aiNameInput');
  const elBtnSizeDown = document.getElementById('btnSizeDown');
  const elBtnSizeUp = document.getElementById('btnSizeUp');

  function getActiveAvatarSrc() {
    if (settings.customAvatarDataUrl) return settings.customAvatarDataUrl;
    const expr = Config.getExpressionById(settings.defaultExpression);
    return Config.resolveAssetUrl(expr.file);
  }

  function updateSetting(patch) {
    const nextPatch = { ...patch };
    if ('avatarSize' in nextPatch) {
      nextPatch.avatarSize = Config.clampAvatarSize(nextPatch.avatarSize);
    }
    settings = { ...settings, ...nextPatch };
    Config.saveSettings(nextPatch);
    render();
  }

  function render() {
    const avatarSrc = getActiveAvatarSrc();
    const isCustom = Boolean(settings.customAvatarDataUrl);
    const size = Config.clampAvatarSize(settings.avatarSize);

    elToggleEnabled.checked = Boolean(settings.enabled);
    elBrandAvatar.src = avatarSrc;
    elBrandAvatar.dataset.custom = isCustom ? 'true' : 'false';

    if (document.activeElement !== elAiName) {
      elAiName.value = settings.aiName || '';
    }

    elBtnSizeDown.disabled = size <= Config.AVATAR_SIZE_MIN;
    elBtnSizeUp.disabled = size >= Config.AVATAR_SIZE_MAX;
    elBtnSizeDown.title = `프로필 작게 (${size}px)`;
    elBtnSizeUp.title = `프로필 크게 (${size}px)`;
  }

  elToggleEnabled.addEventListener('change', (e) => {
    updateSetting({ enabled: e.target.checked });
  });

  elAiName.addEventListener('input', (e) => {
    updateSetting({ aiName: e.target.value });
  });

  elBtnSizeDown.addEventListener('click', () => {
    const next = Config.clampAvatarSize(settings.avatarSize - Config.AVATAR_SIZE_STEP);
    updateSetting({ avatarSize: next });
  });

  elBtnSizeUp.addEventListener('click', () => {
    const next = Config.clampAvatarSize(settings.avatarSize + Config.AVATAR_SIZE_STEP);
    updateSetting({ avatarSize: next });
  });

  Config.loadSettings().then((loaded) => {
    settings = loaded;
    render();
  });
})();
