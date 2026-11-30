(() => {
  const key = 'videos-theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference;
  let button;
  try {
    preference = localStorage.getItem(key);
  } catch {
    // 存储不可用时，手动选择仍在当前页面生效。
  }
  function render() {
    const dark = preference === 'dark' || (preference !== 'light' && system.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#211e1c' : '#faf7f2';
    if (button) button.setAttribute('aria-label', dark ? '切换到浅色' : '切换到深色');
  }
  render();
  system.addEventListener('change', render);
  document.addEventListener('DOMContentLoaded', () => {
    button = document.getElementById('theme-toggle');
    render();
    button.hidden = false;
    button.addEventListener('click', () => {
      preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      render();
      try {
        localStorage.setItem(key, preference);
      } catch {
        // 浏览器可禁止保存偏好。
      }
    });
  });
})();
