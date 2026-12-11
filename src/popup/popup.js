(() => {
  const Config = window.GemChanConfig;
  if (!Config) return;

  let settings = { ...Config.DEFAULT_SETTINGS };

  const elToggleEnabled = document.getElementById('toggleEnabled');
  const elBrandAvatar = document.getElementById('brandAvatar');
  const elAiName = document.getElementById('aiNameInput');
  const elAvatarSize = document.getElementById('avatarSizeInput');
  const elAvatarSizeVal = document.getElementById('avatarSizeValue');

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
    elAvatarSize.value = size;
    elAvatarSizeVal.textContent = `${size}px`;
  }

  elToggleEnabled.addEventListener('change', (e) => {
    updateSetting({ enabled: e.target.checked });
  });

  elAiName.addEventListener('input', (e) => {
    updateSetting({ aiName: e.target.value });
  });

  elAvatarSize.addEventListener('input', (e) => {
    updateSetting({ avatarSize: Number(e.target.value) });
  });

  Config.loadSettings().then((loaded) => {
    settings = loaded;
    render();
  });
})();
