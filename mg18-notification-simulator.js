(() => {
  const phone = document.querySelector('#notification-simulator');
  const access = document.querySelector('#sim-access');
  const pageSelect = document.querySelector('#sim-page');
  const toggle = document.querySelector('#sim-toggle');
  const panel = document.querySelector('#sim-panel');
  const apps = ['Mail', 'Calendar', 'Files'];
  const messages = ['New email', 'Team meeting', 'A new notification'];
  const summaries = ['Your weekly update', 'Team meeting at 2 PM', ''];
  const times = ['Now', '12 min. ago', 'Today 09:10'];
  let blockedApps;
  let page, source, returnTo, selected, saved, clean, recover, revealed, pending, notice, timer, operation, count;
  const button = (label, action, cls = '') => `<button type="button" class="${cls}" data-action="${action}">${label}</button>`;
  const primary = (label, action, muted = false) => button(label, action, 'proto-action' + (muted ? ' is-muted' : ''));
  const go = next => {
    clearTimeout(timer);
    page = next;
    notice = '';
    revealed = null;
    render();
  };
  const reset = () => {
    saved = null;
    blockedApps = new Set(apps);
    selected = new Set(apps);
    clean = [0, 1, 2];
    recover = [0, 1, 2];
    openManager();
  };
  function scan() {
    go('scan');
    timer = setTimeout(() => go('cleanup'), 900);
  }
  const records = () => ['cleanup', 'detail'].includes(page) ? clean : recover.filter(index => saved?.has(apps[index]));
  const request = next => {
    if (access.value === 'on') go(next);
    else {
      pending = next;
      returnTo = page;
      go('permission');
    }
  };
  function openManager() {
    source = 'entry';
    if (access.value === 'never') {
      pending = 'scan';
      returnTo = 'entry';
      go('permission');
    } else go('menu');
  }
  const pickerRows = query => apps.map((app, index) => app.toLowerCase().includes(query.toLowerCase())
    ? `<label class="proto-row"><input type="checkbox" data-app="${index}" ${selected.has(app) ? 'checked' : ''}> ${app}</label>` : '').join('');
  function list() {
    const cleaning = page !== 'recovery';
    const rows = records();
    const verb = cleaning ? 'Clean' : 'Recover';
    if (!rows.length) return ['<div class="proto-result"><div class="permission-illustration">插图</div><h4>No Notifications</h4></div>', cleaning ? primary('Clean Other', 'other') : ''];
    return [`<p>Newest first</p>${rows.map(index => `<div class="proto-row" data-record="${index}">
      <span class="proto-icon" aria-hidden="true">${apps[index][0]}</span><div class="proto-notification">
      ${cleaning ? button(messages[index], 'detail-' + index, 'sim-message') : '<strong>' + messages[index] + '</strong>'}
      ${summaries[index] ? '<small>' + summaries[index] + '</small>' : ''}
      <small>${apps[index]} · ${times[index]}</small></div>
      ${revealed === index ? primary(verb, 'one-' + index) : button('⋯', 'reveal-' + index)}</div>`).join('')}`, primary(`${verb} All (${rows.length})`, 'batch')];
  }
  const stage = (kind, title) => `<div class="proto-result"><div class="cleanup-motion motion-${kind}" aria-hidden="true"><span>${kind === 'done' ? '✓' : kind === 'scan' ? '⌕' : '✦'}</span></div><h4>${title}</h4></div>`;
  function render() {
    const cleanupDetail = page === 'detail';
    let overlay = '';
    let title, body, footer = '', right = '';
    if (page === 'home' || page === 'menu') {
      title = 'Notification Management';
      body = document.querySelector('#notification-management-cards').innerHTML;
    } else if (page === 'permission') {
      title = 'Notification access';
      body = '<h4>Allow notification access</h4><p>Turn on access in Android settings to manage notifications.</p><div class="permission-illustration">插图</div>';
      footer = button('Continue', 'settings', 'proto-action permission-continue');
    } else if (page === 'settings') {
      title = 'Notification access';
      const settingsApps = ['Android Auto', 'AudioMirroring', 'Google Play services', 'Cross-Device Services', 'EasyCleaner', 'FastClean', 'Galaxy Buds', 'Google', 'Android System Intelligence', 'Link to Windows', 'Modes and Routines', 'One UI Home'];
      body = `<div class="settings-preview" aria-hidden="true">${settingsApps.map((app, index) => `<div class="settings-row"><span class="settings-app-icon">${app[0]}</span><span>${app}</span><i class="settings-switch ${index === 0 || index === 11 ? 'is-on' : ''}"></i></div>`).join('')}</div>`;
      footer = `<div class="settings-sheet"><div class="settings-grant-row"><span class="settings-logo-placeholder">Logo</span><span class="settings-grant-copy"><strong class="settings-name-placeholder">App Name</strong><small>Allow</small></span><button type="button" class="settings-switch is-on" data-action="grant" aria-label="Allow notification access"></button></div><div class="settings-nav" aria-hidden="true"><span>Ⅲ</span><span>▢</span><span>❮</span></div></div>`;
    } else if (page === 'intro') {
      title = 'Notification Recovery';
      body = document.querySelector('#mg18-recovery-intro').innerHTML;
      footer = button('Next', 'choose', 'proto-action permission-continue');
    } else if (page === 'picker') {
      title = 'Choose apps';
      body = `<div class="proto-search"><input type="search" id="sim-search" aria-label="Search app" placeholder="Search app"><label><input type="checkbox" id="sim-all" ${selected.size === apps.length ? 'checked' : ''}> All</label></div><div id="sim-rows">${pickerRows('')}</div>`;
      footer = `<div class="proto-foot"><small>${selected.size} apps selected</small>${primary('Done', 'done', !selected.size)}</div>`;
    } else if (page === 'block') {
      title = 'Block List';
      body = '<p>Select Apps to block notifications</p>' + ['Block All Notifications', ...apps].map((name, index) => {
        const all = index === 0;
        const checked = all ? blockedApps.size === apps.length : blockedApps.has(name);
        return `<label class="block-row"><span class="block-icon" aria-hidden="true">${all ? '◈' : name[0]}</span><span><strong>${name}</strong>${all ? '<small>Turn on to hide notifications from all apps</small>' : ''}</span><input type="checkbox" role="switch" data-block-index="${index}" ${checked ? 'checked' : ''}></label>`;
      }).join('');
    } else if (page === 'scan') {
      title = 'Notification Cleanup';
      body = stage('scan', 'Scanning notifications…');
    } else if (page === 'cache' || page === 'source-app') {
      title = page === 'cache' ? 'Cache Cleaner' : apps[pending];
      body = page === 'cache' ? '<div class="proto-result"><h4>Cache Cleaner</h4><p>Scan for cache files to clean.</p></div>' : '<p>已打开来源 App（演示）。</p>';
      if (page === 'cache') footer = primary('Scan', 'cache-scan');
    } else if (page === 'cleanup' || page === 'recovery' || cleanupDetail) {
      title = page === 'recovery' ? 'Notification Recovery' : 'Notification Cleanup';
      right = page === 'recovery' ? button('Edit', 'choose') : '<button type="button" data-action="block" aria-label="打开屏蔽列表">⚙</button>';
      if (page === 'cleanup' && access.value !== 'on') {
        body = '<div class="proto-result"><div class="permission-illustration">插图</div><h4>Block and gather annoying notifications in one place!</h4></div>';
        footer = primary('Enable Now', 'enable');
      } else [body, footer] = list();
      if (cleanupDetail) {
        overlay = `<div class="detail-overlay"><div class="detail-sheet" role="dialog" aria-modal="true" aria-label="Notification details">
          <div class="detail-meta"><span class="proto-icon" aria-hidden="true">${apps[pending][0]}</span><strong>${apps[pending]}</strong><small>${times[pending]}</small><button type="button" data-action="back" aria-label="关闭详情">×</button></div>
          <h4>${messages[pending]}</h4>${summaries[pending] ? '<p>' + summaries[pending] + '</p>' : ''}
          <div class="proto-foot">${primary('Delete', 'delete', true)}${primary('Open', 'open')}</div></div></div>`;
      }
    } else {
      title = operation === 'cleanup' ? 'Notification Cleanup' : 'Notification Recovery';
      const restoring = operation === 'recovery';
      const status = page === 'working' ? (restoring ? 'Recovering…' : 'Cleaning…') : (page === 'complete' && !restoring ? 'Cleanup complete' : restoring ? 'Recovery successful' : 'Cleanup successful');
      body = `<div class="proto-result"><div class="proto-art"><strong>${page === 'working' ? '◌' : '✓'}</strong></div><h4>${status}</h4>${page === 'result' ? '<p>' + count + ' notification(s) ' + (restoring ? 'recovered' : 'cleaned') + '</p>' : ''}</div>`;
      if (!restoring && page !== 'result') body = stage(page === 'working' ? 'clean' : 'done', status);
      if (page === 'result') footer = primary('Done', 'result-done');
    }
    pageSelect.value = [...pageSelect.options].some(option => option.value === page)
      ? page : ({menu: 'home', entry: 'home', settings: 'permission', detail: 'cleanup', scan: 'cleanup'}[page] || operation || 'home');
    phone.classList.toggle('is-settings', page === 'settings');
    phone.classList.toggle('is-recovery-home', page === 'entry');
    if (page === 'entry') {
      const preview = document.querySelector('.notification-placement-grid .recovery-entry-preview').cloneNode(true);
      preview.removeAttribute('role');
      preview.removeAttribute('aria-label');
      const entry = preview.querySelector('.notification-entry');
      entry.outerHTML = button(entry.innerHTML, 'recovery-entry', 'notification-entry');
      phone.replaceChildren(preview);
      return;
    }
    phone.innerHTML = `<div class="proto-status"><span>12:00</span><span>Wi-Fi · 85%</span></div><div class="proto-head"><span>${page === 'home' ? '' : button('‹', 'back')}</span><b>${title}</b><span>${right}</span></div><div class="proto-body">${body}</div><div role="status" class="proto-toast">${notice}</div>${footer}${overlay}`;
    if (cleanupDetail) phone.querySelector('.detail-sheet button')?.focus();
    const all = phone.querySelector('#sim-all');
    if (all) all.indeterminate = selected.size > 0 && selected.size < apps.length;
  }
  function finish(ids) {
    operation = page;
    count = ids.length;
    if (page === 'cleanup') clean = clean.filter(index => !ids.includes(index));
    else recover = recover.filter(index => !ids.includes(index));
    go('working');
    timer = setTimeout(() => {
      go('complete');
      timer = setTimeout(() => go('result'), 600);
    }, 750);
  }
  function back() {
    if (page === 'picker') go(saved ? 'recovery' : 'intro');
    else if (page === 'permission' || page === 'settings') go(returnTo);
    else if (['detail', 'block', 'cache', 'source-app'].includes(page)) go('cleanup');
    else if (['working', 'complete', 'result'].includes(page)) go(operation);
    else if (page === 'intro' || page === 'recovery') go('menu');
    else if (page === 'menu') go('entry');
    else if (page === 'cleanup' && source === 'entry') go('entry');
    else go('home');
  }
  const reveal = index => { revealed = index; render(); };
  phone.addEventListener('click', event => {
    const act = event.target.closest('[data-action]')?.dataset.action;
    if (!act) return;
    if (act.endsWith('-entry')) {
      openManager();
    } else if (act === 'back') back();
    else if (act === 'settings') go('settings');
    else if (act === 'grant') {
      access.value = 'on';
      if (pending === 'scan') scan(); else go(pending);
    } else if (act === 'cleanup') {
      if (access.value === 'on') scan();
      else if (access.value === 'revoked') go('cleanup');
      else request('scan');
    } else if (act === 'enable') {
      pending = 'scan';
      returnTo = 'cleanup';
      go('settings');
    }
    else if (act === 'block') go('block');
    else if (act === 'recovery') request(saved ? 'recovery' : 'intro');
    else if (act === 'choose') { selected = new Set(saved || apps); go('picker'); }
    else if (act === 'done' && selected.size) { saved = new Set(selected); go('recovery'); }
    else if (act === 'done') { notice = 'No choice!'; phone.querySelector('[role="status"]').textContent = notice; }
    else if (act.startsWith('reveal-')) reveal(Number(act.split('-')[1]));
    else if (act.startsWith('one-') && page === 'recovery') finish([Number(act.split('-')[1])]);
    else if (act.startsWith('one-') || act === 'delete') {
      const index = act === 'delete' ? pending : Number(act.split('-')[1]);
      clean = clean.filter(item => item !== index);
      go('cleanup');
      notice = 'Clean Successful!';
      phone.querySelector('[role="status"]').textContent = notice;
    } else if (act.startsWith('detail-')) { pending = Number(act.split('-')[1]); go('detail'); }
    else if (act === 'batch') finish(records());
    else if (act === 'result-done') go(operation);
    else if (act === 'other') go('cache');
    else if (act === 'open') go('source-app');
    else if (act === 'cache-scan') phone.querySelector('[role="status"]').textContent = '已开始模拟缓存扫描。';
  });
  phone.addEventListener('input', event => {
    if (event.target.id === 'sim-search') phone.querySelector('#sim-rows').innerHTML = pickerRows(event.target.value);
  });
  phone.addEventListener('change', event => {
    if (event.target.dataset.blockIndex !== undefined) {
      const {blockIndex} = event.target.dataset;
      const app = apps[Number(blockIndex) - 1];
      if (!app) blockedApps = new Set(event.target.checked ? apps : []);
      else if (event.target.checked) blockedApps.add(app);
      else blockedApps.delete(app);
      render();
      phone.querySelector(`[data-block-index="${blockIndex}"]`)?.focus({preventScroll:true});
      return;
    }
    if (event.target.id === 'sim-all') selected = new Set(event.target.checked ? apps : []);
    else if (event.target.dataset.app !== undefined) {
      const app = apps[Number(event.target.dataset.app)];
      if (event.target.checked) selected.add(app);
      else selected.delete(app);
    } else return;
    const query = phone.querySelector('#sim-search').value;
    notice = '';
    render();
    phone.querySelector('#sim-search').value = query;
    phone.querySelector('#sim-rows').innerHTML = pickerRows(query);
  });
  let touch;
  phone.addEventListener('touchstart', event => {
    const row = event.target.closest('[data-record]');
    touch = row ? [event.changedTouches[0].clientX, event.changedTouches[0].clientY, Number(row.dataset.record)] : null;
  }, { passive: true });
  phone.addEventListener('touchend', event => {
    if (touch && touch[0] - event.changedTouches[0].clientX > 35 && Math.abs(touch[1] - event.changedTouches[0].clientY) < 35) reveal(touch[2]);
    touch = null;
  }, { passive: true });
  pageSelect.addEventListener('change', () => {
    const target = pageSelect.value;
    if (target === 'home') { openManager(); return; }
    if (target === 'permission') {
      pending = 'scan';
      returnTo = 'entry';
    }
    if (target === 'picker') selected = new Set(saved || apps);
    if (target === 'recovery' && !saved) saved = new Set(apps);
    if (target === 'cleanup' || target === 'recovery' || target === 'block') access.value = 'on';
    source = 'home';
    go(target);
  });
  toggle.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
    toggle.textContent = panel.hidden ? '展开' : '收起';
  });
  access.addEventListener('change', () => {
    if (page === 'cleanup' || page === 'detail' || page === 'scan') {
      if (access.value === 'on') scan(); else go('cleanup');
    } else openManager();
  });
  document.querySelector('#sim-reset').addEventListener('click', reset);
  reset();
})();
