// J&F Pizzeria — Interactive Call-In Order Ticket Builder, Tabbed Menu & Verified Google Hours
(() => {
  const ITEMS = {
    pie:      { label: 'Large Pepperoni Pie', palette: [[0.84, 0.18, 0.14], [0.95, 0.66, 0.18], [0.99, 0.94, 0.84]] },
    sicilian: { label: 'Sicilian Square Pie', palette: [[0.95, 0.62, 0.16], [0.80, 0.18, 0.14], [0.99, 0.92, 0.80]] },
    knots:    { label: 'Garlic Knots',        palette: [[0.96, 0.78, 0.34], [0.22, 0.62, 0.36], [1.00, 0.96, 0.88]] },
    vodka:    { label: 'Penne alla Vodka',    palette: [[0.94, 0.42, 0.24], [0.98, 0.78, 0.44], [0.99, 0.95, 0.88]] },
    meatball: { label: 'Meatball Parm Hero',  palette: [[0.80, 0.16, 0.14], [0.92, 0.56, 0.18], [0.98, 0.92, 0.82]] },
    wings:    { label: 'BBQ Wings & Fries',   palette: [[0.88, 0.34, 0.12], [0.96, 0.70, 0.20], [0.99, 0.92, 0.78]] }
  };

  const order = new Map();
  const listEl = document.getElementById('ticket-list');
  const countEl = document.getElementById('ticket-count');
  const clearBtn = document.getElementById('ticket-clear');
  const pickButtons = [...document.querySelectorAll('[data-pick]')];

  function renderTicket() {
    if (!listEl || !countEl) return;
    let total = 0;
    order.forEach((qty) => { total += qty; });
    countEl.textContent = `${total} ${total === 1 ? 'item' : 'items'}`;

    listEl.innerHTML = '';
    if (total === 0) {
      const li = document.createElement('li');
      li.className = 'ticket-empty';
      li.textContent = 'Tap items above to line up your call-in order before dialing 845-565-3430.';
      listEl.appendChild(li);
      return;
    }

    order.forEach((qty, key) => {
      const item = ITEMS[key];
      if (!item) return;
      const li = document.createElement('li');
      li.className = 'ticket-chip';
      const span = document.createElement('span');
      span.textContent = `${item.label} ×${qty}`;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.setAttribute('aria-label', `Remove ${item.label}`);
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        const next = (order.get(key) || 1) - 1;
        if (next <= 0) order.delete(key);
        else order.set(key, next);
        renderTicket();
      });
      li.append(span, rm);
      listEl.appendChild(li);
    });
  }

  pickButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.pick;
      if (!ITEMS[key]) return;
      order.set(key, (order.get(key) || 0) + 1);
      renderTicket();
      window.dispatchEvent(new CustomEvent('jf:burst', { detail: { palette: ITEMS[key].palette } }));
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      order.clear();
      renderTicket();
    });
  }

  // WAI-ARIA Menu Tabs
  const tabs = [...document.querySelectorAll('[role="tab"][data-wing]')];
  const panels = [...document.querySelectorAll('[role="tabpanel"][data-wing-panel]')];

  function activateWing(wingKey, focusTab) {
    tabs.forEach((tab) => {
      const active = tab.dataset.wing === wingKey;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.wingPanel !== wingKey;
    });
    const palette = wingKey === 'kitchen'
      ? [[0.94, 0.44, 0.22], [0.22, 0.62, 0.36], [0.99, 0.94, 0.84]]
      : [[0.84, 0.18, 0.14], [0.95, 0.66, 0.18], [0.99, 0.94, 0.84]];
    window.dispatchEvent(new CustomEvent('jf:burst', { detail: { palette } }));
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateWing(tab.dataset.wing, false));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = e.key === 'ArrowRight'
          ? (idx + 1) % tabs.length
          : (idx - 1 + tabs.length) % tabs.length;
        activateWing(tabs[next].dataset.wing, true);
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

  renderTicket();
})();
