// J&F Pizzeria — Integrated Menu Board + Sticky Carbon-Copy Guest Check #1973 & Verified Google Hours
(() => {
  const ITEMS = {
    cheese:   { label: 'Classic Cheese / Pep Pie', palette: [[0.84, 0.16, 0.13], [0.95, 0.64, 0.16], [0.99, 0.94, 0.84]] },
    sicilian: { label: 'Sicilian Square Pie',      palette: [[0.95, 0.60, 0.15], [0.80, 0.17, 0.13], [0.99, 0.92, 0.80]] },
    buffalo:  { label: 'Buffalo Chicken Pie',      palette: [[0.92, 0.34, 0.12], [0.97, 0.68, 0.18], [0.99, 0.94, 0.84]] },
    knots:    { label: 'Calzone / Garlic Knots',   palette: [[0.96, 0.76, 0.30], [0.20, 0.58, 0.34], [1.00, 0.96, 0.88]] },
    vodka:    { label: 'Penne alla Vodka',         palette: [[0.94, 0.40, 0.22], [0.98, 0.76, 0.40], [0.99, 0.95, 0.88]] },
    meatball: { label: 'Meatball Parm (Hero/Plate)', palette: [[0.80, 0.15, 0.13], [0.92, 0.54, 0.16], [0.98, 0.92, 0.82]] },
    wings:    { label: 'BBQ Wings & Fries',        palette: [[0.88, 0.32, 0.11], [0.96, 0.68, 0.18], [0.99, 0.92, 0.78]] },
    dinners:  { label: 'Italian Dinner / Hot Sub', palette: [[0.82, 0.18, 0.14], [0.22, 0.58, 0.34], [0.98, 0.92, 0.82]] }
  };

  const order = new Map();
  const listEl = document.getElementById('check-lines');
  const countEl = document.getElementById('check-count');
  const clearBtn = document.getElementById('check-clear');
  const addButtons = [...document.querySelectorAll('[data-add]')];

  function renderCheck() {
    if (!listEl || !countEl) return;
    let total = 0;
    order.forEach((qty) => { total += qty; });
    countEl.textContent = `${total} ${total === 1 ? 'item' : 'items'}`;

    listEl.innerHTML = '';
    if (total === 0) {
      const li = document.createElement('li');
      li.className = 'check-empty';
      li.textContent = 'Tap + Add on any menu line to write up your call-in counter ticket.';
      listEl.appendChild(li);
      return;
    }

    order.forEach((qty, key) => {
      const item = ITEMS[key];
      if (!item) return;
      const li = document.createElement('li');
      li.className = 'check-item';
      const label = document.createElement('span');
      label.textContent = `${qty}x ${item.label}`;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'check-rm';
      rm.setAttribute('aria-label', `Remove one ${item.label}`);
      rm.textContent = '−';
      rm.addEventListener('click', () => {
        const next = (order.get(key) || 1) - 1;
        if (next <= 0) order.delete(key);
        else order.set(key, next);
        renderCheck();
      });
      li.append(label, rm);
      listEl.appendChild(li);
    });
  }

  addButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.add;
      if (!ITEMS[key]) return;
      order.set(key, (order.get(key) || 0) + 1);
      renderCheck();
      window.dispatchEvent(new CustomEvent('jf:burst', { detail: { palette: ITEMS[key].palette } }));
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      order.clear();
      renderCheck();
    });
  }

  // WAI-ARIA Filter Tabs (All / Deck Oven / Kitchen)
  const tabs = [...document.querySelectorAll('[role="tab"][data-filter]')];
  const groups = [...document.querySelectorAll('[data-menu-group]')];

  function applyFilter(filterKey, focusTab) {
    tabs.forEach((tab) => {
      const active = tab.dataset.filter === filterKey;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    groups.forEach((group) => {
      group.hidden = filterKey !== 'all' && group.dataset.menuGroup !== filterKey;
    });
    const palette = filterKey === 'kitchen'
      ? [[0.94, 0.42, 0.22], [0.20, 0.58, 0.34], [0.99, 0.94, 0.84]]
      : [[0.84, 0.16, 0.13], [0.95, 0.64, 0.16], [0.99, 0.94, 0.84]];
    window.dispatchEvent(new CustomEvent('jf:burst', { detail: { palette } }));
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => applyFilter(tab.dataset.filter, false));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = e.key === 'ArrowRight'
          ? (idx + 1) % tabs.length
          : (idx - 1 + tabs.length) % tabs.length;
        applyFilter(tabs[next].dataset.filter, true);
      }
    });
  });

  // Live Newburgh, NY Hours Pill (Verified Google Maps: Mon-Thu 11-22, Fri-Sat 11-23, Sun Closed)
  const now = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23'
  }).formatToParts(new Date());
  const part = (t) => now.find((p) => p.type === t).value;
  const mins = +part('hour') * 60 + +part('minute');
  const day = part('weekday');
  const schedule = {
    Mon: [660, 1320],
    Tue: [660, 1320],
    Wed: [660, 1320],
    Thu: [660, 1320],
    Fri: [660, 1380],
    Sat: [660, 1380]
  };
  const hours = schedule[day];
  const isOpen = Boolean(hours && mins >= hours[0] && mins < hours[1]);

  const pill = document.getElementById('status-pill');
  const pillText = document.getElementById('status-text');
  if (pill && pillText) {
    pill.dataset.state = isOpen ? 'open' : 'closed';
    pillText.textContent = isOpen ? 'Open now' : 'Closed now';
  }

  renderCheck();
})();
