(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const backdrop = $('gestureBackdrop');
  const video = $('gestureVideo');
  if (!backdrop || !video) return;
  let stream = null;
  let recognizer = null;
  let raf = 0;
  let lastVideoTime = -1;
  let candidate = '';
  let candidateSince = 0;
  let lastActionAt = 0;
  let latched = false;
  let stopping = false;
  const mappings = {
    Open_Palm: { view:'home', label:'Home' },
    Thumb_Up: { view:'missions', label:'Missions' },
    Victory: { view:'ideas', label:'Academy' },
    Pointing_Up: { view:'library', label:'Library' }
  };
  function status(text) { $('gestureStatus').textContent = text; }
  function open() { backdrop.classList.add('open'); backdrop.setAttribute('aria-hidden','false'); }
  function close() { stop(); backdrop.classList.remove('open'); backdrop.setAttribute('aria-hidden','true'); }
  function navigate(view, label) {
    const button = document.querySelector(`[data-view="${view}"]`);
    if (button) button.click();
    window.AFLAK_GUIDE?.say(`Opening ${label}`, { title:'Gesture shortcut' });
    status(`Recognised ${label} · camera remains on. Release your hand, then hold another pose to navigate again.`);
  }
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) { status('Camera access requires a secure context such as HTTPS or localhost.'); return; }
    $('gestureStart').disabled = true;
    status('Requesting camera permission…');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio:false, video:{ facingMode:'user', width:{ideal:640}, height:{ideal:480} } });
      video.srcObject = stream;
      await video.play();
      $('gesturePlaceholder').hidden = true;
      status('Loading hand gesture model…');
      const visionModule = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/vision_bundle.mjs');
      const vision = await visionModule.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm');
      const model = 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';
      try {
        recognizer = await visionModule.GestureRecognizer.createFromOptions(vision, { baseOptions:{ modelAssetPath:model, delegate:'GPU' }, runningMode:'VIDEO', numHands:1 });
      } catch (gpuError) {
        recognizer = await visionModule.GestureRecognizer.createFromOptions(vision, { baseOptions:{ modelAssetPath:model, delegate:'CPU' }, runningMode:'VIDEO', numHands:1 });
      }
      stopping = false;
      $('gestureStop').disabled = false;
      status('Gesture controls active · hold a pose for about one second.');
      loop();
    } catch (error) {
      stop();
      const message = error?.name === 'NotAllowedError' ? 'Camera permission was declined. You can use touch or voice instead.' : 'Could not start gesture recognition. Check your connection, browser and camera, then try again.';
      status(message);
    } finally {
      $('gestureStart').disabled = false;
    }
  }
  function loop() {
    if (stopping || !recognizer) return;
    if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
      lastVideoTime = video.currentTime;
      try {
        const result = recognizer.recognizeForVideo(video, performance.now());
        const top = result.gestures?.[0]?.[0];
        const name = top?.categoryName || '';
        const score = top?.score || 0;
        if (name && name !== 'None' && score >= 0.78) {
          if (latched) { candidate = name; }
          else if (candidate !== name) { candidate = name; candidateSince = performance.now(); }
          if (!latched && performance.now() - candidateSince > 1050 && performance.now() - lastActionAt > 3300 && mappings[name]) {
            lastActionAt = performance.now();
            latched = true;
            navigate(mappings[name].view, mappings[name].label);
          }
        } else { candidate = ''; candidateSince = 0; latched = false; }
      } catch { /* Ignore a single bad frame; the next camera frame may recover. */ }
    }
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    stopping = true;
    cancelAnimationFrame(raf);
    raf = 0;
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    video.pause();
    video.srcObject = null;
    if (recognizer) { try { recognizer.close(); } catch {} }
    recognizer = null;
    $('gestureStop').disabled = true;
    $('gesturePlaceholder').hidden = false;
    $('gestureStart').disabled = false;
    status('Camera off · no hand tracking running');
  }
  $('gestureStart').addEventListener('click', start);
  $('gestureStop').addEventListener('click', stop);
  $('gestureClose').addEventListener('click', close);
  $('signOpenHandShortcuts')?.addEventListener('click', open);
  $('moreGestureBtn')?.addEventListener('click', () => { $('mobileMorePanel')?.classList.remove('open'); $('mobileMorePanel')?.setAttribute('aria-hidden','true'); open(); });
  backdrop.addEventListener('click', event => { if (event.target === backdrop) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && backdrop.classList.contains('open')) close(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
})();
