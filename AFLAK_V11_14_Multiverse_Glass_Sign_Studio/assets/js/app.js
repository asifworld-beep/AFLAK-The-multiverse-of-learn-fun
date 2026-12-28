(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const KEY = 'asif_zaat_living_universe_v1';
    const OLD_KEY = 'astraea_living_universe_v1';
    const now = () => Date.now();
    const localDateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
    const todayKey = () => localDateKey(new Date());
    const ideas = [
        { cat: 'CREATIVE EXPERIMENT · 7 DAYS', title: 'What small invention would make an ordinary day feel extraordinary?', desc: 'Look for a repeated frustration in your daily life. Imagine three ways to remove it, then prototype the smallest one.', steps: ['Notice one problem you keep accepting.', 'Sketch three unusual solutions.', 'Test one tiny version this week.'] },
        { cat: 'LEARNING QUEST · 15 MINUTES', title: 'What could you understand today that once felt impossible?', desc: 'Choose one concept you have been avoiding. Find a beginner explanation, then teach it back in your own words.', steps: ['Choose one difficult concept.', 'Study one clear explanation for 15 minutes.', 'Explain it simply without looking.'] },
        { cat: 'OBSERVATION CHALLENGE · 3 DAYS', title: 'Find a pattern hiding in plain sight.', desc: 'For three days, notice one small behavior, process or object that people rarely question. Ask why it works that way.', steps: ['Write down one repeated pattern.', 'Ask five rounds of “why?”.', 'Suggest one way it could improve.'] },
        { cat: 'FUTURE BUILDER · 1 WEEK', title: 'Design a tool your future self would thank you for.', desc: 'Imagine a frictionless version of one part of your life. Draw the experience before thinking about the technology.', steps: ['Pick one recurring friction.', 'Sketch the ideal experience.', 'Build or simulate one tiny piece.'] },
        { cat: 'CURIOSITY EXPEDITION · TODAY', title: 'Follow one question further than you normally would.', desc: 'Pick a question that genuinely bothers or fascinates you. Spend 20 minutes following evidence, not just collecting opinions.', steps: ['Write the question clearly.', 'Find two independent explanations.', 'Record what changed your mind.'] }
    ];
    const inspiration = ['You do not need a perfect plan to begin. You need a next step small enough to take.', 'A page read today is a promise kept to the person you are becoming.', 'Consistency is not never missing a day. It is learning how to return.', 'Curiosity turns ordinary moments into open doors.', 'Make the next action smaller, not the dream.'];
    const seed = () => ({ calendarEvents: [], missions: [{ id: 'm-reading', title: 'Read 12 books', category: 'Reading', cadence: 'yearly', target: 12, unit: 'books', current: 0, reminder: '19:30', reminderEnabled: false, completed: false, created: now() }], books: [], readingMinutes: 0, pagesRead: 0, streak: 0, lastAction: '', light: 0, completedMilestones: [], reminderLog: {}, activeSession: null, ideaIndex: 0, ideaVault: [], audioPrefs: { voiceURI: '', rate: 1 }, audioBookmarks: {}, studioDraft: { name: 'My first creation', html: '<main class="hero">\n  <p class="eyebrow">AFLĀK CREATOR LAB</p>\n  <h1>Hello, universe. </h1>\n  <p>Change this page. Make it yours.</p>\n  <button id="helloBtn">Try me</button>\n</main>', css: 'body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 20% 20%,#d9f4ff,#101b3d 65%);font-family:system-ui;color:white}.hero{text-align:center;padding:35px 22px;border:1px solid #ffffff44;border-radius:24px;background:#ffffff12;box-shadow:0 25px 70px #0005;max-width:520px}.eyebrow{letter-spacing:.22em;font-size:11px;color:#aeeeff}h1{font-size:clamp(28px,6vw,48px);margin:10px 0}button{padding:12px 18px;border:0;border-radius:999px;background:#a9eaff;color:#09213a;font-weight:700;cursor:pointer}', js: "document.getElementById('helloBtn').addEventListener('click',()=>{document.querySelector('h1').textContent='You made this happen! '});" }, arenaBest: 0, knightSolved: 0, familyMembers: [{ id: 'profile-me', name: 'Me', role: 'Adult', created: now() }], activeProfileId: 'profile-me', familyCheckins: [], familyEvents: [], familyAgreements: [], familyPrivacySelection: { participantId: '', viewerId: '', manuallySelected: false }, self: { current: { discipline: 3, focus: 4, energy: 5, courage: 4 }, future: { discipline: 9, focus: 9, energy: 8, courage: 9 }, statement: "I am becoming someone who keeps promises to himself, acts with intention, and creates a life he is proud to inhabit." } });
    let state;
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY) || 'null');
        state = saved && Array.isArray(saved.missions) ? { ...seed(), ...saved } : seed();
    }
    catch {
        state = seed();
    }
    // Migrate older local saves into the transparent family-profile model.
    state.familyMembers = Array.isArray(state.familyMembers) && state.familyMembers.length ? state.familyMembers : [{ id: 'profile-me', name: 'Me', role: 'Adult', created: now() }];
    state.activeProfileId = state.activeProfileId || state.familyMembers[0].id;
    if (!state.familyMembers.some(member => member.id === state.activeProfileId)) state.activeProfileId = state.familyMembers[0].id;
    state.familyCheckins = Array.isArray(state.familyCheckins) ? state.familyCheckins : [];
    state.familyEvents = Array.isArray(state.familyEvents) ? state.familyEvents : [];
    state.calendarEvents = Array.isArray(state.calendarEvents) ? state.calendarEvents.filter(event => event && typeof event.id === 'string' && typeof event.title === 'string' && typeof event.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(event.date)) : [];
    state.familyAgreements = Array.isArray(state.familyAgreements) ? state.familyAgreements : [];
    state.familyPrivacySelection = state.familyPrivacySelection || { participantId: '', viewerId: '', manuallySelected: false };
    // Legacy one-sided shares are deliberately not grandfathered into mutual consent.
    state.missions.forEach(m => { if (!m.ownerId) m.ownerId = state.familyMembers[0].id; if (typeof m.shareWithFamily !== 'boolean') m.shareWithFamily = false; if (!Array.isArray(m.sharedWithIds)) { m.sharedWithIds = []; m.shareWithFamily = false; } });
    state.familyCheckins.forEach(c => { if (!Array.isArray(c.sharedWithIds)) { c.sharedWithIds = []; c.shared = false; } });
    state.familyEvents.forEach(e => { if (!Array.isArray(e.sharedWithIds)) e.sharedWithIds = []; });
    state.books = (state.books || []).map(b => ({ ...b, ownerId: b.ownerId || state.familyMembers[0].id }));
    let toastTimer = null, sessionTicker = null, reminderTicker = null, missionFilter = 'all', missionPage = 0, modalSubmit = null;
    const currentProfile = () => state.familyMembers.find(member => member.id === state.activeProfileId) || state.familyMembers[0];
    const profileName = id => state.familyMembers.find(member => member.id === id)?.name || 'A family member';
    const profileMissions = () => state.missions.filter(m => (m.ownerId || state.familyMembers[0].id) === state.activeProfileId);
    const approvedViewersFor = participantId => state.familyAgreements.filter(a => a.participantId === participantId && a.participantConsent === true && a.viewerConsent === true).map(a => a.viewerId);
    const hasMutualAgreement = (participantId, viewerId) => state.familyAgreements.some(a => a.participantId === participantId && a.viewerId === viewerId && a.participantConsent === true && a.viewerConsent === true);
    const isSharedMissionVisibleTo = (mission, viewerId) => !!mission?.shareWithFamily && Array.isArray(mission.sharedWithIds) && mission.sharedWithIds.includes(viewerId) && hasMutualAgreement(mission.ownerId || state.familyMembers[0].id, viewerId);
    const isSharedCheckinVisibleTo = (checkin, viewerId) => !!checkin?.shared && Array.isArray(checkin.sharedWithIds) && checkin.sharedWithIds.includes(viewerId) && hasMutualAgreement(checkin.profileId, viewerId);
    function logFamilyEvent(type, mission, message) {
        if (!mission?.shareWithFamily || !Array.isArray(mission.sharedWithIds) || !mission.sharedWithIds.length) return;
        state.familyEvents.unshift({ id: 'event-' + Math.random().toString(36).slice(2, 10), type, missionId: mission.id, goalTitle: mission.title, ownerId: mission.ownerId || state.activeProfileId, sharedWithIds: [...mission.sharedWithIds], message, created: now() });
        state.familyEvents = state.familyEvents.slice(0, 80);
    }
    function selectedFamilyPair() {
        const members = state.familyMembers;
        const manuallySelected = state.familyPrivacySelection?.manuallySelected === true;
        let participantId = state.familyPrivacySelection?.participantId;
        let viewerId = state.familyPrivacySelection?.viewerId;
        if (!manuallySelected || !members.some(m => m.id === participantId)) {
            participantId = (members.find(m => ['Child', 'Student'].includes(m.role)) || members.find(m => m.role !== 'Parent / Guardian') || members[0])?.id || '';
        }
        if (!manuallySelected || !members.some(m => m.id === viewerId) || viewerId === participantId) {
            viewerId = (members.find(m => m.role === 'Parent / Guardian' && m.id !== participantId) || members.find(m => m.id !== participantId))?.id || '';
        }
        state.familyPrivacySelection = { participantId, viewerId, manuallySelected };
        return { participantId, viewerId };
    }
    function getFamilyAgreement(participantId, viewerId, create = false) {
        let agreement = state.familyAgreements.find(a => a.participantId === participantId && a.viewerId === viewerId);
        if (!agreement && create && participantId && viewerId && participantId !== viewerId) {
            agreement = { id: 'agree-' + Math.random().toString(36).slice(2, 10), participantId, viewerId, participantConsent: false, viewerConsent: false, created: now(), updated: now() };
            state.familyAgreements.push(agreement);
        }
        return agreement;
    }
    function revokePairShares(participantId, viewerId) {
        state.missions.forEach(m => {
            if ((m.ownerId || state.familyMembers[0].id) !== participantId || !Array.isArray(m.sharedWithIds)) return;
            m.sharedWithIds = m.sharedWithIds.filter(id => id !== viewerId);
            if (!m.sharedWithIds.length) m.shareWithFamily = false;
        });
        state.familyCheckins.forEach(c => {
            if (c.profileId !== participantId || !Array.isArray(c.sharedWithIds)) return;
            c.sharedWithIds = c.sharedWithIds.filter(id => id !== viewerId);
            if (!c.sharedWithIds.length) c.shared = false;
        });
        state.familyEvents.forEach(e => { if (e.ownerId === participantId && Array.isArray(e.sharedWithIds)) e.sharedWithIds = e.sharedWithIds.filter(id => id !== viewerId); });
        state.familyEvents = state.familyEvents.filter(e => !Array.isArray(e.sharedWithIds) || e.sharedWithIds.length);
    }
    function renderFamilyPrivacy() {
        const participantSelect = $('familyConsentParticipant');
        const viewerSelect = $('familyConsentViewer');
        if (!participantSelect || !viewerSelect) return;
        const members = state.familyMembers;
        const pair = selectedFamilyPair();
        const participantOptions = members.map(m => `<option value="${escapeHTML(m.id)}" ${m.id === pair.participantId ? 'selected' : ''}>${escapeHTML(m.name)} · ${escapeHTML(m.role)}</option>`).join('');
        const viewerOptions = members.filter(m => m.id !== pair.participantId).map(m => `<option value="${escapeHTML(m.id)}" ${m.id === pair.viewerId ? 'selected' : ''}>${escapeHTML(m.name)} · ${escapeHTML(m.role)}</option>`).join('');
        participantSelect.innerHTML = participantOptions || '<option value="">Add a profile first</option>';
        viewerSelect.innerHTML = viewerOptions || '<option value="">Add another profile first</option>';
        participantSelect.disabled = members.length < 1;
        viewerSelect.disabled = members.length < 2;
        const agreement = getFamilyAgreement(pair.participantId, pair.viewerId, false);
        const participantOn = !!agreement?.participantConsent;
        const viewerOn = !!agreement?.viewerConsent;
        const participant = members.find(m => m.id === pair.participantId);
        const viewer = members.find(m => m.id === pair.viewerId);
        $('familyParticipantConsentStatus').textContent = participantOn ? 'Permission ON' : 'Permission OFF';
        $('familyViewerConsentStatus').textContent = viewerOn ? 'Permission ON' : 'Permission OFF';
        $('familyParticipantConsentStatus').classList.toggle('is-approved', participantOn);
        $('familyViewerConsentStatus').classList.toggle('is-approved', viewerOn);
        $('familyParticipantConsentHelp').textContent = participant ? `${participant.name} controls whether their selected goals and check-ins may be shared.` : 'Add a person profile to begin.';
        $('familyViewerConsentHelp').textContent = viewer ? `${viewer.name} controls whether they agree to receive this shared progress.` : 'Add a second profile to begin.';
        const participantButton = $('familyParticipantConsentBtn');
        const viewerButton = $('familyViewerConsentBtn');
        const canToggleParticipant = !!participant && !!viewer && state.activeProfileId === pair.participantId;
        const canToggleViewer = !!participant && !!viewer && state.activeProfileId === pair.viewerId;
        participantButton.disabled = !canToggleParticipant;
        viewerButton.disabled = !canToggleViewer;
        participantButton.textContent = canToggleParticipant ? (participantOn ? 'Turn my permission OFF' : 'I agree · turn ON') : (participant ? `Switch to ${participant.name}` : 'Add a profile');
        viewerButton.textContent = canToggleViewer ? (viewerOn ? 'Turn my permission OFF' : 'I agree · turn ON') : (viewer ? `Switch to ${viewer.name}` : 'Add a profile');
        const result = $('familyConsentResult');
        const mutual = participantOn && viewerOn;
        result.classList.toggle('is-active', mutual);
        result.textContent = mutual ? ` Both sides agree. ${participant.name}'s individually selected goals and check-ins may be shared with ${viewer.name}.` : 'Sharing is PAUSED. Both people must turn their own permission ON before anything is visible.';
        updateCheckinShareAvailability();
    }
    function updateCheckinShareAvailability() {
        const form = $('familyCheckinForm');
        if (!form) return;
        const profileId = $('familyCheckinProfile')?.value || state.activeProfileId;
        const approved = approvedViewersFor(profileId).length > 0 && profileId === state.activeProfileId;
        const checkbox = form.querySelector('input[name="share"]');
        if (checkbox) {
            checkbox.disabled = !approved;
            if (!approved) checkbox.checked = false;
        }
        const help = $('familyCheckinShareHelp');
        if (help) help.textContent = approved ? 'Mutual permission is active. You still decide whether this individual check-in is shared.' : 'No mutual permission is active for this profile. This check-in will stay private.';
    }
    const save = () => { try {
        localStorage.setItem(KEY, JSON.stringify(state));
        $('footerStatus').textContent = 'LOCAL JOURNEY · SAVED ON THIS DEVICE';
    }
    catch {
        $('footerStatus').textContent = 'LOCAL STORAGE UNAVAILABLE · TAP TO EXPORT';
    } };
    const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); }
    function closeMobileMore() { const panel = $('mobileMorePanel'), button = $('mobileMoreButton'); if (panel) {
        panel.classList.remove('open');
        panel.setAttribute('aria-hidden', 'true');
    } if (button)
        button.setAttribute('aria-expanded', 'false'); }
    function setView(name) { document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name)); document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === name)); const more = $('mobileMoreButton'); if (more)
        more.classList.toggle('active', name === 'self' || name === 'ideas' || name === 'family'); closeMobileMore(); if (name === 'library' && !libraryLoaded) {
        renderLibraryResults(starterBooks);
        searchDigitalLibrary('');
    } window.scrollTo({ top: 0, behavior: 'smooth' }); save(); }
    document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
    $('mobileMoreButton').addEventListener('click', () => { const panel = $('mobileMorePanel'), open = !panel.classList.contains('open'); panel.classList.toggle('open', open); panel.setAttribute('aria-hidden', String(!open)); $('mobileMoreButton').setAttribute('aria-expanded', String(open)); });
    $('mobileMoreClose').addEventListener('click', closeMobileMore);
    $('moreExportBackup').addEventListener('click', () => { $('footerStatus').click(); closeMobileMore(); });
    document.addEventListener('pointerdown', e => { if (!e.target.closest('#mobileMorePanel') && !e.target.closest('#mobileMoreButton'))
        closeMobileMore(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape')
        closeMobileMore(); });
    function currentBook() { return state.books.find(b => (b.ownerId || state.familyMembers[0].id) === state.activeProfileId && !b.done) || null; }
    function readingMission() { return profileMissions().find(m => m.category === 'Reading') || null; }
    function progress(m) { return Math.max(0, Math.min(100, m.target > 0 ? (m.current / m.target) * 100 : (m.completed ? 100 : 0))); }
    function touchAction() { const d = todayKey(); if (state.lastAction !== d) {
        state.streak = state.lastAction === new Date(Date.now() - 86400000).toLocaleDateString('en-CA') ? state.streak + 1 : 1;
        state.lastAction = d;
    } state.light = (state.light || 0) + 1; save(); }
    function updateClock() { const d = new Date(); const locale = window.AFLAK_I18N?.localeTag || 'en-IN'; const t = value => window.AFLAK_I18N?.translate(value) || value; $('clockTime').textContent = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(d); $('clockDate').textContent = (new Intl.DateTimeFormat(locale, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).format(d) + ' · ' + t('LOCAL')).toLocaleUpperCase(locale); $('todayChip').textContent = (t('TODAY') + ' · ' + new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short' }).format(d)).toLocaleUpperCase(locale); $('todayLine').textContent = new Intl.DateTimeFormat(locale, { weekday: 'long', month: 'long', day: 'numeric' }).format(d) + ' · ' + t('One meaningful step is enough.'); }
    function renderHome() { const ownedMissions = profileMissions(); const m = readingMission(); const count = m ? m.current : 0, target = m ? m.target : 12; const pct = target ? Math.min(100, count / target * 100) : 0; const locale = window.AFLAK_I18N?.localeTag || 'en-IN'; const t = value => window.AFLAK_I18N?.translate(value) || value; $('booksCount').textContent = `${new Intl.NumberFormat(locale).format(count)} ${t('OF')} ${new Intl.NumberFormat(locale).format(target)} ${t('BOOKS')}`.toLocaleUpperCase(locale); $('bookPercent').textContent = Math.round(pct) + '%'; $('bookProgressFill').style.width = pct + '%'; const b = currentBook(); $('readingSummary').textContent = b ? `You're exploring “${b.title}”. ${b.pagesRead} of ${b.pagesTotal} pages are behind you. Keep the story moving.` : t('Twelve books. One page at a time. Start with ten quiet minutes today.'); $('worldMissionCount').textContent = String(ownedMissions.filter(x => !x.completed).length).padStart(2, '0'); $('worldLight').textContent = (state.light || 0) + ' '; $('worldStreak').textContent = `${new Intl.NumberFormat(locale).format(state.streak || 0)} ${t('DAYS')}`.toLocaleUpperCase(locale); const idx = new Date().getDate() % inspiration.length; $('homeIdea').textContent = t(inspiration[idx]); const msgs = ['One promise. One clear step.', 'A small return still counts.', 'Move gently. Keep your direction.', 'Infinite possibilities. Begin with one.']; $('companionMessage').textContent = t(msgs[(new Date().getDate() + state.streak) % msgs.length]); $('companionTitle').textContent = t(state.streak > 2 ? 'You came back. That matters.' : 'One step at a time.'); }
    let calendarCursor = new Date();
    let calendarSelectedDate = localDateKey(new Date());
    const calendarTypes = ['Study', 'Work', 'Project', 'Personal'];
    function calendarEntries() {
        const profileId = state.activeProfileId;
        const saved = state.calendarEvents.filter(event => (event.ownerId || state.familyMembers[0].id) === profileId);
        const deadlines = profileMissions().filter(m => m.deadline && /^\d{4}-\d{2}-\d{2}$/.test(m.deadline)).map(m => ({
            id: 'mission-deadline-' + m.id, title: m.title, date: m.deadline, time: m.reminder || '', type: 'Milestone', details: 'Mission deadline', missionId: m.id, isMission: true
        }));
        return [...saved, ...deadlines];
    }
    function calendarDateLabel(dateKey, options = { weekday: 'long', day: 'numeric', month: 'long' }) {
        const parts = String(dateKey).split('-').map(Number);
        const date = new Date(parts[0], parts[1] - 1, parts[2]);
        return new Intl.DateTimeFormat(window.AFLAK_I18N?.localeTag || 'en-IN', options).format(date);
    }
    function setMissionPanel(panel) {
        const selected = panel === 'calendar' ? 'calendar' : 'resolutions';
        document.querySelectorAll('[data-mission-panel]').forEach(button => {
            const active = button.dataset.missionPanel === selected;
            button.classList.toggle('active', active);
            button.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        document.querySelectorAll('[data-mission-content]').forEach(content => {
            const active = content.dataset.missionContent === selected;
            content.hidden = !active;
            content.classList.toggle('is-active', active);
        });
        if (selected === 'calendar') renderCalendar();
    }
    function renderCalendar() {
        const grid = $('calendarGrid');
        if (!grid) return;
        const locale = window.AFLAK_I18N?.localeTag || 'en-IN';
        const year = calendarCursor.getFullYear(), month = calendarCursor.getMonth();
        const monthDate = new Date(year, month, 1);
        $('calendarMonthLabel').textContent = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(monthDate);
        const weekdayBase = new Date(2024, 0, 1); // Monday
        const weekdayLabels = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(weekdayBase.getFullYear(), weekdayBase.getMonth(), weekdayBase.getDate() + i)));
        $('calendarWeekdays').innerHTML = weekdayLabels.map(day => `<span>${escapeHTML(day)}</span>`).join('');
        const entries = calendarEntries();
        const monthEntries = entries.filter(event => { const parts = event.date.split('-').map(Number); return parts[0] === year && parts[1] === month + 1; });
        const firstOffset = (monthDate.getDay() + 6) % 7;
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const cells = [];
        for (let index = 0; index < 42; index++) {
            const day = index - firstOffset + 1;
            if (day < 1 || day > daysInMonth) { cells.push('<div class="calendar-day calendar-day-empty" aria-hidden="true"></div>'); continue; }
            const key = localDateKey(new Date(year, month, day));
            const items = monthEntries.filter(event => event.date === key);
            const types = [...new Set(items.map(item => String(item.type || 'Personal').toLowerCase()))].slice(0, 4);
            const classNames = ['calendar-day', key === localDateKey(new Date()) ? 'is-today' : '', key === calendarSelectedDate ? 'is-selected' : '', items.length ? 'has-events' : ''].filter(Boolean).join(' ');
            cells.push(`<button type="button" class="${classNames}" data-calendar-date="${key}" aria-label="${escapeHTML(calendarDateLabel(key))}${items.length ? `, ${items.length} events` : ''}" aria-pressed="${key === calendarSelectedDate ? 'true' : 'false'}"><span class="calendar-day-number">${day}</span><span class="calendar-event-dots">${types.map(type => `<i class="${escapeHTML(type)}"></i>`).join('')}</span>${items.length > types.length ? `<small>+${items.length - types.length}</small>` : ''}</button>`);
        }
        grid.innerHTML = cells.join('');
        grid.querySelectorAll('[data-calendar-date]').forEach(button => button.addEventListener('click', () => { calendarSelectedDate = button.dataset.calendarDate; renderCalendar(); }));
        $('calendarSelectedLabel').textContent = calendarDateLabel(calendarSelectedDate, { weekday: 'short', day: 'numeric', month: 'short' });
        const agendaItems = entries.filter(event => event.date === calendarSelectedDate).sort((a, b) => String(a.time || '99:99').localeCompare(String(b.time || '99:99')));
        const agenda = $('calendarAgenda');
        if (!agendaItems.length) {
            agenda.innerHTML = `<div class="calendar-empty"><span></span><b>Open space.</b><small>Add a study session, work block or project milestone when you need it.</small></div>`;
        } else {
            agenda.innerHTML = agendaItems.map(event => `<button type="button" class="calendar-agenda-item ${escapeHTML(String(event.type || 'personal').toLowerCase())}" data-calendar-event="${escapeHTML(event.id)}" data-mission-event="${event.isMission ? 'true' : 'false'}"><span class="agenda-event-meta"><i></i>${escapeHTML(event.type || 'Personal')} · ${escapeHTML(event.time || 'All day')}</span><b>${escapeHTML(event.title)}</b>${event.details ? `<small>${escapeHTML(event.details)}</small>` : ''}</button>`).join('');
            agenda.querySelectorAll('[data-calendar-event]').forEach(button => button.addEventListener('click', () => {
                if (button.dataset.missionEvent === 'true') { const id = button.dataset.calendarEvent.replace('mission-deadline-', ''); const mission = state.missions.find(item => item.id === id); if (mission) openMissionModal(mission); }
                else { const event = state.calendarEvents.find(item => item.id === button.dataset.calendarEvent); if (event) openCalendarEventModal(event); }
            }));
        }
        const monthCount = monthEntries.length;
        const upcoming = entries.filter(event => event.date >= localDateKey(new Date())).length;
        $('calendarYearSummary').textContent = `${monthCount} planned this month · ${upcoming} upcoming across your year.`;
    }
    function openCalendarEventModal(existing = null, date = calendarSelectedDate) {
        const event = existing || {};
        const types = calendarTypes.map(type => `<option value="${type}" ${event.type === type ? 'selected' : ''}>${type}</option>`).join('');
        const removeButton = existing ? '<button type="button" class="quiet-btn calendar-delete" id="deleteCalendarEventBtn">Remove event</button>' : '';
        openModal(`<div class="eyebrow">YOUR CALENDAR</div><h3>${existing ? 'Edit event' : 'Add to your calendar'}</h3><p class="sub">Give your time a clear purpose. Your event stays private on this device.</p><form><div class="form-grid"><div class="field full"><label for="calendarEventTitle">Event</label><input id="calendarEventTitle" name="title" required maxlength="90" placeholder="e.g. Biology revision" value="${escapeHTML(event.title || '')}"></div><div class="field"><label for="calendarEventType">Area</label><select id="calendarEventType" name="type">${types}</select></div><div class="field"><label for="calendarEventDate">Date</label><input id="calendarEventDate" name="date" type="date" required value="${escapeHTML(event.date || date)}"></div><div class="field"><label for="calendarEventTime">Time (optional)</label><input id="calendarEventTime" name="time" type="time" value="${escapeHTML(event.time || '')}"></div><div class="field full"><label for="calendarEventDetails">Note (optional)</label><textarea id="calendarEventDetails" name="details" rows="2" maxlength="240" placeholder="One useful detail…">${escapeHTML(event.details || '')}</textarea></div></div><div class="modal-actions">${removeButton}<button type="button" class="secondary-btn" data-cancel>Cancel</button><button class="primary-btn" type="submit">${existing ? 'Save event' : 'Add event'}</button></div></form>`, fd => {
            const title = String(fd.get('title') || '').trim();
            const dateValue = String(fd.get('date') || '');
            if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) return;
            const data = { title, date: dateValue, time: String(fd.get('time') || ''), type: calendarTypes.includes(fd.get('type')) ? fd.get('type') : 'Personal', details: String(fd.get('details') || '').trim(), ownerId: state.activeProfileId, updated: now() };
            if (existing) Object.assign(existing, data);
            else state.calendarEvents.unshift({ id: 'cal-' + Math.random().toString(36).slice(2, 10), ...data, created: now() });
            calendarSelectedDate = dateValue; const parts = dateValue.split('-').map(Number); calendarCursor = new Date(parts[0], parts[1]-1, 1);
            closeModal(); save(); renderCalendar(); toast(existing ? 'Calendar event updated' : 'Added to your calendar');
        });
        $('deleteCalendarEventBtn')?.addEventListener('click', () => {
            state.calendarEvents = state.calendarEvents.filter(item => item.id !== existing.id);
            closeModal(); save(); renderCalendar(); toast('Event removed from your calendar');
        });
    }

    function renderMissions() { const owned = profileMissions(); const annual = owned.filter(m => m.cadence === 'yearly'); const annualPct = annual.length ? Math.round(annual.reduce((sum, m) => sum + progress(m), 0) / annual.length) : 0; if ($('yearlyResolutionSummary')) $('yearlyResolutionSummary').textContent = annual.length ? `${annual.filter(m => m.completed).length} of ${annual.length} complete · ${annual.filter(m => !m.completed).length} in motion.` : 'Choose the outcomes that would make this year meaningful.'; if ($('yearlyResolutionPercent')) $('yearlyResolutionPercent').textContent = annualPct + '%'; if ($('yearlyResolutionFill')) $('yearlyResolutionFill').style.width = annualPct + '%'; const all = owned.filter(m => missionFilter === 'all' || m.cadence === missionFilter); if ($('missionOwnerTag')) $('missionOwnerTag').textContent = 'PROFILE · ' + currentProfile().name.toUpperCase(); $('missionCountChip').textContent = all.length + ' MISSIONS'; const pageSize = 4; const pages = Math.max(1, Math.ceil(all.length / pageSize)); missionPage = Math.min(missionPage, pages - 1); const shown = all.slice(missionPage * pageSize, (missionPage + 1) * pageSize); const list = $('missionList'); if (!shown.length) {
        list.innerHTML = '<div class="empty-state">No missions in this orbit yet.<br>Create one small promise and give it a place in your universe.</div>';
        return;
    } list.innerHTML = shown.map(m => { const p = progress(m); const icon = m.category === 'Reading' ? '▤' : m.category === 'Learning' ? '' : m.category === 'Health' ? '' : m.category === 'Creative' ? '' : '◎'; return `<article class="mission-row"><div class="mission-icon">${icon}</div><div class="mission-info"><b title="${escapeHTML(m.title)}">${escapeHTML(m.title)}</b><small>${escapeHTML(m.cadence.toUpperCase())} · ${escapeHTML(m.category.toUpperCase())}${m.deadline ? ' · DUE ' + escapeHTML(m.deadline) : ''}${m.reminderEnabled ? ' · ALERT ' + escapeHTML(m.reminder) : ''}</small><div class="mission-meter"><div class="progress-track"><div class="progress-fill" style="width:${p}%"></div></div><span>${m.current}/${m.target} ${escapeHTML(m.unit)}</span></div></div><div class="row-actions"><button class="tiny-btn" data-act="${m.completed ? 'reopen' : 'step'}" data-id="${m.id}" title="${m.completed ? 'Reopen mission' : 'Add progress'}">${m.completed ? '↶' : '＋'}</button><button class="tiny-btn" data-act="edit" data-id="${m.id}" title="Edit mission">⋯</button></div></article>`; }).join(''); list.querySelectorAll('[data-act]').forEach(btn => btn.addEventListener('click', () => { const m = state.missions.find(x => x.id === btn.dataset.id); if (!m)
        return; if (btn.dataset.act === 'step') {
        m.current = Math.min(m.target, m.current + 1);
        if (m.current >= m.target) {
            m.completed = true;
            logFamilyEvent('completed', m, 'completed a goal');
            celebrate('Mission completed. A new star joins your constellation.');
        }
        else {
            logFamilyEvent('progress', m, 'recorded progress on a goal');
            toast('Progress recorded · keep your promise alive');
        }
        touchAction();
        save();
        renderAll();
    }
    else if (btn.dataset.act === 'reopen') {
        m.completed = false;
        m.current = Math.min(m.current, Math.max(0, m.target - 1));
        logFamilyEvent('reopened', m, 'reopened a goal');
        save();
        renderAll();
        toast('Mission reopened · your path can continue');
    }
    else
        openMissionModal(m); })); $('reviewText').textContent = `${profileMissions().filter(m => m.completed).length} completed · ${profileMissions().filter(m => !m.completed).length} still in progress · review without judgment.`; if (all.length > pageSize) {
        $('reviewBtn').textContent = `Next missions ${missionPage + 1}/${pages} ↗`;
        $('reviewBtn').onclick = () => { missionPage = (missionPage + 1) % pages; renderMissions(); };
    }
    else {
        $('reviewBtn').textContent = 'Review progress ↗';
        $('reviewBtn').onclick = () => openReview();
    } }
    function renderReading() { const b = currentBook(); $('bookTitle').value = b ? b.title : 'Your next book'; $('pagesStat').textContent = b ? `${b.pagesRead} / ${b.pagesTotal} pages` : '0 / 0 pages'; $('minutesStat').textContent = (state.readingMinutes || 0) + ' min read'; $('pagesProgressFill').style.width = b && b.pagesTotal ? Math.min(100, b.pagesRead / b.pagesTotal * 100) + '%' : '0%'; $('readingNudge').textContent = b ? `Next: ${Math.max(0, b.pagesTotal - b.pagesRead)} pages to go in this book.` : 'Add a book to make this journey yours.'; if (!state.activeSession) {
        $('sessionLabel').textContent = 'READY WHEN YOU ARE';
        $('sessionTime').textContent = '10:00';
        $('sessionRing').style.setProperty('--session-progress', '0%');
        $('sessionStart').hidden = false;
        $('sessionPause').hidden = true;
        $('sessionFinish').hidden = true;
    }
    else
        updateSessionUI(); }
    function renderIdeas() { const idea = ideas[state.ideaIndex % ideas.length]; $('ideaCategory').textContent = idea.cat; $('ideaTitle').textContent = idea.title; $('ideaDescription').textContent = idea.desc; $('ideaSteps').innerHTML = idea.steps.map((s, i) => `<div class="idea-step"><i>${String(i + 1).padStart(2, '0')}</i>${escapeHTML(s)}</div>`).join(''); $('inspirationText').textContent = '“' + inspiration[(state.ideaIndex + new Date().getDate()) % inspiration.length] + '”'; renderIdeaVault(); }
    function renderIdeaVault() { state.ideaVault = Array.isArray(state.ideaVault) ? state.ideaVault : []; $('ideaVaultCount').textContent = state.ideaVault.length; if (!state.ideaVault.length) {
        $('ideaVaultList').innerHTML = '<div class="idea-vault-empty"><b>Your next big idea can start small.</b><small>Capture a thought before it disappears.</small></div>';
        return;
    } const statusLabel = { seed: 'SEED', exploring: 'EXPLORING', testing: 'TESTING', built: 'BUILT' }; $('ideaVaultList').innerHTML = state.ideaVault.slice(0, 12).map(item => `<article class="idea-vault-item"><div class="idea-vault-item-head"><b>${escapeHTML(item.title)}</b><span class="idea-status ${escapeHTML(item.status || 'seed')}">${statusLabel[item.status] || 'SEED'}</span></div><p>${escapeHTML(item.note || item.experiment || 'A thought waiting for its next step.')}</p><div class="idea-vault-item-meta">${escapeHTML(item.category || 'GENERAL')} · ${new Date(item.created || now()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div><div class="idea-vault-actions"><button data-vault-edit="${escapeHTML(item.id)}"> Edit</button><button data-vault-promote="${escapeHTML(item.id)}"> Make a mission</button><button data-vault-build="${escapeHTML(item.id)}"> Prototype</button><button data-vault-status="${escapeHTML(item.id)}">↗ Advance</button></div></article>`).join(''); $('ideaVaultList').querySelectorAll('[data-vault-edit]').forEach(b => b.addEventListener('click', () => openIdeaCapture(state.ideaVault.find(x => x.id === b.dataset.vaultEdit)))); $('ideaVaultList').querySelectorAll('[data-vault-promote]').forEach(b => b.addEventListener('click', () => promoteIdea(b.dataset.vaultPromote))); $('ideaVaultList').querySelectorAll('[data-vault-build]').forEach(b => b.addEventListener('click', () => prototypeIdea(b.dataset.vaultBuild))); $('ideaVaultList').querySelectorAll('[data-vault-status]').forEach(b => b.addEventListener('click', () => advanceIdea(b.dataset.vaultStatus))); }
    function openIdeaCapture(existing = null) { const item = existing || {}; openModal(`<h3>${existing ? 'Shape this idea' : 'Capture a creative spark'}</h3><div class="sub">Catch it while it is fresh. You can develop it later — not every idea needs to become a project.</div><form><div class="form-grid"><div class="field full"><label>Give the idea a name</label><input name="title" required maxlength="90" placeholder="A small idea with a big possibility…" value="${escapeHTML(item.title || '')}"></div><div class="field full"><label>What did you notice or imagine?</label><textarea name="note" rows="3" maxlength="500" placeholder="The problem, opportunity or curious thought…">${escapeHTML(item.note || '')}</textarea></div><div class="field"><label>Creative area</label><select name="category">${['General', 'Product', 'Technology', 'Design', 'Business', 'Writing', 'Science', 'Community', 'Personal'].map(x => `<option ${item.category === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div class="field"><label>Next tiny experiment</label><input name="experiment" maxlength="140" placeholder="What could you test this week?" value="${escapeHTML(item.experiment || '')}"></div></div><div class="modal-actions"><button type="button" class="secondary-btn" data-cancel>Cancel</button><button class="primary-btn">${existing ? 'Save idea' : 'Save to my Idea Vault'} </button></div></form>`, fd => { const title = String(fd.get('title') || '').trim(); if (!title)
        return; const data = { title, note: String(fd.get('note') || '').trim(), category: String(fd.get('category') || 'General'), experiment: String(fd.get('experiment') || '').trim(), updated: now() }; if (existing)
        Object.assign(existing, data);
    else
        state.ideaVault.unshift({ id: 'idea-' + Math.random().toString(36).slice(2, 9), ...data, status: 'seed', created: now() }); closeModal(); save(); renderIdeaVault(); toast(existing ? 'Idea updated' : 'Spark saved in your Idea Vault'); }); }
    function advanceIdea(id) { const item = state.ideaVault.find(x => x.id === id); if (!item)
        return; const order = ['seed', 'exploring', 'testing', 'built']; item.status = order[(order.indexOf(item.status || 'seed') + 1) % order.length]; item.updated = now(); save(); renderIdeaVault(); toast('Idea moved to ' + (item.status === 'built' ? 'Built' : item.status.charAt(0).toUpperCase() + item.status.slice(1))); }
    function promoteIdea(id) { const item = state.ideaVault.find(x => x.id === id); if (!item)
        return; state.missions.unshift({ id: 'm-' + Math.random().toString(36).slice(2, 10), title: item.title, category: 'Creative', cadence: 'weekly', target: 3, unit: 'steps', current: 0, reminder: '18:00', reminderEnabled: false, completed: false, created: now(), sourceIdeaId: item.id, notes: item.note || '', nextExperiment: item.experiment || '' }); item.status = 'testing'; item.updated = now(); save(); renderAll(); setView('missions'); toast('Your idea is now a weekly creative mission'); }
    function prototypeIdea(id) { const item = state.ideaVault.find(x => x.id === id); if (!item)
        return; const d = studioDraft(); d.name = item.title || 'Idea prototype'; save(); setAcademyTab('build'); toast('Build Lab opened for “' + item.title + '” · start with one small working piece'); }
    function setAcademyTab(tab) { const allowed = ['learn', 'build', 'idea', 'play', 'language', 'sign']; if (!allowed.includes(tab))
        tab = 'learn'; document.querySelectorAll('[data-academy-tab]').forEach(b => { const active = b.dataset.academyTab === tab; b.classList.toggle('active', active); b.setAttribute('aria-selected', active ? 'true' : 'false'); }); document.querySelectorAll('[data-academy-panel]').forEach(p => p.classList.toggle('active', p.dataset.academyPanel === tab)); if (tab === 'build') {
        renderStudio();
        runStudio();
    } if (tab === 'play') {
        new2048IfNeeded();
        render2048();
        renderKnightBoard();
    } }
    document.querySelectorAll('[data-academy-tab]').forEach(b => b.addEventListener('click', () => setAcademyTab(b.dataset.academyTab)));
    document.querySelectorAll('[data-go-academy]').forEach(b => b.addEventListener('click', () => setAcademyTab(b.dataset.goAcademy)));
    const studioTemplates = {
        landing: { name: 'Cosmic landing page', html: '<main class="hero">\n  <p class="eyebrow">MY FIRST PROJECT</p>\n  <h1>Hello, universe. </h1>\n  <p>I am learning to build things on the web.</p>\n  <button id="helloBtn">Try me</button>\n</main>', css: 'body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 20% 20%,#d9f4ff,#101b3d 65%);font-family:system-ui;color:white}.hero{text-align:center;padding:35px 22px;border:1px solid #ffffff44;border-radius:24px;background:#ffffff12;box-shadow:0 25px 70px #0005;max-width:520px}.eyebrow{letter-spacing:.22em;font-size:11px;color:#aeeeff}h1{font-size:clamp(28px,6vw,48px);margin:10px 0}button{padding:12px 18px;border:0;border-radius:999px;background:#a9eaff;color:#09213a;font-weight:700;cursor:pointer}', js: 'document.getElementById("helloBtn").addEventListener("click",()=>{document.querySelector("h1").textContent="You made this happen! "});' },
        quiz: { name: 'Mini quiz', html: '<main class="quiz">\n  <p class="tag">QUICK THINKING</p>\n  <h1>Which planet is known as the Red Planet?</h1>\n  <div class="choices"><button data-answer="wrong">Venus</button><button data-answer="right">Mars</button><button data-answer="wrong">Jupiter</button></div>\n  <p id="result">Choose an answer.</p>\n</main>', css: 'body{font-family:system-ui;background:linear-gradient(135deg,#111b39,#47305f);color:#f5f6ff;min-height:100vh;display:grid;place-items:center;margin:0}.quiz{width:min(90%,520px);padding:28px;border-radius:22px;background:#ffffff12;border:1px solid #ffffff33}.tag{color:#8de8ff;letter-spacing:.2em;font-size:11px}.choices{display:grid;gap:9px}.choices button{padding:12px;border:1px solid #ffffff44;border-radius:12px;background:#17244b;color:white;cursor:pointer}#result{color:#a9eaff}', js: 'document.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>{document.getElementById("result").textContent=b.dataset.answer==="right"?"Correct! Mars is the Red Planet. ":"Not quite. Try again!"}));' },
        clicker: { name: 'Star collector game', html: '<main class="game"><h1> Star Collector</h1><p>Click the star 10 times to power the galaxy.</p><button id="star"></button><h2 id="count">0 / 10</h2><p id="win"></p></main>', css: 'body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle,#35437b,#080d21 70%);font-family:system-ui;text-align:center;color:white}.game{padding:28px}.game button{font-size:42px;border:1px solid #ffffff44;border-radius:50%;width:110px;height:110px;background:#ffffff14;cursor:pointer;transition:transform .12s}.game button:active{transform:scale(.9)}', js: 'let count=0;document.getElementById("star").addEventListener("click",()=>{count++;document.getElementById("count").textContent=count+" / 10";if(count>=10)document.getElementById("win").textContent="Galaxy powered. You built this! "});' },
        portfolio: { name: 'Personal portfolio', html: '<main class="profile">\n  <div class="avatar"></div>\n  <p class="tag">HELLO, I AM</p>\n  <h1>Your Name</h1>\n  <p>I am a student, maker and curious human. I love learning and building useful things.</p>\n  <h2>Things I am exploring</h2><ul><li>Web design</li><li>Creative coding</li><li>New ideas</li></ul>\n</main>', css: 'body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0c1532;color:#eaf3ff;font-family:system-ui}.profile{max-width:490px;padding:28px;border:1px solid #9ddcff55;border-radius:22px;background:linear-gradient(145deg,#1b2d58,#17132f);box-shadow:0 20px 70px #0008}.avatar{width:48px;height:48px;display:grid;place-items:center;border-radius:50%;background:#9ceaff;color:#15244c}.tag{color:#9ceaff;letter-spacing:.2em;font-size:10px}h1{font-size:42px;margin:5px 0}li{margin:7px 0;color:#b8c8e8}', js: '' }
    };
    function studioDraft() { state.studioDraft = state.studioDraft || { ...studioTemplates.landing }; return state.studioDraft; }
    function renderStudio() { const d = studioDraft(); $('studioProjectName').value = d.name || 'My first creation'; $('studioHtml').value = d.html ?? ''; $('studioCss').value = d.css ?? ''; $('studioJs').value = d.js ?? ''; updateStudioTab('html'); }
    function updateStudioTab(tab) { document.querySelectorAll('[data-code-tab]').forEach(b => b.classList.toggle('active', b.dataset.codeTab === tab)); ['html', 'css', 'js'].forEach(k => { $('studio' + k[0].toUpperCase() + k.slice(1)).hidden = k !== tab; }); }
    document.querySelectorAll('[data-code-tab]').forEach(b => b.addEventListener('click', () => updateStudioTab(b.dataset.codeTab)));
    $('studioTemplate').addEventListener('change', () => loadStudioTemplate($('studioTemplate').value));
    function loadStudioTemplate(key) { const t = studioTemplates[key] || studioTemplates.landing; state.studioDraft = { name: t.name, html: t.html, css: t.css, js: t.js }; $('studioTemplate').value = key; renderStudio(); save(); toast('Starter loaded · make it yours'); }
    function captureStudioDraft() { const d = studioDraft(); d.name = $('studioProjectName').value.trim() || 'My creation'; d.html = $('studioHtml').value; d.css = $('studioCss').value; d.js = $('studioJs').value; save(); return d; }
    ['studioProjectName', 'studioHtml', 'studioCss', 'studioJs'].forEach(id => $(id).addEventListener('input', captureStudioDraft));
    function studioDocument() { const d = captureStudioDraft(); return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: https:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data: https:"><title>${escapeHTML(d.name)}</title><style>${d.css || ''}</style></head><body>${d.html || ''}<script>${String(d.js || '').replace(/<\/script/gi, '<\\/script')}<\/script></body></html>`; }
    function runStudio() { const d = captureStudioDraft(); $('studioPreview').srcdoc = studioDocument(); toast('Preview refreshed · ' + d.name); }
    $('studioRunBtn').addEventListener('click', runStudio);
    $('studioSaveBtn').addEventListener('click', () => { captureStudioDraft(); toast('Project draft saved on this device'); });
    $('studioDownloadBtn').addEventListener('click', () => { const d = captureStudioDraft(); const blob = new Blob([studioDocument()], { type: 'text/html' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = (d.name || 'aflak-project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1200); toast('Your project HTML is ready'); });
    $('studioResetBtn').addEventListener('click', () => loadStudioTemplate($('studioTemplate').value));
    $('studioMissionBtn').addEventListener('click', () => { const d = captureStudioDraft(); openMissionModal(null, { title: 'Build ' + d.name, category: 'Learning', cadence: 'weekly', target: 3, unit: 'build sessions', current: 0, reminder: '18:00', reminderEnabled: false }); });
    let board2048 = null, score2048 = 0, arenaOver = false;
    function new2048IfNeeded() { if (!board2048)
        new2048(); }
    function spawn2048() { const empty = []; for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4; c++)
            if (!board2048[r][c])
                empty.push([r, c]); if (!empty.length)
        return; const [r, c] = empty[Math.floor(Math.random() * empty.length)]; board2048[r][c] = Math.random() < .1 ? 4 : 2; }
    function new2048() { board2048 = Array.from({ length: 4 }, () => [0, 0, 0, 0]); score2048 = 0; arenaOver = false; spawn2048(); spawn2048(); render2048(); }
    function render2048() { if (!board2048)
        return; const host = $('game2048Board'); if (!host)
        return; host.innerHTML = board2048.flat().map(v => `<div class="game-2048-tile ${v ? 'filled v' + v : ''}">${v || ''}</div>`).join(''); $('game2048Score').textContent = score2048; $('game2048Best').textContent = state.arenaBest || 0; }
    function lineMove(line) { let a = line.filter(Boolean), gained = 0; for (let i = 0; i < a.length - 1; i++) {
        if (a[i] === a[i + 1]) {
            a[i] *= 2;
            gained += a[i];
            a.splice(i + 1, 1);
        }
    } while (a.length < 4)
        a.push(0); return { line: a, gained }; }
    function move2048(dir) { if (!board2048 || arenaOver)
        return; const before = JSON.stringify(board2048); let gained = 0; for (let i = 0; i < 4; i++) {
        let line = [];
        for (let j = 0; j < 4; j++)
            line.push(dir === 'left' || dir === 'right' ? board2048[i][j] : board2048[j][i]);
        if (dir === 'right' || dir === 'down')
            line.reverse();
        const moved = lineMove(line);
        line = moved.line;
        gained += moved.gained;
        if (dir === 'right' || dir === 'down')
            line.reverse();
        for (let j = 0; j < 4; j++) {
            if (dir === 'left' || dir === 'right')
                board2048[i][j] = line[j];
            else
                board2048[j][i] = line[j];
        }
    } if (before !== JSON.stringify(board2048)) {
        score2048 += gained;
        spawn2048();
        if (score2048 > (state.arenaBest || 0)) {
            state.arenaBest = score2048;
            save();
        }
        render2048();
        if (board2048.some(row => row.includes(2048))) {
            arenaOver = true;
            toast('2048 reached · strategy unlocked!');
        }
        else if (!canMove2048()) {
            arenaOver = true;
            toast('Board full · start a fresh strategy round');
        }
    } }
    function canMove2048() { for (let r = 0; r < 4; r++)
        for (let c = 0; c < 4; c++) {
            if (!board2048[r][c])
                return true;
            if (c < 3 && board2048[r][c] === board2048[r][c + 1])
                return true;
            if (r < 3 && board2048[r][c] === board2048[r + 1][c])
                return true;
        } return false; }
    $('game2048New').addEventListener('click', new2048);
    $('game2048Board').addEventListener('keydown', e => { const m = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }; if (m[e.key]) {
        e.preventDefault();
        move2048(m[e.key]);
    } });
    document.addEventListener('keydown', e => { if (!$('academyPlayPanel')?.classList.contains('active'))
        return; if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName))
        return; const m = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }; if (m[e.key] && $('game2048Board')) {
        e.preventDefault();
        move2048(m[e.key]);
    } });
    let touchStart = null;
    $('game2048Board').addEventListener('touchstart', e => { const t = e.changedTouches[0]; touchStart = [t.clientX, t.clientY]; }, { passive: true });
    $('game2048Board').addEventListener('touchend', e => { if (!touchStart)
        return; const t = e.changedTouches[0], dx = t.clientX - touchStart[0], dy = t.clientY - touchStart[1]; touchStart = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20)
        return; move2048(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); }, { passive: true });
    let knightPuzzleSolved = false;
    function renderKnightBoard() { const host = $('knightBoard'); if (!host)
        return; knightPuzzleSolved = false; const start = { r: 4, c: 3 }, target = { r: 3, c: 5 }; const legal = []; for (const [dr, dc] of [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]])
        legal.push([start.r + dr, start.c + dc]); host.innerHTML = ''; for (let r = 0; r < 8; r++)
        for (let c = 0; c < 8; c++) {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'knight-square ' + ((r + c) % 2 ? 'dark' : 'light');
            if (r === start.r && c === start.c) {
                b.classList.add('start');
                b.textContent = '';
            }
            if (r === target.r && c === target.c) {
                b.classList.add('target');
                b.textContent = '';
            }
            if (legal.some(([lr, lc]) => lr === r && lc === c))
                b.classList.add('legal');
            b.setAttribute('aria-label', String.fromCharCode(97 + c) + (8 - r));
            b.addEventListener('click', () => { if (r === target.r && c === target.c) {
                if (knightPuzzleSolved)
                    return;
                knightPuzzleSolved = true;
                host.querySelectorAll('button').forEach(x => x.disabled = true);
                state.knightSolved = (state.knightSolved || 0) + 1;
                save();
                $('knightFeedback').textContent = 'Beautiful move! d4 → f5 is a legal knight move. Try another round or practise the pattern.';
                $('knightSolvedCount').textContent = state.knightSolved;
                toast('Chess movement puzzle solved ');
            }
            else if (legal.some(([lr, lc]) => lr === r && lc === c)) {
                $('knightFeedback').textContent = 'That square is reachable by the knight. The highlighted target is f5 — can you spot it?';
            }
            else {
                $('knightFeedback').textContent = 'Not this time. Think two squares in one direction, then one square sideways.';
            } });
            host.appendChild(b);
        } $('knightSolvedCount').textContent = state.knightSolved || 0; }
    $('knightReset').addEventListener('click', () => { $('knightFeedback').textContent = 'A knight moves two squares one way and one square sideways. Try d4 → f5.'; renderKnightBoard(); });
    const traitMeta = [['discipline', ' Discipline', 'Keep the promises I make'], ['focus', ' Focus', 'Give attention to what matters'], ['energy', ' Vitality', 'Protect my body and energy'], ['courage', ' Courage', 'Act even when it feels difficult']];
    function updateSelfSummary() { const avg = Object.values(state.self.current).reduce((a, b) => a + b, 0) / 4; const future = Object.values(state.self.future).reduce((a, b) => a + b, 0) / 4; const gap = Math.max(0, Math.round((future - avg) * 10)); $('selfHeadline').textContent = avg >= future - 1 ? 'You are already practising your future.' : 'A stronger version is being built — one promise at a time.'; const completed = profileMissions().filter(m => m.completed).length; const active = profileMissions().filter(m => !m.completed).length; const focusAreas = [...new Set(profileMissions().filter(m => !m.completed).map(m => m.category))].slice(0, 3); $('selfNarrative').textContent = `Today: ${avg.toFixed(1)}/10 · Future vision: ${future.toFixed(1)}/10. ${completed} missions completed, ${active} still in progress${focusAreas.length ? `. Your active goals are focused on ${focusAreas.join(', ')}.` : '. Add a mission to give your growth direction.'} The ${gap}-point distance is a practice direction, not a prediction or a score of your worth.`; $('becomingStatement').textContent = state.self.statement || 'I am becoming someone who keeps promises to himself.'; }
    function renderSelf() { state.self = state.self || seed().self; for (const stage of ['current', 'future']) {
        const host = $(stage === 'current' ? 'currentTraits' : 'futureTraits');
        host.innerHTML = traitMeta.map(([key, label, hint]) => `<div class="trait"><div class="trait-top"><span>${label}</span><b>${state.self[stage][key]}/10</b></div><input type="range" min="0" max="10" step="1" value="${state.self[stage][key]}" data-stage="${stage}" data-trait="${key}" aria-label="${stage} ${label}"><div class="trait-hint">${hint}</div></div>`).join('');
    } updateSelfSummary(); }
    $('view-self').addEventListener('input', e => { const el = e.target; if (!el.matches('[data-stage][data-trait]'))
        return; state.self = state.self || seed().self; state.self[el.dataset.stage][el.dataset.trait] = Number(el.value); el.parentElement.querySelector('.trait-top b').textContent = el.value + '/10'; updateSelfSummary(); save(); });
    $('editBecoming').addEventListener('click', () => { openModal(`<h3>Write your becoming statement</h3><div class="sub">Describe the person you want your daily choices to shape. Make it yours, not perfect.</div><form><div class="field full"><label>My future-self statement</label><textarea name="statement" maxlength="280" rows="4">${escapeHTML(state.self?.statement || 'I am becoming someone who keeps promises to himself.')}</textarea></div><div class="modal-actions"><button type="button" class="secondary-btn" data-cancel>Cancel</button><button class="primary-btn">Save my vision </button></div></form>`, fd => { state.self = state.self || seed().self; state.self.statement = String(fd.get('statement') || '').trim() || 'I am becoming someone who keeps promises to himself.'; closeModal(); renderSelf(); save(); toast('Your becoming statement has been saved'); }); });
    function renderFamily() {
        if (!$('familyMemberGrid')) return;
        const members = state.familyMembers || [];
        const viewerId = state.activeProfileId;
        const sharedMissions = state.missions.filter(m => m.shareWithFamily && Array.isArray(m.sharedWithIds) && m.sharedWithIds.some(id => isSharedMissionVisibleTo(m, id) && (id === viewerId || (m.ownerId || state.familyMembers[0].id) === viewerId)));
        const sharedCheckins = state.familyCheckins.filter(c => c.shared && Array.isArray(c.sharedWithIds) && c.sharedWithIds.some(id => isSharedCheckinVisibleTo(c, id) && (id === viewerId || c.profileId === viewerId)));
        const active = currentProfile();
        const profileOptions = members.map(m => `<option value="${escapeHTML(m.id)}" ${m.id === state.activeProfileId ? 'selected' : ''}>${escapeHTML(m.name)} · ${escapeHTML(m.role)}</option>`).join('');
        $('familyActiveProfile').innerHTML = profileOptions;
        $('familyCheckinProfile').innerHTML = members.map(m => `<option value="${escapeHTML(m.id)}" ${m.id === state.activeProfileId ? 'selected' : ''}>${escapeHTML(m.name)}</option>`).join('');
        renderFamilyPrivacy();
        const done = sharedMissions.filter(m => m.completed).length;
        const weekStart = now() - 7 * 24 * 60 * 60 * 1000;
        const focusedMinutes = sharedCheckins.filter(c => c.created >= weekStart).reduce((sum, c) => sum + (Number(c.minutes) || 0), 0);
        $('familyStats').innerHTML = `<article class="family-stat"><span></span><small>PEOPLE</small><b>${members.length}</b></article><article class="family-stat"><span></span><small>SHARED GOALS</small><b>${sharedMissions.length}</b></article><article class="family-stat"><span></span><small>GOALS COMPLETED</small><b>${done}</b></article><article class="family-stat"><span></span><small>FOCUSED MIN · 7 DAYS</small><b>${focusedMinutes}</b></article>`;
        $('familyMemberGrid').innerHTML = members.map(member => {
            const goals = sharedMissions.filter(m => (m.ownerId || state.familyMembers[0].id) === member.id);
            const completed = goals.filter(m => m.completed).length;
            const pct = goals.length ? Math.round(goals.reduce((sum, m) => sum + progress(m), 0) / goals.length) : 0;
            const last = sharedCheckins.filter(c => c.profileId === member.id).sort((a, b) => b.created - a.created)[0];
            const activeClass = member.id === state.activeProfileId ? ' is-active' : '';
            const goalRows = goals.length ? goals.slice(0, 3).map(goal => `<div class="family-goal-row"><span>${escapeHTML(goal.title)}</span><b>${goal.current}/${goal.target} ${escapeHTML(goal.unit)}</b></div>`).join('') : '<div class="family-no-goals">No mutually approved goals shared with this profile</div>';
            return `<article class="family-member-card${activeClass}"><div class="family-avatar">${member.role === 'Child' ? '' : member.role === 'Student' ? '' : member.role === 'Parent / Guardian' ? '' : ''}</div><div class="family-member-main"><div class="family-member-title"><b>${escapeHTML(member.name)}</b><span>${escapeHTML(member.role)}</span></div><small>${goals.length} shared goals · ${completed} completed</small><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><div class="family-goal-list">${goalRows}</div><small>${last ? 'Last shared check-in ' + new Date(last.created).toLocaleDateString() : 'No shared check-in yet'}</small></div><button class="family-switch-btn" data-family-switch="${escapeHTML(member.id)}">${member.id === state.activeProfileId ? 'Active' : 'Switch'}</button></article>`;
        }).join('');
        const activity = [
            ...sharedCheckins.map(c => ({ created: c.created, icon: '', who: profileName(c.profileId), text: 'shared a check-in · ' + (c.mood || 'steady') + (c.minutes ? ' · ' + c.minutes + ' focused minutes' : '') + (c.note ? ' · ' + c.note : '') })),
            ...state.familyEvents.filter(e => state.missions.some(m => m.id === e.missionId && (e.sharedWithIds || []).some(id => isSharedMissionVisibleTo(m, id) && (id === viewerId || e.ownerId === viewerId)))).map(e => ({ created: e.created, icon: e.type === 'completed' ? '' : '', who: profileName(e.ownerId), text: e.message + (e.goalTitle ? ' · ' + e.goalTitle : '') }))
        ].sort((a, b) => b.created - a.created).slice(0, 14);
        $('familyActivityFeed').innerHTML = activity.length ? activity.map(item => `<article class="family-activity-item"><span>${item.icon}</span><div><b>${escapeHTML(item.who)}</b><p>${escapeHTML(item.text)}</p><small>${new Date(item.created).toLocaleString()}</small></div></article>`).join('') : '<div class="family-empty"><b>Your shared timeline starts here.</b><small>Only mutually approved goals and individually shared check-ins appear here.</small></div>';
        $('familyActiveProfile').setAttribute('aria-label', 'Active profile. Currently ' + active.name);
        updateCheckinShareAvailability();
    }
    $('familyActiveProfile').addEventListener('change', e => {
        state.activeProfileId = e.target.value; missionPage = 0; renderHome(); renderMissions(); renderReading(); renderSelf(); renderFamily(); save(); toast('Now viewing ' + currentProfile().name + '’s personal space');
    });
    $('familyMemberGrid').addEventListener('click', e => {
        const button = e.target.closest('[data-family-switch]'); if (!button) return;
        state.activeProfileId = button.dataset.familySwitch; missionPage = 0; renderHome(); renderMissions(); renderReading(); renderSelf(); renderFamily(); save(); toast('Switched to ' + currentProfile().name + '’s profile');
    });
    $('familyConsentParticipant').addEventListener('change', e => { state.familyPrivacySelection.participantId = e.target.value; state.familyPrivacySelection.manuallySelected = true; if (state.familyPrivacySelection.viewerId === e.target.value) state.familyPrivacySelection.viewerId = state.familyMembers.find(m => m.id !== e.target.value)?.id || ''; renderFamilyPrivacy(); save(); });
    $('familyConsentViewer').addEventListener('change', e => { state.familyPrivacySelection.viewerId = e.target.value; state.familyPrivacySelection.manuallySelected = true; renderFamilyPrivacy(); save(); });
    $('familyParticipantConsentBtn').addEventListener('click', () => {
        const { participantId, viewerId } = selectedFamilyPair();
        if (!participantId || !viewerId || state.activeProfileId !== participantId) { toast('Switch to the person’s own profile to change their permission.'); return; }
        const agreement = getFamilyAgreement(participantId, viewerId, true);
        agreement.participantConsent = !agreement.participantConsent; agreement.updated = now();
        if (!agreement.participantConsent) revokePairShares(participantId, viewerId);
        save(); renderFamily(); toast(agreement.participantConsent ? 'Your sharing permission is ON. The other person must also agree.' : 'Your permission is OFF. Shared items for this pair are removed.');
    });
    $('familyViewerConsentBtn').addEventListener('click', () => {
        const { participantId, viewerId } = selectedFamilyPair();
        if (!participantId || !viewerId || state.activeProfileId !== viewerId) { toast('Switch to the family viewer’s own profile to change their permission.'); return; }
        const agreement = getFamilyAgreement(participantId, viewerId, true);
        agreement.viewerConsent = !agreement.viewerConsent; agreement.updated = now();
        if (!agreement.viewerConsent) revokePairShares(participantId, viewerId);
        save(); renderFamily(); toast(agreement.viewerConsent ? 'Your viewing permission is ON. The other person must also agree.' : 'Your permission is OFF. Shared items for this pair are removed.');
    });
    $('familyCheckinProfile').addEventListener('change', updateCheckinShareAvailability);
    $('addFamilyMemberBtn').addEventListener('click', () => openModal(`<h3>Add someone to your constellation</h3><div class="sub">Create a local profile for a family member or learner. Use a display name; no birth date or contact details are needed.</div><form><div class="form-grid"><div class="field full"><label>Display name</label><input name="name" required maxlength="36" placeholder="e.g. Samira"></div><div class="field full"><label>Profile type</label><select name="role"><option>Parent / Guardian</option><option>Child</option><option>Student</option><option>Adult</option></select></div></div><div class="family-form-privacy">Profiles are stored on this device. Anyone who can unlock this browser may be able to switch profiles.</div><div class="modal-actions"><button type="button" class="secondary-btn" data-cancel>Cancel</button><button class="primary-btn">Add profile</button></div></form>`, fd => {
        const name = String(fd.get('name') || '').trim(); if (!name) return;
        const member = { id: 'profile-' + Math.random().toString(36).slice(2, 10), name, role: String(fd.get('role') || 'Adult'), created: now() };
        state.familyMembers.push(member); state.activeProfileId = member.id; closeModal(); renderAll(); toast(name + ' has joined this device’s constellation');
    }));
    $('familyCheckinForm').addEventListener('submit', e => {
        e.preventDefault(); const fd = new FormData(e.currentTarget); const profileId = String(fd.get('profile') || state.activeProfileId);
        if (profileId !== state.activeProfileId) { toast('Switch to that person’s profile before recording their check-in.'); return; }
        const approvedViewers = approvedViewersFor(profileId);
        const shared = fd.get('share') === 'on' && approvedViewers.length > 0;
        const checkin = { id: 'checkin-' + Math.random().toString(36).slice(2, 10), profileId, mood: String(fd.get('mood') || 'steady'), minutes: Math.max(0, Math.min(1440, Number(fd.get('minutes')) || 0)), note: String(fd.get('note') || '').trim(), shared, sharedWithIds: shared ? approvedViewers : [], created: now() };
        state.familyCheckins.unshift(checkin); state.familyCheckins = state.familyCheckins.slice(0, 300); save(); renderFamily(); e.currentTarget.reset(); $('familyCheckinProfile').value = state.activeProfileId; updateCheckinShareAvailability(); toast(checkin.shared ? 'Check-in shared with mutually approved viewers' : 'Private check-in saved on this device');
    });
    function exportFamilyUpdate() {
        const relevantPairs = state.familyAgreements.filter(a => a.participantId === state.activeProfileId || a.viewerId === state.activeProfileId);
        const activePairs = relevantPairs.filter(a => a.participantConsent && a.viewerConsent);
        const allowedIds = new Set(relevantPairs.flatMap(a => [a.participantId, a.viewerId]));
        const missions = state.missions.filter(m => m.shareWithFamily && (m.sharedWithIds || []).some(id => activePairs.some(a => a.participantId === (m.ownerId || state.familyMembers[0].id) && a.viewerId === id)));
        const familyCheckins = state.familyCheckins.filter(c => c.shared && (c.sharedWithIds || []).some(id => activePairs.some(a => a.participantId === c.profileId && a.viewerId === id)));
        const missionIds = new Set(missions.map(m => m.id));
        const familyEvents = state.familyEvents.filter(e => missionIds.has(e.missionId) && (e.sharedWithIds || []).some(id => activePairs.some(a => a.participantId === e.ownerId && a.viewerId === id)));
        const payload = { app: 'AFLAK_FAMILY_UPDATE', version: 2, exportedAt: now(), familyMembers: state.familyMembers.filter(m => allowedIds.has(m.id)), activeProfileId: state.activeProfileId, familyAgreements: relevantPairs, missions, familyCheckins, familyEvents };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'aflak-mutually-approved-update-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1200); toast('Only mutually approved items exported');
    }
    $('exportFamilyUpdateBtn').addEventListener('click', exportFamilyUpdate);
    $('importFamilyUpdateBtn').addEventListener('click', () => $('familyImportFile').click());
    $('familyImportFile').addEventListener('change', async e => {
        const file = e.target.files?.[0]; if (!file) return;
        try {
            const data = JSON.parse(await file.text()); if (data.app !== 'AFLAK_FAMILY_UPDATE' || !Array.isArray(data.familyMembers) || !Array.isArray(data.missions)) throw new Error('This is not an AFLĀK family update.');
            const merge = (target, incoming) => { const ids = new Set(target.map(x => x.id)); incoming.forEach(item => { if (!ids.has(item.id)) target.push(item); }); };
            merge(state.familyMembers, data.familyMembers);
            (data.familyAgreements || []).forEach(incoming => {
                const existing = state.familyAgreements.find(a => a.id === incoming.id || (a.participantId === incoming.participantId && a.viewerId === incoming.viewerId));
                if (existing) Object.assign(existing, incoming); else state.familyAgreements.push(incoming);
                if (incoming.participantConsent !== true || incoming.viewerConsent !== true) revokePairShares(incoming.participantId, incoming.viewerId);
            });
            merge(state.missions, data.missions.map(m => ({ ...m, shareWithFamily: m.shareWithFamily === true, sharedWithIds: Array.isArray(m.sharedWithIds) ? m.sharedWithIds : [] })));
            merge(state.familyCheckins, (data.familyCheckins || []).map(c => ({ ...c, shared: c.shared === true, sharedWithIds: Array.isArray(c.sharedWithIds) ? c.sharedWithIds : [] })));
            merge(state.familyEvents, (data.familyEvents || []).map(e => ({ ...e, sharedWithIds: Array.isArray(e.sharedWithIds) ? e.sharedWithIds : [] })));
            renderAll(); toast('Family update imported. Any included opt-out has been applied.');
        } catch (err) { toast(err.message || 'Could not import that family update'); }
        e.target.value = '';
    });

    function renderAll() { updateClock(); renderHome(); renderMissions(); renderCalendar(); renderReading(); renderIdeas(); renderSelf(); renderFamily(); save(); }
    function openModal(html, submit) { $('modal').innerHTML = html; $('modalBackdrop').classList.add('open'); modalSubmit = submit; $('modal').querySelector('[data-cancel]')?.addEventListener('click', closeModal); $('modal').querySelector('form')?.addEventListener('submit', e => { e.preventDefault(); if (modalSubmit)
        modalSubmit(new FormData(e.target)); }); }
    function closeModal() { $('modalBackdrop').classList.remove('open'); modalSubmit = null; }
    $('modalBackdrop').addEventListener('click', e => { if (e.target === $('modalBackdrop'))
        closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape')
        closeModal(); });
    function openMissionModal(existing = null, prefill = null) {
        const m = existing || prefill || {};
        const ownerId = m.ownerId || state.activeProfileId;
        const ownerOptions = state.familyMembers.map(member => `<option value="${escapeHTML(member.id)}" ${ownerId === member.id ? 'selected' : ''}>${escapeHTML(member.name)} · ${escapeHTML(member.role)}</option>`).join('');
        const approvedViewerIds = approvedViewersFor(ownerId);
        const initialSharedIds = existing && Array.isArray(existing.sharedWithIds) ? existing.sharedWithIds : approvedViewerIds;
        openModal(`<h3>${existing ? 'Shape your mission' : 'Plant a new mission'}</h3><div class="sub">Your yearly resolutions are the North Star. Give this mission a clear target, choose its daily-to-yearly rhythm, and only share it after mutual family permission is active.</div><form><div class="form-grid"><div class="field full"><label>Mission</label><input name="title" required maxlength="100" placeholder="e.g. Learn conversational Spanish" value="${escapeHTML(m.title || '')}"></div><div class="field"><label>Owner · active profile</label><select name="ownerId" disabled>${ownerOptions}</select></div><div class="field"><label>Category</label><select name="category">${['Personal', 'Reading', 'Learning', 'Health', 'Creative', 'Career', 'Relationships'].map(x => `<option ${m.category === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div class="field"><label>Time horizon</label><select name="cadence">${['daily', 'weekly', 'monthly', 'quarterly', 'yearly'].map(x => `<option value="${x}" ${m.cadence === x ? 'selected' : ''}>${x[0].toUpperCase() + x.slice(1)}</option>`).join('')}</select></div><div class="field"><label>Target</label><input name="target" type="number" min="1" max="100000" required value="${m.target || 1}"></div><div class="field"><label>Unit</label><input name="unit" maxlength="20" value="${escapeHTML(m.unit || 'sessions')}" placeholder="pages, hours, books..."></div><div class="field"><label>Target date (optional)</label><input name="deadline" type="date" value="${m.deadline || ''}"></div><div class="field"><label>Reminder time</label><input name="reminder" type="time" value="${m.reminder || '19:30'}"></div><div class="field"><label>Reminder</label><label class="checkline"><input type="checkbox" name="reminderEnabled" ${m.reminderEnabled ? 'checked' : ''}> Send a gentle nudge</label></div><div class="field full"><label class="checkline"><input type="checkbox" name="shareWithFamily" ${m.shareWithFamily ? 'checked' : ''} ${approvedViewerIds.length ? '' : 'disabled'}> Share this goal and its progress with mutually approved family viewers</label><small class="field-help">${approvedViewerIds.length ? 'Both profile permissions are ON. This goal still needs its own sharing choice.' : 'Sharing is unavailable until the person and family viewer both opt in under Family → Privacy & sharing.'}</small></div></div><div class="modal-actions"><button type="button" class="secondary-btn" data-cancel>Cancel</button><button class="primary-btn" type="submit">${existing ? 'Save changes' : 'Create mission'}</button></div></form>`, fd => {
            const title = String(fd.get('title') || '').trim(); if (!title) return;
            const ownerIdForMission = String(fd.get('ownerId') || state.activeProfileId);
            if (ownerIdForMission !== state.activeProfileId) { toast('Switch to that person’s own profile before creating or editing their mission.'); return; }
            const viewerIdsForMission = approvedViewersFor(ownerIdForMission);
            const wantsToShare = fd.get('shareWithFamily') === 'on';
            if (wantsToShare && !viewerIdsForMission.length) { toast('This mission stays private until both people approve sharing.'); return; }
            const data = { title, ownerId: ownerIdForMission, category: fd.get('category'), cadence: fd.get('cadence'), target: Math.max(1, Number(fd.get('target')) || 1), unit: String(fd.get('unit') || 'steps').trim() || 'steps', reminder: fd.get('reminder') || '19:30', deadline: fd.get('deadline') || '', reminderEnabled: fd.get('reminderEnabled') === 'on', shareWithFamily: wantsToShare && viewerIdsForMission.length > 0, sharedWithIds: wantsToShare ? viewerIdsForMission : [] };
            state.activeProfileId = data.ownerId;
            if (existing) {
                const wasShared = !!existing.shareWithFamily;
                // Editing a shared goal refreshes the item-level share decision and its timeline.
                state.familyEvents = state.familyEvents.filter(e => e.missionId !== existing.id);
                Object.assign(existing, data);
                if (data.shareWithFamily) logFamilyEvent(wasShared ? 'updated' : 'shared', existing, wasShared ? 'updated a shared goal' : 'shared a goal with family');
            } else {
                const created = { id: 'm-' + Math.random().toString(36).slice(2, 10), ...data, current: 0, completed: false, created: now() };
                state.missions.unshift(created);
                logFamilyEvent('created', created, 'created a shared goal');
            }
            closeModal(); save(); renderAll(); setView('missions'); toast(existing ? 'Mission updated' : 'A new mission has entered your universe');
        });
        const ownerPicker = $('modal').querySelector('[name="ownerId"]');
        const sharePicker = $('modal').querySelector('[name="shareWithFamily"]');
        const shareHelp = $('modal').querySelector('.field-help');
        ownerPicker?.addEventListener('change', () => {
            const allowed = approvedViewersFor(ownerPicker.value);
            if (sharePicker) { sharePicker.disabled = !allowed.length; if (!allowed.length) sharePicker.checked = false; }
            if (shareHelp) shareHelp.textContent = allowed.length ? 'Both profile permissions are ON. This goal still needs its own sharing choice.' : 'Sharing is unavailable until the person and family viewer both opt in under Family → Privacy & sharing.';
        });
    }
    function openBookModal() { openModal(`<h3>Add a book to your universe</h3><div class="sub">No pressure to finish quickly. This is your reading space.</div><form><div class="form-grid"><div class="field full"><label>Book title</label><input name="title" required maxlength="100" placeholder="What are you reading?"></div><div class="field"><label>Total pages</label><input name="pages" type="number" min="1" max="100000" value="240" required></div><div class="field"><label>Pages already read</label><input name="read" type="number" min="0" value="0"></div></div><div class="modal-actions"><button type="button" class="secondary-btn" data-cancel>Cancel</button><button class="primary-btn">Add to library</button></div></form>`, fd => { const b = { id: 'b-' + Math.random().toString(36).slice(2, 9), ownerId: state.activeProfileId, title: String(fd.get('title')).trim(), pagesTotal: Math.max(1, +fd.get('pages') || 1), pagesRead: Math.min(Math.max(0, +fd.get('read') || 0), Math.max(1, +fd.get('pages') || 1)), done: false }; state.books.unshift(b); closeModal(); touchAction(); save(); renderAll(); toast('A new story has entered your library'); }); }
    function openBookDiscovery() {
        const picks = [
            { title: 'Atomic Habits', author: 'James Clear', why: 'A practical guide to building small habits that compound.' },
            { title: 'Deep Work', author: 'Cal Newport', why: 'Ideas for protecting attention and doing meaningful work.' },
            { title: "Man's Search for Meaning", author: 'Viktor E. Frankl', why: 'A reflective book about purpose, meaning and resilience.' },
            { title: 'The Alchemist', author: 'Paulo Coelho', why: 'A short, story-driven invitation to follow a personal quest.' }
        ];
        openModal(`<h3>Find your next chapter</h3><div class="sub">A few well-known starting points. Choose one to add it to your reading sanctuary.</div><div style="display:grid;gap:8px">${picks.map((b, i) => `<button class="mission-row" data-pick="${i}" style="width:100%;text-align:left;grid-template-columns:1fr auto"><span class="mission-info"><b>${escapeHTML(b.title)}</b><small>${escapeHTML(b.author)} · ${escapeHTML(b.why)}</small></span><span style="color:#a9eaff">＋</span></button>`).join('')}</div><div class="modal-actions"><button class="secondary-btn" data-cancel>Maybe later</button></div>`);
        $('modal').querySelectorAll('[data-pick]').forEach(btn => btn.addEventListener('click', () => { const b = picks[Number(btn.dataset.pick)]; state.books.unshift({ id: 'b-' + Math.random().toString(36).slice(2, 9), ownerId: state.activeProfileId, title: b.title, pagesTotal: 240, pagesRead: 0, done: false }); closeModal(); renderAll(); toast('Added ' + b.title + ' to your reading sanctuary'); }));
    }
    // Worldwide book discovery: Google Books + Open Library + Project Gutenberg.
    let librarySource = 'all', libraryCategory = 'all', libraryLoaded = false, libraryItems = [], libraryPage = 0, libraryQuery = '', libraryRequestId = 0;
    let readerBook = null, readerPages = [], readerPageIndex = 0, readerBusy = false, readerTrackedId = null, readerFont = 14, readerMode = 'text';
    let readerAudioQueue = [], readerAudioIndex = 0, readerAudioGeneration = 0, readerAudioState = 'stopped', readerAudioUtterance = null, readerVoices = [];
    const categoryTerms = { all: 'fiction', self: 'self-help', fiction: 'fiction', business: 'business', psychology: 'psychology', science: 'science', technology: 'technology', history: 'history', philosophy: 'philosophy', biography: 'biography', fantasy: 'fantasy', mystery: 'mystery', romance: 'romance', spirituality: 'religion', health: 'health', education: 'education', poetry: 'poetry', children: 'juvenile fiction', travel: 'travel', comics: 'comics', languages: 'language', entrepreneurship: 'entrepreneurship', finance: 'finance', engineering: 'engineering', thriller: 'thriller', religion: 'religion', law: 'law', politics: 'political science', economics: 'economics', art: 'art', nature: 'nature', cooking: 'cooking', sports: 'sports', architecture: 'architecture' };
    const bookAuthors = b => b?.volumeInfo?.authors?.join(', ') || (Array.isArray(b?.authors) ? b.authors.map(a => a.name).filter(Boolean).join(', ') : (b?.author_name || []).join(', ')) || 'Unknown author';
    const bookTitle = b => b?.volumeInfo?.title || b?.title || 'Untitled';
    const formatUrl = b => { const f = b.formats || {}; const keys = Object.keys(f); const k = keys.find(x => x.toLowerCase().startsWith('text/plain') && /utf-?8|us-ascii/i.test(x)) || keys.find(x => x.toLowerCase().startsWith('text/plain')) || keys.find(x => x.toLowerCase().startsWith('text/html')) || keys.find(x => x.toLowerCase().startsWith('application/xhtml+xml')); return k ? f[k] : null; };
    function libraryMessage(icon, title, sub) { $('libraryResults').innerHTML = `<div class="library-empty"><span>${icon}</span><b>${escapeHTML(title)}</b><small>${escapeHTML(sub)}</small></div>`; }
    const starterBooks = [
        { id: 1342, title: 'Pride and Prejudice', authors: [{ name: 'Jane Austen' }], subjects: ['Fiction', 'Romance'], languages: ['en'], formats: { 'text/plain; charset=utf-8': 'https://www.gutenberg.org/cache/epub/1342/pg1342.txt' }, _source: 'gutenberg', _starter: true },
        { id: 11, title: "Alice's Adventures in Wonderland", authors: [{ name: 'Lewis Carroll' }], subjects: ['Fantasy', 'Children'], languages: ['en'], formats: { 'text/plain; charset=utf-8': 'https://www.gutenberg.org/cache/epub/11/pg11.txt' }, _source: 'gutenberg', _starter: true },
        { id: 84, title: 'Frankenstein', authors: [{ name: 'Mary Shelley' }], subjects: ['Fiction', 'Science fiction'], languages: ['en'], formats: { 'text/plain; charset=utf-8': 'https://www.gutenberg.org/cache/epub/84/pg84.txt' }, _source: 'gutenberg', _starter: true },
        { id: 1661, title: 'The Adventures of Sherlock Holmes', authors: [{ name: 'Arthur Conan Doyle' }], subjects: ['Mystery', 'Detective fiction'], languages: ['en'], formats: { 'text/plain; charset=utf-8': 'https://www.gutenberg.org/cache/epub/1661/pg1661.txt' }, _source: 'gutenberg', _starter: true },
        { id: 2701, title: 'Moby-Dick; or, The Whale', authors: [{ name: 'Herman Melville' }], subjects: ['Fiction', 'Adventure'], languages: ['en'], formats: { 'text/plain; charset=utf-8': 'https://www.gutenberg.org/cache/epub/2701/pg2701.txt' }, _source: 'gutenberg', _starter: true },
        { id: 345, title: 'Dracula', authors: [{ name: 'Bram Stoker' }], subjects: ['Fantasy', 'Horror'], languages: ['en'], formats: { 'text/plain; charset=utf-8': 'https://www.gutenberg.org/cache/epub/345/pg345.txt' }, _source: 'gutenberg', _starter: true },
        { id: 98, title: 'A Tale of Two Cities', authors: [{ name: 'Charles Dickens' }], subjects: ['Fiction', 'History'], languages: ['en'], formats: { 'text/plain; charset=utf-8': 'https://www.gutenberg.org/cache/epub/98/pg98.txt' }, _source: 'gutenberg', _starter: true },
        { id: 35, title: 'The Time Machine', authors: [{ name: 'H. G. Wells' }], subjects: ['Science fiction', 'Fantasy'], languages: ['en'], formats: { 'text/plain; charset=utf-8': 'https://www.gutenberg.org/cache/epub/35/pg35.txt' }, _source: 'gutenberg', _starter: true }
    ];
    function bookCoverImage(b) {
        if (b?._source === 'google')
            return (b.volumeInfo?.imageLinks?.thumbnail || b.volumeInfo?.imageLinks?.smallThumbnail || '').replace(/^http:/, 'https:');
        if (b?._source === 'gutenberg')
            return b.formats?.['image/jpeg'] || '';
        return b?.cover_i ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg` : '';
    }
    function coverThemeFor(book) { const text = (bookTitle(book) + ' ' + bookAuthors(book)).toLowerCase(); let h = 0; for (let i = 0; i < text.length; i++)
        h = (h * 31 + text.charCodeAt(i)) >>> 0; return h % 6; }
    function physicalCoverMarkup(book, large = false) {
        const img = bookCoverImage(book), title = bookTitle(book), author = bookAuthors(book), theme = coverThemeFor(book);
        return `<div class="physical-cover theme-${theme}${img ? ' has-image' : ''}">${img ? `<img src="${escapeHTML(img)}" alt="Cover of ${escapeHTML(title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove();this.parentElement.classList.remove('has-image')">` : ''}<span class="cover-art" aria-hidden="true">${['', '', '◉', '', '', ''][theme]}</span><span class="cover-ornament"></span><span class="cover-orbit"></span><span class="cover-kicker">AFLĀK · LIBRARY</span><strong class="cover-title">${escapeHTML(title)}</strong><small class="cover-author">${escapeHTML(author)}</small></div>`;
    }
    function libraryCardMarkup(b, i) {
        const src = b._source || 'openlibrary', title = bookTitle(b), author = bookAuthors(b);
        let img = '', desc = '', tag = '', actions = '', primaryAction = 'open';
        if (src === 'google') {
            const v = b.volumeInfo || {}, a = b.accessInfo || {}, sale = b.saleInfo || {};
            img = bookCoverImage(b);
            desc = [v.publisher, v.publishedDate].filter(Boolean).join(' · ');
            tag = a.publicDomain ? 'PUBLIC DOMAIN · GOOGLE BOOKS' : a.viewability === 'ALL_PAGES' ? 'FULL BOOK · ONLINE' : a.viewability === 'PARTIAL' ? 'PREVIEW AVAILABLE' : a.embeddable ? 'EMBEDDED PREVIEW' : sale.saleability === 'FOR_SALE' ? 'PURCHASE AVAILABLE' : 'BOOK DETAILS';
            const canEmbed = !!a.embeddable && a.viewability !== 'NO_PAGES';
            primaryAction = canEmbed ? 'google-read' : (a.webReaderLink || v.previewLink ? 'google-preview' : 'buy');
            actions = `${canEmbed ? `<button data-book-action="google-read" data-book-index="${i}"> Read preview here</button>` : (a.webReaderLink || v.previewLink ? `<button data-book-action="google-preview" data-book-index="${i}">↗ Preview</button>` : '')}<button class="secondary" data-book-action="buy" data-book-index="${i}"> Buy / options</button><button class="secondary" data-book-action="track" data-book-index="${i}">＋ My journey</button>`;
        }
        else if (src === 'gutenberg') {
            img = bookCoverImage(b);
            desc = (b.subjects || []).slice(0, 2).join(' · ');
            tag = b._starter ? 'FREE CLASSIC · STARTER SHELF' : (formatUrl(b) ? 'FREE TEXT EDITION' : 'FREE ONLINE EDITION');
            primaryAction = formatUrl(b) ? 'read' : 'open-pg';
            actions = `${formatUrl(b) ? `<button data-book-action="read" data-book-index="${i}"> Read in 3D</button>` : `<button data-book-action="open-pg" data-book-index="${i}">↗ Read online</button>`}<button class="secondary" data-book-action="track" data-book-index="${i}">＋ My journey</button><button class="secondary" data-book-action="buy" data-book-index="${i}"> Other editions</button>`;
        }
        else {
            img = bookCoverImage(b);
            desc = b.first_publish_year ? 'First published ' + b.first_publish_year : (b.edition_count ? b.edition_count + ' editions' : 'Open Library catalogue');
            tag = b.ebook_access === 'public' ? 'FREE · READ ONLINE' : b.ebook_access === 'borrowable' ? 'BORROW · AVAILABILITY VARIES' : b.ebook_access === 'printdisabled' ? 'ACCESSIBLE EDITION' : 'CATALOGUE · CHECK EDITIONS';
            const read = Array.isArray(b.ia) && b.ia.length && ['public', 'borrowable'].includes(b.ebook_access);
            primaryAction = read ? 'read-archive' : 'open';
            actions = `${read ? `<button data-book-action="read-archive" data-book-index="${i}"> ${b.ebook_access === 'public' ? 'Read here' : 'Borrow / read'}</button>` : `<button data-book-action="open" data-book-index="${i}">↗ Reading options</button>`}<button class="secondary" data-book-action="buy" data-book-index="${i}"> Buy / options</button><button class="secondary" data-book-action="track" data-book-index="${i}">＋ My journey</button>`;
        }
        const lang = src === 'google' ? (b.volumeInfo?.language || '') : (b.languages || []).slice(0, 2).join(', ');
        return `<article class="library-book-card"><div class="library-cover-wrap"><button type="button" class="cover-open-button" data-book-action="${primaryAction}" data-book-index="${i}" aria-label="Open ${escapeHTML(title)}">${physicalCoverMarkup(b)}</button><div class="cover-spine-shadow" aria-hidden="true"></div></div><div class="library-book-info"><span class="library-provider">${src === 'google' ? 'Google Books' : src === 'gutenberg' ? 'Project Gutenberg' : 'Open Library'}</span><h3 title="${escapeHTML(title)}">${escapeHTML(title)}</h3><p>${escapeHTML(author)}${desc ? ' · ' + escapeHTML(desc) : ''}</p><span class="library-book-meta">${escapeHTML(tag)}${lang ? ' · ' + escapeHTML(lang) : ''}</span><div class="library-book-actions">${actions}</div></div></article>`;
    }
    function renderLibraryResults(items, append = false) {
        libraryItems = append ? libraryItems.concat(items || []) : (items || []);
        if (!libraryItems.length) {
            libraryMessage('', 'No books found in this search.', 'Try another title, author, category or language.');
            $('libraryCount').textContent = '0 BOOKS';
            return;
        }
        $('libraryResults').innerHTML = libraryItems.map(libraryCardMarkup).join('');
        $('libraryCount').textContent = libraryItems.length + ' BOOKS';
        $('libraryResults').querySelectorAll('[data-book-action]').forEach(btn => btn.addEventListener('click', () => { const book = libraryItems[Number(btn.dataset.bookIndex)]; if (!book)
            return; const act = btn.dataset.bookAction; if (act === 'read')
            openGutenbergReader(book);
        else if (act === 'open-pg')
            window.open(`https://www.gutenberg.org/ebooks/${book.id}`, '_blank', 'noopener');
        else if (act === 'read-archive')
            openArchiveBookReader(book);
        else if (act === 'open')
            openLibraryRecord(book);
        else if (act === 'google-read')
            openGoogleBookReader(book);
        else if (act === 'google-preview')
            window.open(book.accessInfo?.webReaderLink || book.volumeInfo?.previewLink || book.volumeInfo?.infoLink, '_blank', 'noopener');
        else if (act === 'buy')
            showPurchaseOptions(book);
        else if (act === 'track')
            trackExternalBook(book, book._source || 'openlibrary'); }));
        $('libraryLoadMore').hidden = libraryItems.length === 0 || librarySource === 'free' && libraryPage > 12;
    }
    function setLibraryStatus(message) { $('libraryStatus').textContent = message; }
    async function fetchJson(url) { const r = await fetch(url, { headers: { 'Accept': 'application/json' } }); if (!r.ok)
        throw new Error('Catalogue request failed (' + r.status + ')'); return r.json(); }
    function subjectQuery(query) { const subject = categoryTerms[libraryCategory] || ''; if (query && subject && libraryCategory !== 'all')
        return `${query} subject:"${subject}"`; if (query)
        return query; if (libraryCategory !== 'all')
        return `subject:"${subject}"`; return 'subject:fiction'; }
    async function fetchGoogleBooks(query, page) { const params = new URLSearchParams({ q: subjectQuery(query), maxResults: '20', startIndex: String(page * 20), orderBy: 'relevance', printType: 'books', country: 'IN' }); const lang = $('libraryLanguage').value; if (lang)
        params.set('langRestrict', lang); const data = await fetchJson('https://www.googleapis.com/books/v1/volumes?' + params.toString()); return (data.items || []).map(b => ({ ...b, _source: 'google' })); }
    async function fetchOpenLibrary(query, page, mode) {
        const params = new URLSearchParams({ q: subjectQuery(query), limit: '16', page: String(page + 1), sort: 'readinglog', fields: 'key,title,author_name,first_publish_year,cover_i,ebook_access,has_fulltext,ia,language,isbn,edition_count,availability' });
        const lang = $('libraryLanguage').value;
        if (lang) {
            const olLang = { en: 'eng', hi: 'hin', ur: 'urd', fa: 'per', ar: 'ara', fr: 'fre', es: 'spa', de: 'ger', it: 'ita', ru: 'rus', bn: 'ben', ta: 'tam', te: 'tel', zh: 'chi', ja: 'jpn' };
            params.set('q', params.get('q') + ' language:' + ((olLang[lang]) || lang));
        }
        if (mode === 'free')
            params.set('public_scan', 'true');
        if (mode === 'borrow')
            params.set('has_fulltext', 'true');
        const data = await fetchJson('https://openlibrary.org/search.json?' + params.toString());
        let docs = data.docs || [];
        if (mode === 'borrow')
            docs = docs.filter(b => b.ebook_access === 'borrowable' || b.ebook_access === 'public');
        if (mode === 'free')
            docs = docs.filter(b => b.ebook_access === 'public' || b.public_scan_b === true);
        return docs.map(b => ({ ...b, _source: 'openlibrary' }));
    }
    async function fetchGutenberg(query, page) { const params = new URLSearchParams({ copyright: 'false', mime_type: 'text/', sort: 'popular', page: String(page + 1) }); if (query)
        params.set('search', query); const subject = categoryTerms[libraryCategory]; if (libraryCategory !== 'all' && subject)
        params.set('topic', subject); const lang = $('libraryLanguage').value; if (lang)
        params.set('languages', lang); const data = await fetchJson('https://gutendex.com/books/?' + params.toString()); return (data.results || []).filter(b => formatUrl(b) || b.formats?.['text/html']).map(b => ({ ...b, _source: 'gutenberg' })); }
    async function searchDigitalLibrary(query, append = false) {
        const q = String(query ?? $('librarySearch').value ?? '').trim();
        libraryLoaded = true;
        libraryQuery = q;
        if (!append) {
            libraryPage = 0;
            libraryItems = [];
            libraryRequestId++;
            $('libraryLoadMore').hidden = true;
            if (!q)
                renderLibraryResults(starterBooks);
            else
                libraryMessage('', 'Opening the shelves…', 'Searching global catalogues and reading collections.');
        }
        else
            libraryPage++;
        const requestId = libraryRequestId, page = libraryPage;
        $('libraryStatus').textContent = append ? 'FINDING MORE TITLES…' : 'CONNECTING TO WORLDWIDE CATALOGUES…';
        try {
            let tasks = [];
            if (librarySource === 'all') {
                tasks = [fetchGoogleBooks(q, page), fetchOpenLibrary(q, page, 'all')];
            }
            else if (librarySource === 'free') {
                tasks = [fetchGutenberg(q, page), fetchOpenLibrary(q, page, 'free')];
            }
            else {
                tasks = [fetchOpenLibrary(q, page, 'borrow')];
            }
            const settled = await Promise.allSettled(tasks);
            if (requestId !== libraryRequestId)
                return;
            let found = [];
            settled.forEach(r => { if (r.status === 'fulfilled')
                found.push(...r.value); });
            if (librarySource === 'free' && libraryCategory !== 'all' && page === 0 && !q) {
                const term = categoryTerms[libraryCategory].toLowerCase();
                found = found.filter(b => b._source !== 'gutenberg' || [...(b.subjects || []), ...(b.bookshelves || [])].join(' ').toLowerCase().includes(term.split(' ')[0]));
            }
            const failures = settled.filter(r => r.status === 'rejected').length;
            if (!found.length && !append) {
                if (!q && (librarySource === 'free' || librarySource === 'all')) {
                    const curated = starterBooks.filter(b => libraryCategory === 'all' || (b.subjects || []).join(' ').toLowerCase().includes((categoryTerms[libraryCategory] || '').split(' ')[0]));
                    renderLibraryResults(curated.length ? curated : starterBooks);
                    setLibraryStatus('STARTER SHELF · FREE PROJECT GUTENBERG CLASSICS · LIVE CATALOGUES NOT REACHABLE');
                }
                else {
                    renderLibraryResults([]);
                    setLibraryStatus('NO RESULTS · TRY ANOTHER CATEGORY OR SEARCH');
                }
            }
            else {
                renderLibraryResults(found, append);
                setLibraryStatus(`${librarySource === 'all' ? 'GOOGLE BOOKS + OPEN LIBRARY' : librarySource === 'free' ? 'PROJECT GUTENBERG + OPEN LIBRARY FREE SCANS' : 'OPEN LIBRARY BORROWABLE SHELF'} · ${failures ? 'SOME SOURCES UNAVAILABLE · ' : ''}${q ? 'SEARCH: ' + q.toUpperCase() : 'CATEGORY: ' + (libraryCategory === 'all' ? 'FOR YOU' : libraryCategory.toUpperCase())}`);
            }
            if (librarySource === 'free' && libraryPage === 0 && !found.length && !q)
                $('libraryLoadMore').hidden = true;
        }
        catch (err) {
            if (requestId !== libraryRequestId)
                return;
            if (!q && librarySource === 'free') {
                renderLibraryResults(starterBooks);
                setLibraryStatus('STARTER SHELF · LIVE CATALOGUE UNAVAILABLE');
            }
            else {
                setLibraryStatus('CATALOGUE CONNECTION PAUSED');
                libraryMessage('', 'The live shelves could not connect.', 'Your starter classics remain available in Free to read. Check the connection and try again.');
                $('libraryResults').insertAdjacentHTML('beforeend', '<div class="library-empty"><small><a style="color:#a9eaff" href="https://books.google.com/" target="_blank" rel="noopener">Open Google Books ↗</a>　<a style="color:#a9eaff" href="https://openlibrary.org/" target="_blank" rel="noopener">Open Library ↗</a></small></div>');
            }
        }
    }
    function trackExternalBook(book, source) { const extId = source === 'gutenberg' ? String(book.id) : source === 'google' ? String(book.id) : String(book.key || book.key); let existing = state.books.find(x => x.source === source && String(x.externalId) === extId && (x.ownerId || state.familyMembers[0].id) === state.activeProfileId); if (existing) {
        existing.done = false;
        state.books = state.books.filter(x => x !== existing);
        state.books.unshift(existing);
    }
    else {
        const title = bookTitle(book);
        existing = { id: 'b-' + Math.random().toString(36).slice(2, 9), ownerId: state.activeProfileId, title, author: bookAuthors(book), pagesTotal: source === 'gutenberg' ? 240 : (book.volumeInfo?.pageCount || 300), pagesRead: 0, done: false, source, externalId: extId };
        state.books.unshift(existing);
    } touchAction(); save(); renderAll(); toast('Added to your AFLĀK reading journey'); return existing; }
    function openLibraryRecord(book) { const url = 'https://openlibrary.org' + (book.key || ''); window.open(url, '_blank', 'noopener'); toast('Opening this title’s reading and borrowing options'); }
    function showPurchaseOptions(book) { const title = bookTitle(book), author = bookAuthors(book), search = encodeURIComponent(`${title} ${author}`), googleBuy = book.saleInfo?.buyLink, googleInfo = book.volumeInfo?.infoLink || `https://books.google.com/books?id=${encodeURIComponent(book.id || '')}`, olInfo = book.key ? 'https://openlibrary.org' + book.key : ''; const links = [googleBuy ? `<a href="${escapeHTML(googleBuy)}" target="_blank" rel="noopener">Google Play Books <small>Buy this edition if offered</small> ↗</a>` : '', `<a href="https://www.amazon.in/s?k=${search}" target="_blank" rel="noopener">Amazon India <small>Search print and digital editions</small> ↗</a>`, `<a href="https://www.flipkart.com/search?q=${search}" target="_blank" rel="noopener">Flipkart <small>Search available editions</small> ↗</a>`, `<a href="https://www.amazon.com/s?k=${search}" target="_blank" rel="noopener">Amazon US <small>Check international editions</small> ↗</a>`, `<a href="https://www.kobo.com/search?query=${search}" target="_blank" rel="noopener">Kobo <small>Search digital editions by region</small> ↗</a>`, `<a href="https://bookshop.org/search?keywords=${search}" target="_blank" rel="noopener">Bookshop.org <small>Independent bookshops; regional coverage varies</small> ↗</a>`, `<a href="https://search.worldcat.org/search?q=${search}" target="_blank" rel="noopener">WorldCat <small>Find library copies and nearby holdings</small> ↗</a>`, `<a href="${escapeHTML(googleInfo)}" target="_blank" rel="noopener">Google Books <small>Edition details, preview and availability</small> ↗</a>`, olInfo ? `<a href="${escapeHTML(olInfo)}" target="_blank" rel="noopener">Open Library <small>Read, borrow or find editions</small> ↗</a>` : ''].filter(Boolean).join(''); openModal(`<h3>Find a copy of this book</h3><div class="sub">${escapeHTML(title)} · ${escapeHTML(author)}<br>Retailer stock, formats, prices and delivery depend on your country and the edition.</div><div class="library-buy-links">${links}</div><div class="modal-actions"><button class="secondary-btn" type="button" data-cancel>Close</button></div>`); }
    function splitDigitalText(raw) {
        let text = String(raw || '').replace(/^\uFEFF/, '').replace(/\r/g, '');
        const start = text.search(/\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[\s\S]*?\*\*\*/i);
        if (start >= 0) {
            const end = text.indexOf('***', start + 3);
            if (end >= 0)
                text = text.slice(end + 3);
        }
        const end = text.search(/\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK/i);
        if (end >= 0)
            text = text.slice(0, end);
        const limit = innerHeight <= 500 ? (innerWidth > 1200 ? 950 : 360) : (innerWidth <= 700 ? 720 : 1450);
        const paragraphs = text.split(/\n\s*\n/).map(p => p.replace(/[ \t]*\n[ \t]*/g, ' ').replace(/[ \t]{2,}/g, ' ').trim()).filter(Boolean);
        const pages = [];
        let current = '';
        for (const para of paragraphs) {
            let chunk = '';
            for (const word of para.split(/\s+/)) {
                if (chunk && (chunk.length + word.length + 1) > limit) {
                    if (current)
                        pages.push(current);
                    current = chunk;
                    chunk = '';
                }
                if (!chunk && word.length > limit) {
                    for (let i = 0; i < word.length; i += limit) {
                        if (current)
                            pages.push(current);
                        current = word.slice(i, i + limit);
                    }
                    continue;
                }
                chunk += (chunk ? ' ' : '') + word;
            }
            if (chunk) {
                if (current && (current.length + chunk.length + 2) > limit) {
                    pages.push(current);
                    current = chunk;
                }
                else
                    current += (current ? '\n\n' : '') + chunk;
            }
        }
        if (current)
            pages.push(current);
        return pages.length ? pages : ['This edition could not be arranged into pages. Please open the original source.'];
    }
    function readerPageHtml(index) { const value = readerPages[index] || ''; return escapeHTML(value); }
    function paintReaderSpread() {
        const mobileReader = innerWidth <= 700;
        const last = Math.max(0, readerPages.length - 1);
        const left = readerPageIndex;
        const right = mobileReader ? readerPageIndex : Math.min(last, readerPageIndex + 1);
        $('leftPageText').textContent = readerPages[left] || '';
        $('rightPageText').textContent = readerPages[right] || 'THE END';
        $('leftPageNo').textContent = String(left + 1).padStart(2, '0');
        $('rightPageNo').textContent = String(right + 1).padStart(2, '0');
        $('rightBookShort').textContent = (readerBook?.title || 'A DIGITAL CLASSIC').slice(0, 32).toUpperCase();
        $('readerPageLabel').textContent = mobileReader ? `Page ${right + 1} of ${readerPages.length}` : `Pages ${left + 1}–${Math.min(readerPages.length, right + 1)} · ${readerPages.length}`;
        $('readerProgressLabel').textContent = Math.round((Math.min(readerPages.length, right + 1) / Math.max(1, readerPages.length)) * 100) + '%';
        $('readerProgressFill').style.width = (Math.min(readerPages.length, right + 1) / Math.max(1, readerPages.length) * 100) + '%';
        const step = mobileReader ? 1 : 2;
        $('readerPrev').disabled = readerPageIndex <= 0;
        $('readerNext').disabled = readerPageIndex + step >= readerPages.length;
        if (readerBook) {
            const tracked = state.books.find(x => x.source === 'gutenberg' && String(x.externalId) === String(readerBook.id));
            readerTrackedId = tracked?.id || null;
            $('readerTrack').textContent = tracked ? ' In my journey' : '＋ Add to my journey';
            $('readerTrack').disabled = !!tracked;
        }
    }
    function setReaderCover(book, mode, accessText, sourceUrl, statusText) {
        readerBook = book;
        readerMode = mode;
        readerPages = [];
        readerPageIndex = 0;
        readerBusy = false;
        readerTrackedId = null;
        $('readerTitle').textContent = bookTitle(book);
        $('readerAuthor').textContent = bookAuthors(book) + ' · ' + (mode === 'text' ? 'Project Gutenberg' : mode === 'archive' ? 'Internet Archive / Open Library' : 'Google Books');
        $('readerCoverTitle').textContent = bookTitle(book);
        $('readerCoverDescription').textContent = `${bookAuthors(book)}. Open this edition inside AFLĀK and read at your own pace. Your reading journey can keep track of this title.`;
        $('readerAccessNote').textContent = accessText || 'DIGITAL EDITION · AVAILABILITY VARIES';
        $('readerOpenStatus').textContent = statusText || 'Your book is being prepared.';
        $('readerCoverArt').innerHTML = physicalCoverMarkup(book);
        $('readerSourceLink').href = sourceUrl || 'https://openlibrary.org/';
        $('readerSourceLink').textContent = 'View original edition ↗';
        $('readerOpenBook').disabled = true;
        $('readerOpenBook').textContent = 'Preparing your book…';
        $('bookStage').hidden = true;
        $('archiveBookFrame').hidden = true;
        $('archiveBookFrame').src = 'about:blank';
        $('readerPrev').hidden = true;
        $('readerNext').hidden = true;
        $('readerProgress').hidden = true;
        $('readerFontDown').hidden = true;
        $('readerFontUp').hidden = true;
        $('readerTrack').hidden = true;
        $('readerAudioBar').hidden = true;
        $('readerListenCover').hidden = true;
        $('readerFindAudioCover').hidden = false;
        stopReaderAudio(true);
        $('readerOpeningCard').hidden = false;
        $('bookReader').classList.add('open', 'cover-mode');
        $('bookReader').setAttribute('aria-hidden', 'false');
    }
    function showReaderReady(buttonText = 'Open book ↗', status = 'Your book is ready. Open the cover to begin reading.') {
        $('readerOpenBook').disabled = false;
        $('readerOpenBook').textContent = buttonText;
        $('readerOpenStatus').textContent = status;
        $('readerListenCover').hidden = readerMode !== 'text';
        $('readerListenCover').disabled = readerMode !== 'text' || !('speechSynthesis' in window);
        $('readerFindAudioCover').hidden = false;
        loadReaderVoices();
    }
    function enterBookPages() {
        $('readerOpeningCard').hidden = true;
        $('bookReader').classList.remove('cover-mode');
        if (readerMode === 'text') {
            $('bookStage').hidden = false;
            $('archiveBookFrame').hidden = true;
            $('readerPrev').hidden = false;
            $('readerNext').hidden = false;
            $('readerProgress').hidden = false;
            $('readerFontDown').hidden = false;
            $('readerFontUp').hidden = false;
            $('readerTrack').hidden = false;
            $('readerTrack').disabled = false;
            $('readerTrack').textContent = '＋ Add to my journey';
            $('readerAudioBar').hidden = false;
            paintReaderSpread();
            updateReaderAudioUI();
        }
        else {
            $('bookStage').hidden = true;
            $('archiveBookFrame').hidden = false;
            $('readerPrev').hidden = true;
            $('readerNext').hidden = true;
            $('readerProgress').hidden = true;
            $('readerFontDown').hidden = true;
            $('readerFontUp').hidden = true;
            $('readerTrack').hidden = false;
            $('readerTrack').disabled = false;
            $('readerTrack').textContent = '＋ Track this book';
            $('readerAudioBar').hidden = true;
        }
    }
    function cleanGutenbergBody(raw) {
        let text = String(raw || '');
        if (/<(?:!doctype\s+html|html|body|head)[\s>]/i.test(text)) {
            try {
                const doc = new DOMParser().parseFromString(text, 'text/html');
                doc.querySelectorAll('script,style,nav,header,footer,form,button,svg').forEach(n => n.remove());
                doc.querySelectorAll('.pg-header,.pg-footer,.pg-boilerplate,#pg-header,#pg-footer').forEach(n => n.remove());
                text = doc.body?.innerText || doc.body?.textContent || text;
            }
            catch { }
        }
        return text.replace(/<\/?(?:p|div|br|h[1-6]|li|hr|blockquote|tr|td)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&#39;|&apos;/gi, "'").replace(/&quot;/gi, '"');
    }
    async function fetchGutenbergText(book) {
        const id = String(book.id || '').replace(/[^0-9]/g, '');
        const primary = formatUrl(book);
        const candidates = [];
        if (primary)
            candidates.push(primary);
        if (id) {
            candidates.push(`https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt.utf8`, `https://www.gutenberg.org/files/${id}/${id}-8.txt`);
        }
        // The proxy is only a last-resort transport when the source blocks browser CORS.
        if (primary)
            candidates.push('https://r.jina.ai/http://' + primary.replace(/^https?:\/\//, ''));
        let lastError = null;
        for (const url of [...new Set(candidates)]) {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 11000);
            try {
                const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
                if (!response.ok)
                    throw new Error('HTTP ' + response.status);
                const raw = await response.text();
                const cleaned = cleanGutenbergBody(raw);
                if (cleaned.trim().length < 900)
                    throw new Error('The returned edition was empty or incomplete.');
                return cleaned;
            }
            catch (err) {
                lastError = err;
            }
            finally {
                clearTimeout(timer);
            }
        }
        throw lastError || new Error('No readable text format was supplied by this edition.');
    }
    function makeTitlePage(book) { return `${bookTitle(book)}\n\n${bookAuthors(book)}\n\nAFLĀK · THE INFINITE LIBRARY\n\nA digital reading edition.\n\nTurn the page to begin.`; }
    async function openGutenbergReader(book) {
        const sourceUrl = `https://www.gutenberg.org/ebooks/${encodeURIComponent(book.id)}`;
        setReaderCover(book, 'text', 'FREE TEXT EDITION · 3D PAGE-TURN READER', sourceUrl, 'Preparing the complete text for your 3D book…');
        $('libraryStatus').textContent = 'PREPARING YOUR 3D BOOK…';
        try {
            const raw = await fetchGutenbergText(book);
            readerPages = [makeTitlePage(book), ...splitDigitalText(raw)];
            const savedBook = state.books.find(x => x.source === 'gutenberg' && String(x.externalId) === String(book.id));
            const audioBookmark = state.audioBookmarks?.['gutenberg:' + String(book.id)];
            const resumePage = Number.isInteger(audioBookmark) ? audioBookmark : (savedBook?.pageIndex || 0);
            readerPageIndex = Math.min(Math.max(0, resumePage), Math.max(0, readerPages.length - 1));
            $('bookReader').style.setProperty('--reader-font-size', readerFont + 'px');
            $('readerOpenStatus').textContent = `${readerPages.length} pages prepared. The animated book is ready.`;
            showReaderReady('Open 3D book ↗', `${readerPages.length} reader pages ready · Page turns are enabled.`);
            $('libraryStatus').textContent = 'BOOK READY · ' + readerPages.length + ' READER PAGES';
        }
        catch (err) {
            // Do not silently pop a new tab. Keep the cover in AFLĀK and explain the source fallback.
            readerMode = 'text-unavailable';
            $('readerAccessNote').textContent = 'FREE EDITION · SOURCE READER FALLBACK';
            $('readerOpenStatus').textContent = 'This browser could not load the text into the 3D reader. Use the original free edition link below.';
            $('readerOpenBook').disabled = true;
            $('readerOpenBook').textContent = '3D text unavailable';
            $('libraryStatus').textContent = 'SOURCE TEXT COULD NOT BE LOADED';
            $('readerSourceLink').href = sourceUrl;
            $('readerSourceLink').textContent = 'Read free at Project Gutenberg ↗';
            console.warn('AFLĀK Gutenberg reader:', err);
        }
    }
    function openArchiveBookReader(book) {
        if (!Array.isArray(book.ia) || !book.ia.length) {
            openLibraryRecord(book);
            return;
        }
        const identifier = String(book.ia[0]).replace(/[^a-zA-Z0-9._-]/g, '');
        const sourceUrl = `https://archive.org/details/${encodeURIComponent(identifier)}`;
        setReaderCover(book, 'archive', book.ebook_access === 'borrowable' ? 'BORROWABLE SCAN · SIGN-IN / LOAN MAY BE REQUIRED' : 'DIGITAL SCAN · READ ONLINE', sourceUrl, 'A scanned edition will open in the Internet Archive two-page reader.');
        $('archiveBookFrame').src = `https://archive.org/stream/${encodeURIComponent(identifier)}?ui=embed#mode/2up`;
        showReaderReady('Open scanned book ↗', 'The original scanned pages will open here in a two-page reader.');
    }
    function openGoogleBookReader(book) {
        const id = String(book.id || '');
        const info = book.volumeInfo || {};
        const sourceUrl = book.accessInfo?.webReaderLink || info.previewLink || info.infoLink || `https://books.google.com/books?id=${encodeURIComponent(id)}`;
        if (!id) {
            window.open(sourceUrl, '_blank', 'noopener');
            return;
        }
        setReaderCover(book, 'google', 'GOOGLE BOOKS · PREVIEW / FULL-VIEW ACCESS VARIES', sourceUrl, 'Google Books will open the available preview or full-view pages inside AFLĀK.');
        $('archiveBookFrame').src = `https://books.google.com/books?id=${encodeURIComponent(id)}&printsec=frontcover&output=embed`;
        showReaderReady('Open book preview ↗', 'The embedded Google Books viewer will show the pages available for this edition.');
    }
    function finishPageTurn(next) {
        if (readerMode !== 'text' || readerBusy)
            return;
        const mobileReader = innerWidth <= 700;
        const step = mobileReader ? 1 : 2;
        readerBusy = true;
        const target = readerPageIndex + (next ? step : -step);
        if (target < 0 || target >= readerPages.length) {
            readerBusy = false;
            return;
        }
        const sheet = $('turnSheet');
        sheet.className = 'turn-sheet turning ' + (next ? 'turn-next' : 'turn-prev');
        if (next) {
            const frontIndex = mobileReader ? readerPageIndex : readerPageIndex + 1;
            $('turnFrontText').textContent = readerPages[frontIndex] || '';
            $('turnBackText').textContent = readerPages[target] || '';
            $('turnFrontNo').textContent = String(frontIndex + 1).padStart(2, '0');
            $('turnBackNo').textContent = String(target + 1).padStart(2, '0');
            $('turnBackBook').textContent = (readerBook?.title || 'A DIGITAL CLASSIC').slice(0, 32).toUpperCase();
            $('rightPageText').textContent = readerPages[mobileReader ? target : Math.min(readerPages.length - 1, target + 1)] || '';
            $('rightPageNo').textContent = String(Math.min(readerPages.length, (mobileReader ? target : target + 1) + 1)).padStart(2, '0');
        }
        else {
            const frontIndex = readerPageIndex;
            $('turnFrontText').textContent = readerPages[frontIndex] || '';
            $('turnBackText').textContent = readerPages[target] || '';
            $('turnFrontNo').textContent = String(frontIndex + 1).padStart(2, '0');
            $('turnBackNo').textContent = String(target + 1).padStart(2, '0');
            $('turnBackBook').textContent = (readerBook?.title || 'A DIGITAL CLASSIC').slice(0, 32).toUpperCase();
            $('leftPageText').textContent = readerPages[target] || '';
            $('leftPageNo').textContent = String(target + 1).padStart(2, '0');
        }
        setTimeout(() => { readerPageIndex = target; sheet.className = 'turn-sheet'; paintReaderSpread(); const tracked = state.books.find(x => x.source === 'gutenberg' && String(x.externalId) === String(readerBook?.id)); if (tracked) {
            tracked.pagesTotal = readerPages.length;
            tracked.pagesRead = Math.max(tracked.pagesRead, Math.min(readerPages.length, readerPageIndex + (innerWidth <= 700 ? 1 : 2)));
            tracked.pageIndex = readerPageIndex;
            save();
            renderHome();
            renderReading();
            renderSelf();
        } readerBusy = false; }, 850);
    }
    function closeBookReader() { stopReaderAudio(true); $('bookReader').classList.remove('open', 'cover-mode'); $('bookReader').setAttribute('aria-hidden', 'true'); $('turnSheet').className = 'turn-sheet'; $('archiveBookFrame').src = 'about:blank'; $('archiveBookFrame').hidden = true; $('bookStage').hidden = true; $('readerOpeningCard').hidden = true; readerBusy = false; readerBook = null; readerPages = []; readerPageIndex = 0; readerMode = 'text'; }
    function addReaderBookToJourney() { if (!readerBook)
        return; if (readerMode === 'archive' || readerMode === 'google') {
        trackExternalBook(readerBook, readerMode === 'google' ? 'google' : 'openlibrary');
        $('readerTrack').textContent = ' In my journey';
        $('readerTrack').disabled = true;
        toast('This book is now part of your AFLĀK journey');
        return;
    } const b = trackExternalBook(readerBook, 'gutenberg'); b.pagesTotal = readerPages.length; b.pagesRead = Math.max(b.pagesRead, Math.min(readerPages.length, readerPageIndex + (innerWidth <= 700 ? 1 : 2))); b.pageIndex = readerPageIndex; save(); renderAll(); paintReaderSpread(); toast('This book is now part of your reading journey'); }
    function loadReaderVoices() { if (!('speechSynthesis' in window))
        return; readerVoices = window.speechSynthesis.getVoices() || []; const select = $('readerVoiceSelect'); if (!select)
        return; const selected = state.audioPrefs?.voiceURI || select.value; select.innerHTML = '<option value="">System default</option>' + readerVoices.map(v => `<option value="${escapeHTML(v.voiceURI)}">${escapeHTML(v.name)} · ${escapeHTML(v.lang)}</option>`).join(''); if (selected && readerVoices.some(v => v.voiceURI === selected))
        select.value = selected;
    else if (!selected && readerBook) {
        const lang = readerBook.volumeInfo?.language || readerBook.languages?.[0] || 'en';
        const match = readerVoices.find(v => String(v.lang || '').toLowerCase().startsWith(String(lang).toLowerCase()));
        if (match)
            select.value = match.voiceURI;
    } select.disabled = !readerVoices.length; if ($('readerListenBtn'))
        $('readerListenBtn').disabled = !readerPages.length || !readerVoices.length; if ($('readerListenCover'))
        $('readerListenCover').disabled = readerMode !== 'text' || !readerVoices.length; if (!readerVoices.length && $('readerAudioStatus'))
        $('readerAudioStatus').textContent = 'No system voice detected yet. Check device voice settings or find a narrated edition.'; if ($('readerSpeedSelect'))
        $('readerSpeedSelect').value = String(state.audioPrefs?.rate || 1); }
    if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => { loadReaderVoices(); updateReaderAudioUI(); };
    }
    function selectedReaderVoice() { const uri = $('readerVoiceSelect')?.value || state.audioPrefs?.voiceURI || ''; return readerVoices.find(v => v.voiceURI === uri) || null; }
    function readerAudioKey() { return readerBook ? 'gutenberg:' + String(readerBook.id) : ''; }
    function updateReaderAudioUI() { const supported = 'speechSynthesis' in window; $('readerListenBtn').disabled = !supported || !readerPages.length || !readerVoices.length; $('readerPauseBtn').disabled = !supported || readerAudioState !== 'playing'; $('readerStopBtn').disabled = !supported || readerAudioState === 'stopped'; $('readerListenBtn').textContent = readerAudioState === 'paused' ? '▶ Resume' : readerAudioState === 'playing' ? '↻ Restart' : '▶ Listen'; $('readerAudioStatus').textContent = !supported ? 'Audio narration is unavailable in this browser' : readerAudioState === 'playing' ? 'Speaking · ' + (Math.min(readerPages.length, (readerAudioQueue[readerAudioIndex]?.pageIndex || 0) + 1)) + ' of ' + readerPages.length + ' pages' : readerAudioState === 'paused' ? 'Paused · your place is saved' : readerAudioState === 'finished' ? 'You reached the end of this edition ' : 'Ready · choose a voice and press Listen'; }
    function splitForSpeech(text) { const clean = String(text || '').replace(/\s+/g, ' ').trim(); if (!clean)
        return []; if (clean.length <= 2200)
        return [clean]; const out = []; let part = ''; for (const sentence of clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean]) {
        if (part && part.length + sentence.length > 1800) {
            out.push(part.trim());
            part = '';
        }
        part += sentence;
    } if (part.trim())
        out.push(part.trim()); return out; }
    function startReaderAudio(fromBeginning = false) { if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
        toast('This browser does not offer built-in voice narration.');
        $('readerAudioStatus').textContent = 'No speech voice is available in this browser.';
        return;
    } loadReaderVoices(); if (!readerVoices.length) {
        $('readerAudioStatus').textContent = 'No system voice is available yet. Check your device voice settings or find a narrated edition.';
        toast('No system voice is available in this browser right now.');
        return;
    } if (readerMode !== 'text' || !readerPages.length) {
        toast('Listen inside AFLĀK is available when this edition provides readable text.');
        return;
    } if (window.speechSynthesis.paused && readerAudioState === 'paused') {
        window.speechSynthesis.resume();
        readerAudioState = 'playing';
        updateReaderAudioUI();
        return;
    } if (fromBeginning)
        readerPageIndex = 0; if ($('bookStage').hidden)
        enterBookPages(); window.speechSynthesis.cancel(); readerAudioGeneration++; const gen = readerAudioGeneration; readerAudioQueue = []; for (let p = Math.max(0, readerPageIndex); p < readerPages.length; p++) {
        const chunks = splitForSpeech(readerPages[p]);
        for (const text of chunks)
            readerAudioQueue.push({ pageIndex: p, text });
    } readerAudioIndex = 0; if (!readerAudioQueue.length) {
        toast('There is no readable text in this edition.');
        return;
    } readerAudioState = 'playing'; if (!state.audioPrefs)
        state.audioPrefs = { voiceURI: '', rate: 1 }; state.audioBookmarks = state.audioBookmarks || {}; updateReaderAudioUI(); speakNextReaderChunk(gen); }
    function speakNextReaderChunk(gen) { if (gen !== readerAudioGeneration || readerAudioState !== 'playing')
        return; const part = readerAudioQueue[readerAudioIndex]; if (!part) {
        readerAudioState = 'finished';
        state.audioBookmarks[readerAudioKey()] = readerPages.length;
        save();
        updateReaderAudioUI();
        return;
    } const step = innerWidth <= 700 ? 1 : 2; readerPageIndex = step === 1 ? part.pageIndex : Math.floor(part.pageIndex / 2) * 2; paintReaderSpread(); const utter = new SpeechSynthesisUtterance(part.text); const voice = selectedReaderVoice(); if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
    }
    else {
        utter.lang = readerBook?.volumeInfo?.language || readerBook?.languages?.[0] || 'en';
    } utter.rate = Number($('readerSpeedSelect').value || state.audioPrefs?.rate || 1); utter.pitch = 1; utter.volume = 1; readerAudioUtterance = utter; utter.onstart = () => { if (gen !== readerAudioGeneration)
        return; readerAudioState = 'playing'; updateReaderAudioUI(); }; utter.onend = () => { if (gen !== readerAudioGeneration)
        return; state.audioBookmarks = state.audioBookmarks || {}; state.audioBookmarks[readerAudioKey()] = Math.min(readerPages.length, part.pageIndex + 1); const tracked = state.books.find(x => x.source === 'gutenberg' && String(x.externalId) === String(readerBook?.id)); if (tracked) {
        tracked.audioPageIndex = part.pageIndex + 1;
        tracked.pageIndex = part.pageIndex + 1;
        tracked.pagesRead = Math.max(tracked.pagesRead, Math.min(readerPages.length, part.pageIndex + 1));
    } save(); readerAudioIndex++; speakNextReaderChunk(gen); }; utter.onerror = e => { if (gen !== readerAudioGeneration || e.error === 'canceled' || e.error === 'interrupted')
        return; readerAudioState = 'stopped'; updateReaderAudioUI(); toast('Voice playback stopped. Try another installed voice.'); }; window.speechSynthesis.speak(utter); updateReaderAudioUI(); }
    function pauseReaderAudio() { if (!('speechSynthesis' in window) || readerAudioState !== 'playing')
        return; window.speechSynthesis.pause(); readerAudioState = 'paused'; save(); updateReaderAudioUI(); }
    function stopReaderAudio(silent = false) { readerAudioGeneration++; if ('speechSynthesis' in window) {
        try {
            window.speechSynthesis.cancel();
        }
        catch { }
    } readerAudioQueue = []; readerAudioIndex = 0; readerAudioUtterance = null; readerAudioState = 'stopped'; if ($('readerAudioStatus'))
        updateReaderAudioUI(); if (!silent)
        toast('Narration stopped'); }
    async function findNarratedAudiobook(book = readerBook) { if (!book)
        return; const title = bookTitle(book), author = bookAuthors(book); openModal(`<h3> Find a human-narrated edition</h3><div class="sub">Searching LibriVox for “${escapeHTML(title)}” by ${escapeHTML(author)}. Human recordings are available only for some titles.</div><div class="audiobook-search-results" id="audiobookSearchResults"><div class="audiobook-search-loading"> Searching the public-domain audiobook catalogue…</div></div><div class="modal-actions"><button class="secondary-btn" type="button" data-cancel>Close</button></div>`); const result = $('audiobookSearchResults'); try {
        const url = 'https://librivox.org/api/feed/audiobooks/?title=' + encodeURIComponent(title) + '&format=json&extended=1&coverart=1&limit=10';
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok)
            throw new Error('Catalogue request failed');
        const data = await response.json();
        const rows = Array.isArray(data.books) ? data.books : (Array.isArray(data) ? data : []);
        if (!rows.length) {
            result.innerHTML = '<p>No exact title match was returned. Try the full catalogue search below.</p>' + librivoxFallbackLinks(title, author);
            return;
        }
        result.innerHTML = rows.map(row => { const who = Array.isArray(row.authors) ? row.authors.map(a => [a.first_name, a.last_name].filter(Boolean).join(' ') || a.name).filter(Boolean).join(', ') : author; const links = [row.url_librivox ? `<a href="${escapeHTML(row.url_librivox)}" target="_blank" rel="noopener">Open recording ↗</a>` : '', row.url_rss ? `<a href="${escapeHTML(row.url_rss)}" target="_blank" rel="noopener">Audio feed ↗</a>` : '', row.url_iarchive ? `<a href="${escapeHTML(row.url_iarchive)}" target="_blank" rel="noopener">Internet Archive ↗</a>` : ''].filter(Boolean).join(' · '); return `<article class="audiobook-result"><b>${escapeHTML(row.title || title)}</b><small>${escapeHTML(who || author)}${row.language ? ' · ' + escapeHTML(row.language) : ''}${row.totaltime ? ' · ' + escapeHTML(row.totaltime) : ''}</small><div>${links || '<a href="https://librivox.org/search/" target="_blank" rel="noopener">Open LibriVox catalogue ↗</a>'}</div></article>`; }).join('') + librivoxFallbackLinks(title, author);
    }
    catch (err) {
        result.innerHTML = '<p>The in-app catalogue search is unavailable right now. You can still search the official audiobook catalogue.</p>' + librivoxFallbackLinks(title, author);
    } }
    function librivoxFallbackLinks(title, author) { const search = encodeURIComponent(title + ' ' + author); return `<div class="audiobook-fallback"><a href="https://librivox.org/search/" target="_blank" rel="noopener">Search LibriVox catalogue ↗</a><a href="https://www.google.com/search?q=${encodeURIComponent('site:librivox.org ' + title + ' ' + author)}" target="_blank" rel="noopener">Search this title on the web ↗</a></div><small class="audiobook-legal">LibriVox records public-domain texts read by volunteers. Copyright status can vary by country; check local rules before downloading.</small>`; }
    $('readerListenCover').addEventListener('click', () => { readerPageIndex = 0; enterBookPages(); startReaderAudio(true); });
    $('readerListenBtn').addEventListener('click', () => startReaderAudio(false));
    $('readerPauseBtn').addEventListener('click', pauseReaderAudio);
    $('readerStopBtn').addEventListener('click', () => stopReaderAudio(false));
    $('readerFindAudioCover').addEventListener('click', () => findNarratedAudiobook());
    $('readerVoiceSelect').addEventListener('change', () => { state.audioPrefs = state.audioPrefs || { voiceURI: '', rate: 1 }; state.audioPrefs.voiceURI = $('readerVoiceSelect').value; save(); });
    $('readerSpeedSelect').addEventListener('change', () => { state.audioPrefs = state.audioPrefs || { voiceURI: '', rate: 1 }; state.audioPrefs.rate = Number($('readerSpeedSelect').value) || 1; save(); });
    if ('speechSynthesis' in window && window.speechSynthesis.addEventListener)
        window.speechSynthesis.addEventListener('voiceschanged', loadReaderVoices);
    setTimeout(loadReaderVoices, 300);
    $('librarySearchBtn').addEventListener('click', () => searchDigitalLibrary($('librarySearch').value));
    $('librarySearch').addEventListener('keydown', e => { if (e.key === 'Enter')
        searchDigitalLibrary($('librarySearch').value); });
    $('libraryLanguage').addEventListener('change', () => searchDigitalLibrary($('librarySearch').value));
    $('librarySearch').addEventListener('focus', () => { if (!$('librarySearch').value)
        $('librarySearch').placeholder = 'Try a title, author, ISBN, philosophy, science…'; });
    document.querySelectorAll('[data-lib-source]').forEach(btn => btn.addEventListener('click', () => { librarySource = btn.dataset.libSource; document.querySelectorAll('[data-lib-source]').forEach(x => x.classList.toggle('active', x === btn)); searchDigitalLibrary($('librarySearch').value); }));
    document.querySelectorAll('[data-lib-cat]').forEach(btn => btn.addEventListener('click', () => { libraryCategory = btn.dataset.libCat; document.querySelectorAll('[data-lib-cat]').forEach(x => x.classList.toggle('active', x === btn)); searchDigitalLibrary($('librarySearch').value); }));
    $('libraryLoadMore').addEventListener('click', () => searchDigitalLibrary($('librarySearch').value, true));
    $('readerClose').addEventListener('click', closeBookReader);
    $('readerOpenBook').addEventListener('click', () => { if (readerMode === 'text-unavailable')
        return; enterBookPages(); });
    $('readerNext').addEventListener('click', () => finishPageTurn(true));
    $('readerPrev').addEventListener('click', () => finishPageTurn(false));
    $('readerTrack').addEventListener('click', addReaderBookToJourney);
    $('readerFontDown').addEventListener('click', () => { readerFont = Math.max(11, readerFont - 1); $('bookReader').style.setProperty('--reader-font-size', readerFont + 'px'); });
    $('readerFontUp').addEventListener('click', () => { readerFont = Math.min(20, readerFont + 1); $('bookReader').style.setProperty('--reader-font-size', readerFont + 'px'); });
    document.addEventListener('keydown', e => { if (!$('bookReader').classList.contains('open'))
        return; if (e.key === 'Escape')
        closeBookReader();
    else if (e.key === 'ArrowRight')
        finishPageTurn(true);
    else if (e.key === 'ArrowLeft')
        finishPageTurn(false); });
    function openReview() { const incomplete = state.missions.filter(m => !m.completed); openModal(`<h3>Your progress review</h3><div class="sub">A kind review is not a verdict. It is information for your next chapter.</div><div style="display:grid;gap:9px">${incomplete.slice(0, 5).map(m => `<div class="mission-row" style="grid-template-columns:1fr auto"><div class="mission-info"><b>${escapeHTML(m.title)}</b><small>${m.current} OF ${m.target} ${escapeHTML(m.unit)} · ${Math.round(progress(m))}%</small></div><span style="color:#a9dfff;font-size:10px">${m.cadence}</span></div>`).join('') || '<div class="empty-state">Everything in this view is complete. Take a moment to enjoy that.</div>'}</div><div class="modal-actions"><button class="primary-btn" data-cancel>Close review</button></div>`); }
    function celebrate(msg) { toast(msg); if ('Notification' in window && Notification.permission === 'granted') {
        try {
            new Notification('AFLĀK · Mission complete', { body: msg, tag: 'asif_zaat-complete-' + todayKey() });
        }
        catch { }
    } document.body.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.35)' }, { filter: 'brightness(1)' }], { duration: 650 }); }
    function startSession() { if (!currentBook()) {
        openBookModal();
        return;
    } const mins = 10; state.activeSession = { duration: mins * 60, remaining: mins * 60, startedAt: now(), endAt: now() + mins * 60000, paused: false }; touchAction(); save(); renderReading(); toast('Your reading sanctuary is open. Enjoy these ten minutes.'); clearInterval(sessionTicker); sessionTicker = setInterval(tickSession, 500); }
    function tickSession() { const s = state.activeSession; if (!s)
        return; if (!s.paused) {
        s.remaining = Math.max(0, Math.ceil((s.endAt - now()) / 1000));
        if (s.remaining <= 0) {
            s.remaining = 0;
            finishSession(true);
            return;
        }
    } updateSessionUI(); }
    function updateSessionUI() { const s = state.activeSession; if (!s)
        return; const left = s.paused ? s.remaining : Math.max(0, Math.ceil((s.endAt - now()) / 1000)); const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0'); $('sessionTime').textContent = mm + ':' + ss; $('sessionLabel').textContent = s.paused ? 'PAUSED · TAKE YOUR TIME' : 'YOUR TIME, YOURS'; $('sessionRing').style.setProperty('--session-progress', ((1 - left / s.duration) * 100) + '%'); $('sessionStart').hidden = !s.paused; $('sessionStart').textContent = s.paused ? 'Resume reading' : 'Start reading'; $('sessionPause').hidden = s.paused; $('sessionFinish').hidden = false; }
    function pauseSession() { const s = state.activeSession; if (!s)
        return; if (!s.paused) {
        s.remaining = Math.max(0, Math.ceil((s.endAt - now()) / 1000));
        s.paused = true;
    }
    else {
        s.paused = false;
        s.endAt = now() + s.remaining * 1000;
    } save(); updateSessionUI(); }
    function finishSession(auto = false) { const s = state.activeSession; if (!s)
        return; clearInterval(sessionTicker); const minutes = Math.max(1, Math.round((s.duration - (s.paused ? s.remaining : Math.max(0, (s.endAt - now()) / 1000))) / 60)); openModal(`<h3>${auto ? 'Beautifully done.' : 'Save this reading session'}</h3><div class="sub">You made space for your own growth. Capture a little of what happened.</div><form><div class="form-grid"><div class="field"><label>Pages read</label><input name="pages" type="number" min="0" max="10000" value="0"></div><div class="field"><label>Minutes</label><input value="${minutes}" disabled></div><div class="field full"><label>One thought worth keeping</label><textarea name="note" maxlength="500" placeholder="What stayed with you?"></textarea></div></div><div class="modal-actions"><button type="button" class="secondary-btn" data-cancel>Discard session</button><button class="primary-btn">Save this moment</button></div></form>`, fd => { const b = currentBook(); if (b) {
        b.pagesRead = Math.min(b.pagesTotal, b.pagesRead + Math.max(0, +fd.get('pages') || 0));
        if (fd.get('note'))
            b.lastNote = String(fd.get('note')).trim();
    } state.readingMinutes = (state.readingMinutes || 0) + minutes; state.activeSession = null; touchAction(); closeModal(); save(); renderAll(); toast('Reading moment saved · ' + minutes + ' minutes invested'); }); state.activeSession = null; renderReading(); }
    $('startReadingBtn').addEventListener('click', () => { setView('reading'); startSession(); });
    $('openReadingBtn').addEventListener('click', () => setView('reading'));
    $('sessionStart').addEventListener('click', () => { if (state.activeSession) {
        pauseSession();
        return;
    } startSession(); });
    $('sessionPause').addEventListener('click', pauseSession);
    $('sessionFinish').addEventListener('click', () => finishSession(false));
    $('addBookBtn').addEventListener('click', openBookModal);
    $('openLibraryFromReading').addEventListener('click', () => setView('library'));
    $('discoverBookBtn').addEventListener('click', () => setView('library'));
    $('bookTitle').addEventListener('change', () => { const b = currentBook(); if (b) {
        b.title = $('bookTitle').value.trim() || 'Untitled book';
        save();
        renderHome();
        toast('Book title saved');
    } });
    $('finishBookBtn').addEventListener('click', () => { const b = currentBook(); if (!b) {
        openBookModal();
        return;
    } if (b.pagesRead < b.pagesTotal) {
        openModal(`<h3>Is this book complete?</h3><div class="sub">You have logged ${b.pagesRead} of ${b.pagesTotal} pages. You can finish it now, or keep reading and return later.</div><div class="modal-actions"><button class="secondary-btn" data-cancel>Keep reading</button><button class="primary-btn" id="confirmBook">Finish book </button></div>`);
        $('confirmBook').addEventListener('click', () => completeBook(b));
    }
    else
        completeBook(b); });
    function completeBook(b) { b.done = true; const m = readingMission(); if (m) {
        m.current = Math.min(m.target, m.current + 1);
        if (m.current >= m.target) {
            m.completed = true;
            logFamilyEvent('completed', m, 'completed a reading goal');
        } else logFamilyEvent('progress', m, 'completed a book');
    } state.light = (state.light || 0) + 5; touchAction(); closeModal(); renderAll(); celebrate('A book completed. Your constellation just grew brighter.'); }
    document.querySelectorAll('[data-mission-panel]').forEach(button => button.addEventListener('click', () => setMissionPanel(button.dataset.missionPanel)));
    $('addCalendarEventBtn')?.addEventListener('click', () => openCalendarEventModal(null, calendarSelectedDate));
    $('calendarPrevBtn')?.addEventListener('click', () => { calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth()-1, 1); const days = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth()+1, 0).getDate(); const p = calendarSelectedDate.split('-').map(Number); calendarSelectedDate = localDateKey(new Date(calendarCursor.getFullYear(), calendarCursor.getMonth(), Math.min(p[2] || 1, days))); renderCalendar(); });
    $('calendarNextBtn')?.addEventListener('click', () => { calendarCursor = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth()+1, 1); const days = new Date(calendarCursor.getFullYear(), calendarCursor.getMonth()+1, 0).getDate(); const p = calendarSelectedDate.split('-').map(Number); calendarSelectedDate = localDateKey(new Date(calendarCursor.getFullYear(), calendarCursor.getMonth(), Math.min(p[2] || 1, days))); renderCalendar(); });
    $('calendarTodayBtn')?.addEventListener('click', () => { const today = new Date(); calendarCursor = new Date(today.getFullYear(), today.getMonth(), 1); calendarSelectedDate = localDateKey(today); renderCalendar(); });
    $('addMissionBtn').addEventListener('click', () => openMissionModal());
    document.addEventListener('aflak:create-mission', event => { const prefill = event.detail && typeof event.detail === 'object' ? event.detail : {}; setView('missions'); openMissionModal(null, prefill); });
    $('addYearlyResolutionBtn').addEventListener('click', () => openMissionModal(null, { cadence: 'yearly', category: 'Personal', target: 12, unit: 'milestones', reminder: '19:30', reminderEnabled: false }));
    $('missionFilters').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { missionFilter = b.dataset.filter; missionPage = 0; $('missionFilters').querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b)); renderMissions(); }));
    $('reviewBtn').addEventListener('click', openReview);
    $('companionAction').addEventListener('click', () => { const candidates = profileMissions().filter(m => !m.completed); if (!candidates.length) {
        toast('Your missions are clear. Dream up a new one.');
        window.AFLAK_GUIDE?.say('Your missions are clear. Dream up a new one.', { title: 'AFLĀK guide' });
        openMissionModal();
        return;
    } const m = candidates[0]; const companionLine = `A tiny step: ${m.title}. Give it just five minutes.`; toast(companionLine); window.AFLAK_GUIDE?.say(companionLine, { title: 'Your next step' }); setView(m.category === 'Reading' ? 'reading' : 'missions'); });
    $('openIdeasBtn').addEventListener('click', () => { setView('ideas'); setAcademyTab('idea'); });
    $('newIdeaBtn').addEventListener('click', () => { const previous = state.ideaIndex; if (ideas.length > 1) { do { state.ideaIndex = Math.floor(Math.random() * ideas.length); } while (state.ideaIndex === previous); } renderIdeas(); save(); toast('A random spark has appeared '); });
    $('ideaToMission').addEventListener('click', () => { const i = ideas[state.ideaIndex % ideas.length]; openMissionModal(null, { title: i.title, category: 'Creative', cadence: 'weekly', target: 3, unit: 'steps', current: 0, reminder: '18:00', reminderEnabled: false }); });
    $('captureIdeaBtn').addEventListener('click', () => openIdeaCapture());
    // A single voice control is injected by voice-conversation.js. It owns both conversation and navigation.
    function enableNotifications() { if (!('Notification' in window)) {
        toast('This browser does not support notifications. In-app reminders still work.');
        return;
    } Notification.requestPermission().then(p => { toast(p === 'granted' ? 'Notifications enabled. Set a reminder on any mission.' : 'Notifications not enabled. You can still use in-app reminders.'); }); }
    $('notifyBtn').addEventListener('click', enableNotifications);
    function checkReminders() { const d = new Date(); const date = todayKey(); const hh = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); const key = date + '_' + hh; for (const m of profileMissions()) {
        if (m.reminderEnabled && m.reminder === hh && !m.completed && state.reminderLog[m.id] !== key) {
            state.reminderLog[m.id] = key;
            const msg = `A gentle nudge: ${m.title}. What's one small step?`;
            toast(msg);
            if ('Notification' in window && Notification.permission === 'granted') {
                try {
                    new Notification('AFLĀK · Your next step', { body: msg, tag: 'asif_zaat-' + m.id });
                }
                catch { }
            }
            save();
        }
        if (m.deadline && m.deadline < date && !m.completed && state.reminderLog[m.id + '_overdue'] !== date) {
            state.reminderLog[m.id + '_overdue'] = date;
            const msg = m.deadline === date ? `Your target date for ${m.title} is today. Choose one small step.` : `Your target date for ${m.title} has passed. Choose a smaller next step or update the date.`;
            toast(msg);
            if ('Notification' in window && Notification.permission === 'granted') {
                try {
                    new Notification('AFLĀK · Gentle review', { body: msg, tag: 'asif_zaat-overdue-' + m.id });
                }
                catch { }
            }
            save();
        }
    } }
    function dailyQuote() { const i = (new Date().getDate() + new Date().getMonth()) % inspiration.length; $('inspirationText').textContent = '“' + inspiration[i] + '”'; }
    // Full-screen procedural space: a personal core, orbital paths, and mission lights.
    const canvas = $('space'), ctx = canvas.getContext('2d');
    let W = 0, H = 0, D = 1;
    const stars = Array.from({ length: 230 }, (_, i) => ({ x: ((i * 197) % 997) / 997, y: ((i * 431 + 17) % 991) / 991, r: .35 + ((i * 13) % 12) / 10, a: .2 + ((i * 7) % 8) / 10, p: (i % 31) * .31 }));
    const particles = Array.from({ length: 42 }, (_, i) => ({ a: i * 2.399, r: .18 + (i % 9) * .075, s: .6 + (i % 4) * .4, p: i * .47 }));
    function resize() { D = Math.min(devicePixelRatio || 1, 1.7); W = innerWidth; H = innerHeight; canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; ctx.setTransform(D, 0, 0, D, 0, 0); }
    window.addEventListener('resize', resize, { passive: true });
    resize();
    let lastFrame = 0;
    function draw(t) {
        if (t - lastFrame < 28) {
            requestAnimationFrame(draw);
            return;
        }
        lastFrame = t;
        const mobile = W < 701;
        const x = mobile ? W * .5 : W * .495;
        const y = mobile ? H * .43 : H * .51;
        const base = Math.min(W, H) * (mobile ? .33 : .29);
        const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(W, H) * .82);
        g.addColorStop(0, '#17183b');
        g.addColorStop(.32, '#0b1230');
        g.addColorStop(.72, '#070a1d');
        g.addColorStop(1, '#03040e');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        // Nebula veils
        for (let i = 0; i < 4; i++) {
            const nx = W * (.12 + i * .23) + Math.sin(t * .00008 + i) * 45, ny = H * (.26 + (i % 2) * .43);
            const rg = ctx.createRadialGradient(nx, ny, 2, nx, ny, Math.min(W, H) * (.22 + i * .025));
            rg.addColorStop(0, ['rgba(101,106,255,.12)', 'rgba(112,222,255,.09)', 'rgba(193,114,255,.10)', 'rgba(255,185,126,.06)'][i]);
            rg.addColorStop(1, 'rgba(5,7,20,0)');
            ctx.fillStyle = rg;
            ctx.fillRect(0, 0, W, H);
        }
        for (const s of stars) {
            const tw = .45 + .55 * Math.sin(t * .0012 + s.p);
            ctx.globalAlpha = s.a * tw;
            ctx.fillStyle = '#e6f5ff';
            ctx.beginPath();
            ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        // Orbiting pathways
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-.24);
        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.ellipse(0, 0, base * (.52 + i * .22), base * (.2 + i * .085), i * .035, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${i % 2 ? '128,173,255' : '182,150,255'},${.13 - i * .014})`;
            ctx.lineWidth = 1;
            ctx.stroke();
        }
        // Core bloom
        const pulse = 1 + Math.sin(t * .001) * .025;
        const core = ctx.createRadialGradient(0, 0, base * .02, 0, 0, base * .52);
        core.addColorStop(0, 'rgba(255,241,205,.95)');
        core.addColorStop(.12, 'rgba(144,219,255,.48)');
        core.addColorStop(.4, 'rgba(135,119,255,.12)');
        core.addColorStop(1, 'rgba(100,90,220,0)');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, base * .52 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, base * .13 * pulse, 0, Math.PI * 2);
        const c = ctx.createRadialGradient(-base * .04, -base * .05, 1, 0, 0, base * .15);
        c.addColorStop(0, '#fff');
        c.addColorStop(.38, '#b8f2ff');
        c.addColorStop(1, '#8276df');
        ctx.fillStyle = c;
        ctx.shadowBlur = 38;
        ctx.shadowColor = 'rgba(125,210,255,.7)';
        ctx.fill();
        ctx.shadowBlur = 0;
        // Small mission worlds orbit the personal core
        const missionCount = Math.max(1, Math.min(state.missions.length, 7));
        for (let i = 0; i < missionCount; i++) {
            const a = t * .000055 + i * Math.PI * 2 / missionCount;
            const rr = base * (.72 + (i % 3) * .19);
            const px = Math.cos(a) * rr, py = Math.sin(a) * rr * .52;
            const done = state.missions[i]?.completed;
            const col = done ? '#79f2c5' : ['#7be7ff', '#b69aff', '#ffd58a'][i % 3];
            ctx.beginPath();
            ctx.arc(px, py, done ? 5 : 4, 0, Math.PI * 2);
            ctx.fillStyle = col;
            ctx.shadowBlur = 15;
            ctx.shadowColor = col;
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.beginPath();
            ctx.arc(px, py, 9, 0, Math.PI * 2);
            ctx.strokeStyle = done ? 'rgba(118,242,195,.3)' : 'rgba(155,188,255,.16)';
            ctx.stroke();
        }
        for (const p of particles) {
            const a = p.a + t * .00004;
            const rr = base * (.5 + p.r);
            const px = Math.cos(a) * rr, py = Math.sin(a) * rr * .55;
            ctx.globalAlpha = .2 + .22 * (.5 + .5 * Math.sin(t * .001 + p.p));
            ctx.fillStyle = p.s % 2 ? '#b9a6ff' : '#83eaff';
            ctx.beginPath();
            ctx.arc(px, py, p.s, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
        requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    // Rare, decorative cosmic events. They never block controls and respect reduced-motion settings.
    const cosmicLayer = $('cosmicEventLayer');
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    function spawnCosmicEvent() {
        if (!cosmicLayer || reduceMotion || document.hidden || Math.random() > .42) return;
        const kind = Math.random() < .55 ? 'wormhole' : 'shooting-star';
        const node = document.createElement('div'); node.className = 'cosmic-event ' + kind;
        if (kind === 'wormhole') node.innerHTML = '<span class="wormhole-halo"></span><span class="wormhole-core"></span><span class="wormhole-glint"></span>';
        else node.innerHTML = '<span class="shooting-trail"></span><span class="shooting-head"></span>';
        cosmicLayer.appendChild(node); setTimeout(() => node.remove(), kind === 'wormhole' ? 6500 : 3600);
    }
    function scheduleCosmicEvent() { setTimeout(() => { spawnCosmicEvent(); scheduleCosmicEvent(); }, 38000 + Math.random() * 52000); }
    if (!reduceMotion) scheduleCosmicEvent();
    // Start-up
    if (state.activeSession) {
        const s = state.activeSession;
        if (!s.paused) {
            s.remaining = Math.max(0, Math.ceil((s.endAt - now()) / 1000));
            if (s.remaining <= 0)
                state.activeSession = null;
            else
                sessionTicker = setInterval(tickSession, 500);
        }
    }
    renderAll();
    document.addEventListener('aflak:localechange', () => { updateClock(); renderHome(); });
    dailyQuote();
    setInterval(updateClock, 1000);
    reminderTicker = setInterval(checkReminders, 12000);
    checkReminders();
    // Export/import backup through the keyboard shortcut (Ctrl/Cmd+Shift+E) and footer status click.
    $('footerStatus').style.cursor = 'pointer';
    $('footerStatus').addEventListener('click', () => { const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'aflak-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Your AFLĀK backup is ready'); });
    document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        $('footerStatus').click();
    } });
})();
