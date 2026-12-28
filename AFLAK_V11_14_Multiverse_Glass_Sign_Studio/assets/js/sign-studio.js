(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const panelRoot = $('academySignPanel');
  if (!panelRoot) return;
  const STORE = 'aflak_sign_studio_v1';
  const DATA_URL = 'https://raw.githubusercontent.com/AI4Bharat/sign-language.ai4bharat.org/master/data/all_videos.json';
  const STARTER = [
    { title:'Hello', id:'yBQA3coUjH0', source:'ISLRTC' },
    { title:'Good morning', id:'L37McuHckSI', source:'ISLRTC' },
    { title:'Thank you', id:'wK8amEJAK1Y', source:'ISLRTC' },
    { title:'Help', id:'0iE1wBnQ7JY', source:'ISLRTC' }
  ];
  const navNames = { home:'Orbit', missions:'Goals', reading:'Reading', library:'Library', ideas:'Academy', self:'Evolution' };
  let dictionary = null, activeSign = STARTER[0], practice = new Set(), activeMessage = '';
  try { practice = new Set(JSON.parse(localStorage.getItem(STORE) || '[]')); } catch { practice = new Set(); }
  function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  const tr = value => window.AFLAK_I18N?.translate?.(value) || value;
  function videoId(url) {
    try {
      const u = new URL(url);
      if (u.hostname === 'www.youtube.com' || u.hostname === 'youtube.com' || u.hostname === 'youtu.be') {
        if (u.pathname.startsWith('/embed/')) return u.pathname.split('/')[2];
        if (u.pathname === '/watch') return u.searchParams.get('v');
        if (u.hostname === 'youtu.be') return u.pathname.slice(1);
      }
    } catch {}
    return null;
  }
  function setVideo(item) {
    const id = item.id || videoId(item.URL || item.url);
    if (!id || !/^[a-zA-Z0-9_-]{6,20}$/.test(id)) return;
    activeSign = { title:item.title || item.Title || 'ISL sign', id, source:item.source || item.Source || 'ISLRTC' };
    $('signVideoTitle').textContent = `${activeSign.title} · Indian Sign Language`;
    $('signVideoSource').textContent = activeSign.source;
    $('signVideoFrame').src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`;
    $('signPractisedBtn').textContent = practice.has(id) ? 'Practised' : 'Mark practised';
  }
  function updatePractice() {
    $('signPracticeCount').textContent = `${practice.size} ${tr('practised')}`;
    $('signPractisedBtn').textContent = practice.has(activeSign.id) ? 'Practised' : 'Mark practised';
  }
  function openNav(view) {
    const button = document.querySelector(`[data-view="${view}"]`);
    if (button) button.click();
    activeMessage = `Opening ${navNames[view] || view}.`;
    $('communicationDisplay').textContent = activeMessage;
  }
  async function loadDictionary() {
    if (dictionary) return dictionary;
    const results = $('signSearchResults');
    results.textContent = tr('Loading sign dictionary…');
    try {
      const response = await fetch(DATA_URL, { cache:'force-cache' });
      if (!response.ok) throw new Error('Dictionary unavailable');
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('Unexpected dictionary format');
      dictionary = data.filter(item => item && typeof item.Title === 'string' && videoId(item.URL));
      return dictionary;
    } catch {
      results.textContent = tr('Search is unavailable offline. The starter ISL lessons above are ready.');
      throw new Error('ISL dictionary could not be loaded');
    }
  }
  function renderResults(items) {
    const results = $('signSearchResults');
    if (!items.length) { results.textContent = tr('No matching signs found.'); return; }
    results.innerHTML = items.slice(0,8).map(item => {
      const id = videoId(item.URL);
      return `<button type="button" data-result-id="${escapeHTML(id)}" data-result-title="${escapeHTML(item.Title)}" data-result-source="${escapeHTML(item.Source || 'ISL resource')}"><b>${escapeHTML(item.Title)}</b><small>${escapeHTML(item.Domain || 'ISL')} · ${escapeHTML(item.Source || 'ISL resource')}</small></button>`;
    }).join('');
    results.querySelectorAll('[data-result-id]').forEach(button => button.addEventListener('click', () => setVideo({ id:button.dataset.resultId, title:button.dataset.resultTitle, source:button.dataset.resultSource })));
  }
  async function searchSigns(term) {
    const query = String(term || '').trim().toLocaleLowerCase();
    if (!query) return;
    try {
      const all = await loadDictionary();
      const scored = all.map(item => {
        const title = item.Title.toLocaleLowerCase();
        const exact = title === query ? 100 : title.startsWith(query) ? 65 : title.includes(query) ? 35 : 0;
        const islrtc = item.Source === 'ISLRTC' ? 4 : 0;
        return { item, score:exact + islrtc };
      }).filter(x => x.score > 0).sort((a,b) => b.score-a.score).slice(0,8).map(x => x.item);
      renderResults(scored);
    } catch { /* The offline starter deck remains available. */ }
  }
  function setMode(mode) {
    panelRoot.querySelectorAll('[data-sign-mode]').forEach(button => {
      const selected = button.dataset.signMode === mode;
      button.classList.toggle('active', selected); button.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
    panelRoot.querySelectorAll('[data-sign-panel]').forEach(panel => {
      const selected = panel.dataset.signPanel === mode;
      panel.classList.toggle('active', selected); panel.hidden = !selected;
    });
  }
  panelRoot.querySelectorAll('[data-sign-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.signMode)));
  panelRoot.querySelectorAll('[data-sign-video]').forEach(button => button.addEventListener('click', () => setVideo({ id:button.dataset.signVideo, title:button.dataset.signTitle, source:'ISLRTC' })));
  $('signSearchForm').addEventListener('submit', event => { event.preventDefault(); searchSigns($('signSearchInput').value); });
  $('signPractisedBtn').addEventListener('click', () => {
    if (!activeSign?.id) return;
    if (practice.has(activeSign.id)) practice.delete(activeSign.id); else practice.add(activeSign.id);
    try { localStorage.setItem(STORE, JSON.stringify([...practice])); } catch {}
    updatePractice();
  });
  panelRoot.querySelectorAll('[data-comm-message]').forEach(button => button.addEventListener('click', () => {
    activeMessage = button.dataset.commMessage || '';
    $('communicationDisplay').textContent = tr(activeMessage.replace(/[.]$/, '')) + (activeMessage.endsWith('.') ? '.' : '');
    $('communicationDisplay').classList.add('is-active');
  }));
  $('communicationCustomForm').addEventListener('submit', event => {
    event.preventDefault();
    const value = $('communicationCustomInput').value.trim();
    if (!value) return;
    activeMessage = value;
    $('communicationDisplay').textContent = tr(value.replace(/[.]$/, '')) + (value.endsWith('.') ? '.' : '');
    $('communicationDisplay').classList.add('is-active');
  });
  $('communicationSpeakBtn').addEventListener('click', () => {
    if (!activeMessage || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(tr(activeMessage.replace(/[.]$/, '')));
    utterance.lang = window.AFLAK_I18N?.localeTag || document.documentElement.lang || 'en-IN';
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  });
  $('communicationClearBtn').addEventListener('click', () => { activeMessage=''; $('communicationCustomInput').value=''; $('communicationDisplay').textContent=tr('Choose a message to show.'); $('communicationDisplay').classList.remove('is-active'); });
  panelRoot.querySelectorAll('[data-sign-view]').forEach(button => button.addEventListener('click', () => openNav(button.dataset.signView)));
  function openStudio() {
    document.getElementById('mobileMorePanel')?.classList.remove('open');
    document.getElementById('mobileMorePanel')?.setAttribute('aria-hidden','true');
    document.getElementById('mobileMoreButton')?.setAttribute('aria-expanded','false');
    document.querySelector('[data-view="ideas"]')?.click();
    document.querySelector('[data-academy-tab="sign"]')?.click();
    setMode('learn');
  }
  $('signStudioBtn')?.addEventListener('click', openStudio);
  $('moreSignStudioBtn')?.addEventListener('click', openStudio);
  document.addEventListener('aflak:localechange', () => { updatePractice(); $('communicationDisplay').textContent = activeMessage ? (tr(activeMessage.replace(/[.]$/, '')) + (activeMessage.endsWith('.') ? '.' : '')) : tr('Choose a message to show.'); });
  updatePractice();
  setVideo(STARTER[0]);
})();
