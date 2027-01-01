// Tour: tabs recolour the stage, and dark mode swaps its two tones, as in the app.
// Without JavaScript every panel is shown one after another.
(() => {
  const stage = document.querySelector('.stage');
  const tabs = [...stage.querySelectorAll('[role="tab"]')];
  const panels = [...stage.querySelectorAll('.panel')];
  const mode = stage.querySelector('.mode');

  stage.classList.add('live');
  panels.forEach((panel) => {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `t-${panel.dataset.tab}`);
  });

  function select(tab, focus) {
    stage.dataset.tab = tab.dataset.tab;
    tabs.forEach((t) => {
      t.setAttribute('aria-selected', t === tab);
      t.tabIndex = t === tab ? 0 : -1;
    });
    panels.forEach((p) => { p.hidden = p.dataset.tab !== tab.dataset.tab; });
    if (focus) tab.focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const to = {
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select(tabs[to], true);
    });
  });

  mode.addEventListener('click', () => {
    const dark = stage.classList.toggle('dark');
    mode.setAttribute('aria-pressed', dark);
    stage.querySelectorAll('.phone img').forEach((img) => {
      img.src = dark ? img.dataset.dark : img.dataset.light;
    });
  });

  select(tabs[0]);
})();

// Motion: each block plays once when it scrolls into view. Nothing is hidden
// unless this runs, and it is skipped when the visitor prefers less motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('motion');

  function count(el) {
    const from = +el.dataset.from;
    const to = +el.dataset.to;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / 1100, 1);
      const eased = 1 - (1 - t) ** 3;
      el.textContent = (from + (to - from) * eased).toFixed(el.dataset.dp || 0);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const seen = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      seen.unobserve(target);
      target.classList.add('in');
      target.querySelectorAll('[data-to]').forEach(count);
    });
  }, { threshold: 0.25 });

  // On phones the hero screenshots start below the first screen, so they wait
  // until about half of them can be seen. Wider screens animate on load.
  const phones = document.querySelector('.hero-phones');
  if (matchMedia('(max-width: 960px)').matches) {
    phones.classList.add('watch');
    new IntersectionObserver(([entry], self) => {
      if (!entry.isIntersecting) return;
      self.disconnect();
      phones.classList.add('in');
    }, { threshold: 0.45 }).observe(phones);
  }

  document.querySelectorAll('.stage, .crop, .flow li, .tile, .steps li, footer').forEach((el) => {
    el.classList.add('watch');
    seen.observe(el);
  });
})();

// Real download total from GitHub, added up over every release.
// The badge stays hidden if GitHub cannot be reached.
(async () => {
  try {
    const res = await fetch('https://api.github.com/repos/hyklfaiq/LifeZen/releases?per_page=100');
    if (!res.ok) return;
    const total = (await res.json())
      .flatMap((release) => release.assets)
      .filter((file) => file.name.endsWith('.apk'))
      .reduce((sum, file) => sum + file.download_count, 0);
    if (total > 0) {
      const number = document.createElement('b');
      number.textContent = total.toLocaleString('en');
      document.getElementById('downloads').append(number, total === 1 ? ' download so far' : ' downloads so far');
    }
  } catch { /* offline or blocked */ }
})();
