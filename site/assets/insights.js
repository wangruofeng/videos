(() => {
  const key = 'videos-insights';
  const insightsPath = '/data-insights/';
  const dashboard = document.currentScript.hasAttribute('data-dashboard');
  const url = new URL(location.href);
  const toggle = url.searchParams.get('admin');

  function enabled() {
    try {
      return localStorage.getItem(key) === '1';
    } catch {
      return false;
    }
  }

  // 只能从首页开启，洞察页本身不能通过参数自行激活。
  if ((!dashboard && toggle === '1') || toggle === '0') {
    try {
      if (toggle === '1') localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
    } catch {
      // 存储不可用时保持默认隐藏。
    }
    url.searchParams.delete('admin');
    history.replaceState(history.state, '', url);
    if (toggle === '1' && enabled()) {
      location.replace(insightsPath);
      return;
    }
  }

  function sync() {
    const visible = enabled();
    if (dashboard) {
      document.documentElement.hidden = !visible;
      if (!visible) location.replace('../');
      return;
    }
    const footer = document.querySelector('footer span');
    if (!footer) return;
    const link = footer.querySelector('[data-insights]');
    if (!visible) link?.remove();
    else if (!link) {
      const entry = document.createElement('a');
      entry.dataset.insights = '';
      entry.href = insightsPath;
      entry.textContent = ' · 数据洞察';
      footer.append(entry);
    }
  }

  sync();
  if (dashboard) {
    window.addEventListener('pagehide', () => { document.documentElement.hidden = true; });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) sync();
    });
  }
  window.addEventListener('pageshow', sync);
  window.addEventListener('storage', sync);
})();
