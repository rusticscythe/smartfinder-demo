/* Retail-robot concept intro, language switch and guide button. */
(() => {
  const isZh = document.documentElement.lang.toLowerCase().startsWith('zh');
  const lang = isZh ? 'zh' : 'en';
  const otherHref = isZh ? '../index.html' : 'zh/index.html';

  const COPY = {
    en: {
      brand: 'Smart Finder',
      brandSub: 'Retail robotics concept',
      kicker: 'Concept demo',
      title: "See the store through the robot's eyes.",
      lede: "A spatial interface concept for a remotely operated retail robot. The store becomes a 3D map the robot can reason, navigate and act on — while customers explore, pick and get guided from anywhere.",
      steps: [
        ['01', 'Find & pin', 'Search the catalog, pin multiple products, and let the system plan the shortest pick route.'],
        ['02', "See the robot's view", "Switch to eye-level view to explore the store in first person — the view we would hand to the robot's remote operator."],
        ['03', 'Let the assistant help', 'Get nearby and complementary suggestions, then turn picks into a staff-ready task list.'],
      ],
      start: 'Start exploring',
      loading: 'Preparing the 3D store…',
      close: 'Close demo guide',
      open: 'Open demo guide',
      switchTitle: 'Switch to Chinese',
      switchLabel: '中文',
      gpsTitle: 'Mobile GPS',
      otherLangName: '中文',
      ctaNote: 'No sign-in · works on desktop and mobile',
      fine: 'Demo only · illustrative store, products and prices · not connected to live systems.',
      prepared: 'Prepared for the Lingyu Intelligent team · concept stage',
    },
    zh: {
      brand: 'Smart Finder',
      brandSub: '零售机器人概念演示',
      kicker: '概念演示',
      title: '透过机器人的眼睛看门店。',
      lede: '面向远程操作零售机器人的空间交互界面概念。门店变成机器人可理解、可导航、可执行任务的三维地图；顾客则可以随时随地逛店、选货并获得引导。',
      steps: [
        ['01', '查找与固定', '搜索商品目录，固定多个商品，系统自动规划最短取货路线。'],
        ['02', '机器人视角', '切换到第一视角在店内漫游，这就是我们计划提供给机器人远程操作员的画面。'],
        ['03', '让助手帮忙', '获取附近商品和搭配建议，并把所选商品整理成可供店员执行的任务清单。'],
      ],
      start: '开始体验',
      loading: '正在准备三维门店…',
      close: '关闭演示说明',
      open: '打开演示说明',
      switchTitle: '切换为英文',
      switchLabel: 'EN',
      gpsTitle: '手机 GPS',
      otherLangName: 'English',
      ctaNote: '无需登录 · 桌面和手机均可体验',
      fine: '仅作演示 · 门店、商品和价格为示意数据 · 未连接实际系统',
      prepared: '供灵御智能团队参考 · 概念阶段',
    },
  }[lang];

  const ICON_PIN = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;

  let intro = null;
  let startBtn = null;
  let closeBtn = null;
  let lastFocus = null;
  let ready = false;
  let readyTimer = null;

  function safeGet(key) {
    try { return sessionStorage.getItem(key); } catch { return null; }
  }
  function safeSet(key, value) {
    try { sessionStorage.setItem(key, value); } catch { /* private mode */ }
  }

  function isReady() {
    return !document.getElementById('loader');
  }

  function refreshReady() {
    if (ready || !isReady()) return;
    ready = true;
    if (startBtn) {
      startBtn.disabled = false;
      startBtn.textContent = COPY.start;
    }
    if (readyTimer) {
      clearInterval(readyTimer);
      readyTimer = null;
    }
  }

  function showIntro() {
    if (!intro) return;
    lastFocus = document.activeElement;
    intro.hidden = false;
    document.body.classList.add('sf-intro-open');
    refreshReady();
    if (startBtn && !startBtn.disabled) startBtn.focus({ preventScroll: true });
    else intro.focus({ preventScroll: true });
  }

  function hideIntro(markSeen = true) {
    if (!intro) return;
    intro.hidden = true;
    document.body.classList.remove('sf-intro-open');
    if (markSeen) safeSet('sf_demo_intro_seen', '1');
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus({ preventScroll: true });
    }
  }

  function injectChrome() {
    // Language switch in the app top bar.
    const topbar = document.getElementById('topbar');
    if (topbar && !document.getElementById('sfLangSwitch')) {
      const a = document.createElement('a');
      a.id = 'sfLangSwitch';
      a.href = otherHref;
      a.textContent = COPY.switchLabel;
      a.title = COPY.switchTitle;
      a.setAttribute('aria-label', COPY.switchTitle);
      topbar.appendChild(a);
    }

    // Guide button in the floating control column.
    const gpsBtn = document.getElementById('topGpsBtn');
    if (gpsBtn) {
      if (!gpsBtn.title) gpsBtn.title = COPY.gpsTitle;
      if (!gpsBtn.getAttribute('aria-label')) gpsBtn.setAttribute('aria-label', COPY.gpsTitle);
    }

    const fab = document.getElementById('fabCol');
    if (fab && !document.getElementById('sfGuideBtn')) {
      const b = document.createElement('button');
      b.id = 'sfGuideBtn';
      b.type = 'button';
      b.className = 'sf-guide-btn';
      b.textContent = '?';
      b.title = COPY.open;
      b.setAttribute('aria-label', COPY.open);
      b.addEventListener('click', showIntro);
      fab.appendChild(b);
    }
  }

  function injectIntro() {
    if (document.getElementById('sfDemoIntro')) return;
    intro = document.createElement('div');
    intro.id = 'sfDemoIntro';
    intro.className = 'sf-intro';
    intro.hidden = true;
    intro.setAttribute('role', 'dialog');
    intro.setAttribute('aria-modal', 'true');
    intro.setAttribute('aria-labelledby', 'sfIntroTitle');
    intro.setAttribute('aria-describedby', 'sfIntroLede');
    intro.setAttribute('tabindex', '-1');
    intro.innerHTML = `
      <div class="sf-intro-card" role="document">
        <div class="sf-intro-head">
          <div class="sf-intro-brand">
            <span class="sf-intro-mark" aria-hidden="true">${ICON_PIN}</span>
            <div>
              <div class="sf-intro-brandname">${COPY.brand}</div>
              <div class="sf-intro-brandsub">${COPY.brandSub}</div>
            </div>
          </div>
          <div class="sf-intro-actions">
            <a class="sf-intro-lang" href="${otherHref}" title="${COPY.switchTitle}">${COPY.otherLangName}</a>
            <button type="button" class="sf-intro-close" aria-label="${COPY.close}" title="${COPY.close}">✕</button>
          </div>
        </div>

        <div class="sf-kicker">${COPY.kicker}</div>
        <h2 class="sf-title" id="sfIntroTitle">${COPY.title}</h2>
        <p class="sf-lede" id="sfIntroLede">${COPY.lede}</p>

        <ol class="sf-steps">
          ${COPY.steps.map(([no, title, body]) => `
            <li class="sf-step">
              <span class="sf-step-no">${no}</span>
              <div>
                <h3>${title}</h3>
                <p>${body}</p>
              </div>
            </li>`).join('')}
        </ol>

        <div class="sf-intro-cta">
          <button type="button" class="sf-start" disabled>${COPY.loading}</button>
          <span class="sf-cta-note">${COPY.ctaNote}</span>
        </div>

        <div class="sf-fineprint">
          <span>${COPY.fine}</span>
          <span><b>${COPY.prepared}</b></span>
        </div>
      </div>`;
    document.body.appendChild(intro);

    startBtn = intro.querySelector('.sf-start');
    closeBtn = intro.querySelector('.sf-intro-close');

    startBtn.addEventListener('click', () => hideIntro(true));
    closeBtn.addEventListener('click', () => hideIntro(true));
    intro.addEventListener('click', (e) => {
      if (e.target === intro) hideIntro(true);
    });
    intro.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        hideIntro(true);
        return;
      }
      if (e.key !== 'Tab') return;
      const focusables = [...intro.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (document.activeElement === intro) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    // Poll for the app loader to disappear; then let the user in.
    refreshReady();
    if (!ready) {
      readyTimer = setInterval(refreshReady, 250);
    }
  }

  function boot() {
    injectIntro();
    injectChrome();
    if (!safeGet('sf_demo_intro_seen')) {
      showIntro();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
