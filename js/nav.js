/* Screens have their own address (#home, #mock, #practice ...) and Back moves between them. */
(() => {
  const openTab = window.switchTab;
  const $ = id => document.getElementById(id);
  const TABS = ['home', 'mock', 'practice', 'history', 'pass', 'profile'];
  let current = 'home';
  let wanted = location.hash.slice(1); // deep link, applied after login

  function show(tab) {
    const practice = tab === 'practice';
    openTab(practice ? 'mock' : tab);
    if (tab === 'mock' || practice) {
      window.goHome?.();
      $('tabMockTest').classList.toggle('practice-page', practice);
      const title = document.querySelector('#mock-home h2, #mock-home h1');
      if (title) title.textContent = practice ? '✏️ Practice Test शुरू करें' : '📝 अपना Mock Test शुरू करें';
    }
    document.querySelectorAll('#footerNav [data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    current = tab;
  }

  window.switchTab = tab => {
    if (tab === 'home' && wanted) { const w = wanted; wanted = ''; if (TABS.includes(w)) tab = w; }
    if (!TABS.includes(tab)) { // the quiz screen
      openTab(tab);
      history.pushState({ tab }, '', '#' + tab);
      return;
    }
    const changed = tab !== current;
    show(tab);
    if (history.state?.tab === 'quiz') history.replaceState({ tab }, '', '#' + tab);
    else if (changed) history.pushState({ tab }, '', '#' + tab);
  };

  const visible = e => !!e && e.getClientRects().length > 0;

  addEventListener('popstate', event => {
    if (!$('appContainer').classList.contains('active')) return;
    // Back first closes a popup, result or running test, and stays on the same page.
    const popup = ['googleProfileModal', 'editProfileModal', 'forgotPasswordModal', 'quiz-modal', 'mock-modal']
      .map($).find(e => e && !e.classList.contains('hidden'));
    const stay = () => history.pushState({ tab: current }, '', '#' + current);
    if (popup) { popup.classList.add('hidden'); return stay(); }
    if ($('subjectQuizResultOverlay')) { window.closeSubjectQuizResult(); return; }
    if (visible($('mock-exam'))) { window.saveAndExit(); return stay(); }
    if (visible($('mock-results')) || visible($('mock-library'))) { window.goHome(); return stay(); }
    if (visible($('tabQuiz'))) clearInterval(window.eval('typeof timerInterval !== "undefined" ? timerInterval : 0'));
    const tab = event.state?.tab;
    show(TABS.includes(tab) ? tab : 'home');
  });

  // Keep "home" underneath, so Back never leaves the app from a first-level page.
  history.replaceState({ tab: 'home' }, '', location.pathname + location.search + (wanted ? '' : '#home'));

  const btn = document.createElement('button');
  btn.className = 'nav-item'; btn.dataset.tab = 'practice';
  btn.innerHTML = '<span>✏️</span> Practice';
  btn.onclick = () => window.switchTab('practice');
  document.querySelector('#footerNav [data-tab="mock"]').after(btn);
})();
