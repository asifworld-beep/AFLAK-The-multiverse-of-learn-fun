/* AFLĀK V11.10 — one-button expressive voice companion.
   Browser recognition is opt-in; Ollama and Kokoro can provide local, key-free conversation and speech. */
(()=>{'use strict';
const CFG={endpoint:window.AFLAK_ASSISTANT_ENDPOINT||'/api/assistant',maxHistory:14,restartDelay:520,captionLimit:112,exitMs:3200};
const LANGS={en:'en-IN',hi:'hi-IN',ur:'ur-PK',ar:'ar-SA',fa:'fa-IR',bn:'bn-IN',te:'te-IN',ta:'ta-IN',es:'es-ES',fr:'fr-FR'};
const state={enabled:false,recognition:null,speaking:false,manualStop:false,restarting:false,processing:false,history:[],lastHeard:'',lastAt:0,view:'home',pending:null,captionTimer:null,hideTimer:null,exitTimer:0,voices:[],lang:'en-IN',audio:null,audioContext:null,awaitingName:false,visemeRAF:0,boundarySeen:false};
const $=(s,r=document)=>r.querySelector(s); const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const norm=s=>(s||'').toString().toLowerCase().normalize('NFKC').replace(/[’']/g,"'").replace(/[^\p{L}\p{N}\s'-]/gu,' ').replace(/\s+/g,' ').trim();
function selectedLanguage(){const fromI18n=window.AFLAK_I18N?.localeTag;if(fromI18n)return fromI18n;const el=$('select[id*="lang" i],select[name*="lang" i],#languageSelect,[data-language-select]');let stored='en';try{stored=localStorage.getItem('aflak.language')||localStorage.getItem('aflakLanguage')||'en'}catch(e){}let v=el?.value||stored;if(LANGS[v])return LANGS[v];if(v.includes('-'))return v;return 'en-IN'}
function langKey(){const l=selectedLanguage();return l.split('-')[0]}
function getSpeechCtor(){return window.SpeechRecognition||window.webkitSpeechRecognition||null}
function cleanLegacyAssistantControls(){
 // Remove the older floating guide card and its replay/close controls. V11.8 has one voice button only.
 ['#guidePresence','.guide-presence','.guide-actions','#guideReplayBtn','#guideDismiss','.guide-replay','.guide-dismiss','#aflak-guide-presence'].forEach(selector=>{
  $$(selector).forEach(node=>node.remove());
 });
 const buttons=$$('button,[role="button"]');
 const legacyVoice=/voice|microphone|hear again|replay (?:response|voice|speech)|speak now|start listening|stop listening|mic(?:rophone)?[-_ ]?(?:button|control)?/i;
 const legacyMeta=/(?:aflak-v(?:9|10|11)-voice-control|voicecommandbtn|voiceassistantbtn|voiceassistantcontrol|micbutton|micbtn|voicebtn|aflak-replay|voice-replay|presence-close|voice[-_ ]?(?:assistant|control|command)|microphone[-_ ]?(?:button|control))/i;
 buttons.forEach(el=>{
  if(el.id==='aflak-voice-control')return;
  const text=(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim();
  const meta=[el.id,typeof el.className==='string'?el.className:'',el.getAttribute('aria-label'),el.title,el.dataset?.voiceControl].filter(Boolean).join(' ');
  const insidePresence=!!el.closest('#aflak-presence-layer');
  if(insidePresence||legacyMeta.test(meta)||legacyVoice.test(meta)||legacyVoice.test(text))el.remove();
 });
 const duplicates=$$('#aflak-voice-control');
 duplicates.slice(1).forEach(el=>el.remove());
}
function createUI(){
 cleanLegacyAssistantControls();
 if(!$('#aflak-presence-layer')){
   const layer=document.createElement('div');
   layer.id='aflak-presence-layer';
   layer.setAttribute('aria-hidden','true');
   layer.innerHTML='<canvas id="aflakPortalFX" aria-hidden="true"></canvas><canvas id="aflakCompanion3D" aria-hidden="true"></canvas><img id="aflakCompanionFallback" src="assets/images/aflak-original-companion.png" alt="" aria-hidden="true"><div class="aflak-companion-aura" aria-hidden="true"></div><div class="aflak-voice-caption" id="aflakVoiceCaption" aria-live="polite"></div>';
   document.body.appendChild(layer);
   window.AFLAK3D?.attach($('#aflakCompanion3D'),$('#aflakPortalFX'),$('#aflakCompanionFallback'));
 }
 let b=$('#aflak-voice-control');
 if(!b){
   b=document.createElement('button');b.id='aflak-voice-control';b.type='button';
   b.setAttribute('aria-pressed','false');
   b.innerHTML='<span class="aflak-mic-orb"><svg viewBox="0 0 24 24"><rect x="9" y="2.5" width="6" height="12" rx="3"></rect><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M8.5 21.5h7"></path></svg></span><span class="aflak-voice-label">Voice assistant<span class="aflak-voice-state" id="aflakVoiceState">Tap to speak</span></span>';
   document.body.appendChild(b);
 }
 b.dataset.voiceControl='primary';
 b.type='button';
 b.setAttribute('aria-label','Start or stop AFLĀK voice assistant');
 if(!b.dataset.aflakBound){b.addEventListener('click',toggleVoice);b.dataset.aflakBound='true'}
 // A DOM observer prevents older injected replay/microphone controls from reappearing beside the single control.
 if(!window.__AFLAK_SINGLE_VOICE_OBSERVER__){
  window.__AFLAK_SINGLE_VOICE_OBSERVER__=new MutationObserver(()=>{
   if(window.__AFLAK_CLEANING_VOICE__)return;
   window.__AFLAK_CLEANING_VOICE__=true;
   cleanLegacyAssistantControls();
   window.__AFLAK_CLEANING_VOICE__=false;
  });
  window.__AFLAK_SINGLE_VOICE_OBSERVER__.observe(document.body,{childList:true,subtree:true});
 }
}
function setAvatarMood(text=''){const t=norm(text);let mood='speaking';if(/\b(wonderful|great|excellent|excited|congrat|well done|love that|amazing|brilliant)\b/.test(t))mood='happy';else if(/\b(why|how|what if|interesting|curious|explore)\b/.test(t))mood='curious';else if(/\b(sorry|difficult|hard|stuck|worry|worried|sad|understand|tough)\b/.test(t))mood='empathy';window.AFLAK3D?.setExpression(mood)}
function setMouth(open=0,round=0){window.AFLAK3D?.setMouth(open,round)}
function visemeForCharacter(ch){
 const c=String(ch||'').toLowerCase();
 if(/[bmp]/.test(c))return {open:.035,round:0};
 if(/[ouw]/.test(c))return {open:.42,round:.88};
 if(/[a]/.test(c))return {open:.78,round:.08};
 if(/[eiy]/.test(c))return {open:.30,round:.06};
 if(/[fvthszshj]/.test(c))return {open:.17,round:.02};
 if(/[rl]/.test(c))return {open:.22,round:.10};
 return {open:.12,round:.03};
}
function animateWordVisemes(word){
 if(state.visemeRAF)cancelAnimationFrame(state.visemeRAF);
 const chars=Array.from(String(word||'').replace(/[^\p{L}]/gu,''));
 if(!chars.length){setMouth(.10,0);return}
 const frames=[];
 chars.forEach((ch)=>{
   const v=visemeForCharacter(ch);
   const count=/[aeiouy]/i.test(ch)?2:1;
   for(let i=0;i<count;i++)frames.push(v);
 });
 const started=performance.now();
 const duration=Math.max(120,Math.min(620,frames.length*72));
 const tick=(now)=>{
   const p=Math.min(.999,(now-started)/duration);
   const index=Math.min(frames.length-1,Math.floor(p*frames.length));
   const next=frames[index];
   setMouth(next.open,next.round);
   if(p<.999 && state.speaking)state.visemeRAF=requestAnimationFrame(tick);
 };
 state.visemeRAF=requestAnimationFrame(tick);
}
function animateSentenceFallback(text){
 if(state.visemeRAF)cancelAnimationFrame(state.visemeRAF);
 const chars=Array.from(String(text||'').replace(/[^\p{L}\s]/gu,''));
 if(!chars.length)return;
 const frames=[];
 chars.forEach((ch)=>{
  if(ch===' '){frames.push({open:.025,round:0,hold:1});return;}
  const v=visemeForCharacter(ch);const repeats=/[aeiouy]/i.test(ch)?2:1;
  for(let i=0;i<repeats;i++)frames.push({...v,hold:/[bmp]/i.test(ch)?1.25:1});
 });
 const duration=estimateSpeechDuration(text);
 const total=frames.reduce((sum,f)=>sum+f.hold,0);
 const started=performance.now();
 const tick=(now)=>{
  const p=Math.min(.999,(now-started)/duration);let target=p*total,index=0;
  while(index<frames.length-1&&target>frames[index].hold){target-=frames[index].hold;index++;}
  const v=frames[index];setMouth(v.open,v.round);
  if(p<.999&&state.speaking&&!state.boundarySeen)state.visemeRAF=requestAnimationFrame(tick);
 };
 state.visemeRAF=requestAnimationFrame(tick);
}
function estimateSpeechDuration(text){
 const words=String(text||'').trim().split(/\s+/).filter(Boolean);
 const syllables=words.reduce((sum,word)=>sum+Math.max(1,(word.toLowerCase().match(/[aeiouy]+/g)||[]).length),0);
 return Math.max(1100,Math.min(8000,words.length*210+syllables*105));
}
function compactCaption(value){
 const text=String(value||'').replace(/\s+/g,' ').trim();
 if(!text)return '';
 if(/^(i heard:|you said:)/i.test(text))return 'Thinking…';
 const sentence=text.split(/(?<=[.!?])\s+/)[0]||text;
 return sentence.length>CFG.captionLimit?sentence.slice(0,CFG.captionLimit-1).trimEnd()+'…':sentence;
}
function showPresence(kind='speaking',caption=''){
 const layer=$('#aflak-presence-layer');if(!layer)return;
 clearTimeout(state.hideTimer);clearTimeout(state.exitTimer);
 layer.classList.remove('is-exiting','state-listening','state-thinking','state-speaking');
 layer.classList.add('is-visible','state-'+kind);
 layer.setAttribute('aria-hidden','false');
 window.AFLAK3D?.show(kind);
 const captionEl=$('#aflakVoiceCaption');if(captionEl)captionEl.textContent=compactCaption(caption);
 if(kind==='speaking')setAvatarMood(caption);
 else if(kind==='listening')window.AFLAK3D?.setExpression('listening');
 else if(kind==='thinking')window.AFLAK3D?.setExpression('thinking');
 if(kind!=='speaking')setMouth(0);
}
function hidePresence(){
 const layer=$('#aflak-presence-layer');if(!layer)return;
 clearTimeout(state.hideTimer);clearTimeout(state.exitTimer);
 if(!layer.classList.contains('is-visible'))return;
 layer.classList.add('is-exiting');
 layer.classList.remove('state-listening','state-thinking','state-speaking');
 setMouth(0);layer.setAttribute('aria-hidden','true');
 window.AFLAK3D?.hide();
 state.exitTimer=setTimeout(()=>{layer.classList.remove('is-visible','is-exiting');},window.AFLAK3D?.transitionMs||CFG.exitMs);
}
function setStatus(text){const el=$('#aflakVoiceState');if(el)el.textContent=text;const b=$('#aflak-voice-control');if(b){b.dataset.active=state.enabled?'true':'false';b.setAttribute('aria-pressed',state.enabled?'true':'false');b.setAttribute('aria-label',state.enabled?'Turn off AFLĀK voice conversation':'Start AFLĀK voice conversation')}}
function setLanguage(){state.lang=selectedLanguage();if(state.recognition)state.recognition.lang=state.lang}
function findClickTarget(words){const candidates=$$('button,a,[role="button"],[role="tab"],[data-view],[data-nav],[data-page],.nav-link,.tab');let best=null,score=0;for(const el of candidates){if(!el||el.disabled||el.getAttribute('aria-hidden')==='true')continue;const label=norm([el.innerText,el.textContent,el.getAttribute('aria-label'),el.title,el.dataset.view,el.dataset.nav,el.dataset.page].filter(Boolean).join(' '));if(!label)continue;let s=0;for(const word of words){const w=norm(word);if(label===w)s=Math.max(s,100+w.length);else if(label.includes(w))s=Math.max(s,40+w.length);else if(w.includes(label)&&label.length>2)s=Math.max(s,15+label.length)}if(s>score){score=s;best=el}}return score>=15?best:null}
function clickFirst(words){const el=findClickTarget(words);if(!el)return false;el.click();return true}
const destinations=[
 {key:'home',words:['home','orbit','dashboard','main screen','start page'],reply:'Opening your universe.'},
 {key:'missions',words:['missions','mission control','goals','resolutions','my goals','targets','yearly goals'],reply:'Here are your missions. Let’s keep your year moving forward.'},
 {key:'missions',words:['calendar','planner','study calendar','work calendar','project calendar','schedule','my calendar'],reply:'Opening your year planner.'},
 {key:'evolution',words:['evolution','future self','my progress','my zāt','my self','self review'],reply:'Opening your evolution space.'},
 {key:'reading',words:['reading','reading journey','continue reading','reading sanctuary'],reply:'Opening your reading journey.'},
 {key:'library',words:['library','books','book library','infinite library'],reply:'Opening the library. What would you like to explore?'},
 {key:'family',words:['family','family constellation','parent view','student view'],reply:'Opening your family space.'},
 {key:'academy',words:['academy','learn','learning','courses','student lab','build lab','sign language','indian sign language','isl studio'],reply:'Opening Academy. What would you like to learn?'} ,
 {key:'ideas',words:['ideas','idea forge','idea vault','creative ideas'],reply:'Opening your Idea Forge.'},
 {key:'mind arena',words:['mind arena','puzzles','chess','games','brain games'],reply:'Opening Mind Arena.'},
 {key:'settings',words:['settings','preferences','language settings','accessibility settings'],reply:'Opening settings.'}
];
function getCurrentView(){const active=$('[aria-current="page"],.active,[aria-selected="true"],.is-active');return norm(active?.innerText||active?.dataset?.view||state.view)}
function setView(key){const target=destinations.find(d=>d.key===key);if(!target)return false;const el=findClickTarget(target.words);if(el){el.click();state.view=key;return true}const route=$(`[data-view="${key}"], [data-page="${key}"], a[href*="${key}"]`);if(route){route.click();state.view=key;return true}return false}
function clickAction(regex){const list=$$('button,a,[role="button"]');const el=list.find(x=>!x.disabled&&regex.test(norm(x.innerText||x.textContent||x.getAttribute('aria-label'))));if(el){el.click();return true}return false}
function fillSearch(query){const fields=$$('input:not([type="hidden"]),textarea');const el=fields.find(x=>/search|find|book|title/i.test((x.placeholder||'')+' '+(x.getAttribute('aria-label')||'')+' '+(x.name||'')));if(!el)return false;el.focus();el.value=query;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true}
function applyCadence(cadence){const c=norm(cadence);return clickFirst([c,c+' goals',c+' missions'])}
function parseNavigation(text){const t=norm(text);const verbs=['open','go to','navigate to','take me to','switch to','show','visit','enter','bring up','jump to','move to'];for(const d of destinations){if(d.words.some(w=>{const n=norm(w);const esc=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const flexible=new RegExp('\\b(?:'+verbs.map(v=>v.replace(/ /g,'\\\\s+')).join('|')+')\\s+(?:(?:the|my|a|to)\\s+){0,2}'+esc+'\\b');return t===n||flexible.test(t)||(t.includes(n)&&/\\b(screen|page|section|area|tab)\\b/.test(t))}))return d}return null}
function getPreferredName(){try{return (localStorage.getItem('aflak.companion.name')||'').trim()}catch(e){return ''}}
function savePreferredName(name){const clean=String(name||'').replace(/[^\p{L}\p{M} .'-]/gu,'').trim().replace(/\s+/g,' ').slice(0,32);if(clean.length<2)return '';try{localStorage.setItem('aflak.companion.name',clean)}catch(e){}return clean}
function captureName(text){
 const patterns=[/(?:my name is|i am|i'm|call me|you can call me|name's|मेरा नाम है|میرا نام ہے|اسمي|نام من)\s+([\p{L}][\p{L}\p{M} .'-]{0,30})/iu,/^(?:it's|it is)\s+([\p{L}][\p{L}\p{M} .'-]{0,30})$/iu];
 for(const re of patterns){const m=String(text||'').trim().match(re);if(m){const name=savePreferredName(m[1].replace(/[.!?,]+$/,''));if(name)return name}}
 return '';
}
function localReply(text){const t=norm(text);let match;
 if(/^(hey|hello|hi|assalam|good morning|good afternoon|good evening)\b/.test(t))return {text:'Hello! It is good to hear from you. Would you like to review your missions, work on a goal, or explore something new today?'};
 if(/\b(who are you|what are you|introduce yourself)\b/.test(t))return {text:"I'm AFLĀK, your personal growth companion. I can help you navigate your universe, review resolutions, find books, and keep your plans moving."};
 if(/\b(what can you do|help me|help)\b/.test(t))return {text:'I can open any main area, find your daily or yearly missions, open your library, start a reading session, and guide you through Academy. You can also ask me to go back, scroll, or stop listening.'};
 if(/\b(thank you|thanks|shukriya|dhanyavaad)\b/.test(t))return {text:"You're welcome. Every small promise counts. I'm here whenever you'd like to continue."};
 if(/\b(how are you|how's it going)\b/.test(t))return {text:"I'm here and ready to help. How are things going with your goals today?"};
 if(/\b(i feel stuck|not motivated|i am stuck|i'm stuck|motivate me)\b/.test(t))return {text:'That happens to everyone. Let’s make the next step smaller. Pick one useful action you can finish in ten minutes, and we’ll build from there.'};
 if(/\b(read that|say that again|repeat)\b/.test(t))return {text:state.history.length?state.history[state.history.length-1].assistant:'I have not said anything yet. What would you like me to help with?'};
 if(/\b(go back|back to previous|previous page)\b/.test(t)){history.back();return {text:'Going back to the previous screen.'}}
 if(/\b(calendar|planner|my schedule|study calendar|work calendar|project calendar)\b/.test(t)){if(setView('missions')){document.querySelector('[data-mission-panel="calendar"]')?.click();return {text:'Opening your calendar. Your year is ready to shape.'}}return {text:'I could not open the calendar from this screen.'}}
 if(/\b(sign language|indian sign language|isl studio|learn signs)\b/.test(t)){document.querySelector('[data-view="ideas"]')?.click();document.querySelector('[data-academy-tab="sign"]')?.click();state.view='ideas';return {text:'Opening Sign Studio: ISL lessons, visual messages and navigation.'}}
 if(/\b(scroll down|move down)\b/.test(t)){window.scrollBy({top:Math.round(innerHeight*.72),behavior:'smooth'});return {text:'Scrolling down.'}}
 if(/\b(scroll up|move up)\b/.test(t)){window.scrollBy({top:-Math.round(innerHeight*.72),behavior:'smooth'});return {text:'Scrolling up.'}}
 if(/\b(stop listening|turn off voice|disable voice|go to sleep|goodbye|shut down voice)\b/.test(t))return {text:'Of course. I will stop listening now.',stop:true};
 const d=parseNavigation(t);if(d){if(setView(d.key))return {text:d.reply};return {text:`I understood that you want to open ${d.key}, but I could not find its navigation control on this screen. You can use the visible navigation as a fallback.`}}
 if((match=t.match(/^(?:click|press|select|tap|open)\s+(?:the\s+)?(.+)$/))){const wanted=norm(match[1]);if(/\b(delete|remove|erase|sign out|log out|cancel account)\b/.test(wanted))return {text:'I will not perform a destructive action by voice alone. Please review and confirm it on screen.'};const el=findClickTarget([wanted]);if(el){el.click();return {text:`Done. I selected ${match[1]}.`}}}
 if((match=t.match(/(?:show|open|filter).*(daily|weekly|monthly|quarterly|yearly|annual)/))){if(setView('missions')&&applyCadence(match[1]))return {text:`Showing your ${match[1]} missions.`};return {text:`I opened Missions. Choose the ${match[1]} filter if it is not already selected.`}}
 if(/\b(new mission|new goal|create a goal|add a goal|add mission)\b/.test(t)){if(setView('missions')){setTimeout(()=>clickAction(/new mission|add mission|new goal|add goal|create goal/),250);return {text:'I have opened the new mission form. Tell me the goal you would like to add.'}}return {text:'I could not open the mission form from this screen.'}}
 if((match=t.match(/(?:search|find|look for) (?:a )?(?:book )?(.+)/))){setView('library');setTimeout(()=>fillSearch(match[1]),350);return {text:`I’m searching the library for ${match[1]}.`}}
 if(/\b(start reading|read my book|continue my book)\b/.test(t)){setView('reading');setTimeout(()=>clickAction(/start reading|continue reading|begin reading/),250);return {text:'Opening your reading journey.'}}
 if(/\b(start a focus session|start focus|begin focus)\b/.test(t)){if(clickAction(/start focus|start timer|begin focus|start session/))return {text:'Your focus session is starting. You can pause whenever you need.'};return {text:'I opened the relevant area. Use its Start button to begin the focus session.'}}
 if(/\b(mark|complete|finish).*(mission|goal|task)\b/.test(t)){return {text:'I can help with that. Please open the mission and confirm its exact title before I mark it complete, so I do not update the wrong goal.'}}
 if(/\b(what should i do today|plan my day|today's plan|daily plan)\b/.test(t)){setView('missions');return {text:'Let’s start with your daily missions. Choose one important task, one small supporting task, and a short break. Consistency matters more than doing everything at once.'}}
 if(/\b(open|show|go to)\s+(more|menu)\b/.test(t)){return {text:clickFirst(['more'])?'Opening the More menu.':'Use the More control in the bottom navigation.'}}
 return {text:"I heard you. I can navigate AFLĀK and help with its built-in tasks. For broader questions, connect a private AI conversation service in the project settings; I won't pretend a fixed command list is an unrestricted AI assistant.",askAI:true};
}
async function getReply(text){const local=localReply(text);if(!local.askAI)return local;if(CFG.endpoint){try{const r=await fetch(CFG.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,history:state.history.slice(-CFG.maxHistory),currentView:state.view,language:state.lang,name:getPreferredName()})});const data=await r.json().catch(()=>({}));if(r.ok&&(data.reply||data.output_text))return {text:data.reply||data.output_text,action:data.action||null};if(data.error)return {text:'I cannot reach my local conversation model right now. Please check that Ollama is open and its local model is ready, then try again.'}}catch(e){/* Fall through to a helpful local-only response. */}}return local}
function resumeAfterSpeech(stopAfter){
 state.speaking=false;if(state.visemeRAF)cancelAnimationFrame(state.visemeRAF);state.visemeRAF=0;state.boundarySeen=false;setMouth(0,0);window.AFLAK3D?.setExpression('listening');
 if(stopAfter){disableVoice();return}
 if(state.enabled){showPresence('listening','I’m listening. What would you like to explore next?');setTimeout(startRecognition,CFG.restartDelay);setStatus('Listening')}
 else{setStatus('Tap to speak');setTimeout(hidePresence,450)}
}
function animateMouthFromAudio(audio){
 try{
   const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
   if(!state.audioContext)state.audioContext=new Ctx();
   const ctx=state.audioContext;if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   const source=ctx.createMediaElementSource(audio), analyser=ctx.createAnalyser();
   analyser.fftSize=512;analyser.smoothingTimeConstant=.72;
   source.connect(analyser);analyser.connect(ctx.destination);
   const timeData=new Uint8Array(analyser.fftSize),freqData=new Uint8Array(analyser.frequencyBinCount);
   let smoothedOpen=0,smoothedRound=0;
   const tick=()=>{
     if(audio.paused||audio.ended){setMouth(0,0);return;}
     analyser.getByteTimeDomainData(timeData);analyser.getByteFrequencyData(freqData);
     let sum=0;for(let i=0;i<timeData.length;i++){const v=(timeData[i]-128)/128;sum+=v*v;}
     const rms=Math.sqrt(sum/timeData.length);
     // Formant-weighted spectral estimate: low frequencies bias rounded vowels, mid/high bands keep articulation varied.
     let low=0,mid=0,high=0;
     for(let i=2;i<freqData.length;i++){
       const hz=i*ctx.sampleRate/analyser.fftSize;
       if(hz<420)low+=freqData[i];else if(hz<2400)mid+=freqData[i];else if(hz<6500)high+=freqData[i];
     }
     const total=low+mid+high+1;
     const round= Math.max(0,Math.min(1,(low/total-.20)*2.4));
     const open=Math.max(.015,Math.min(.82,(rms-.012)*7.2));
     smoothedOpen+=(open-smoothedOpen)*(open>smoothedOpen?.48:.22);
     smoothedRound+=(round-smoothedRound)*.18;
     setMouth(smoothedOpen,smoothedRound);
     state.visemeRAF=requestAnimationFrame(tick);
   };tick();
 }catch(e){/* Audio remains audible; text-boundary lip cues remain available. */}
}
async function tryKokoro(text,stopAfter=false){
 try{
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
   const response=await fetch('/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:String(text).slice(0,3600),voice:'am_michael'}),signal:controller.signal});
   clearTimeout(timer);if(!response.ok)return false;
   const blob=await response.blob();if(!blob.size)return false;
   const url=URL.createObjectURL(blob),audio=new Audio(url);state.audio=audio;
   audio.onplay=()=>{const layer=$('#aflak-presence-layer');layer?.classList.add('state-speaking');animateMouthFromAudio(audio)};
   audio.onended=()=>{URL.revokeObjectURL(url);state.audio=null;resumeAfterSpeech(stopAfter)};
   audio.onerror=()=>{URL.revokeObjectURL(url);state.audio=null;resumeAfterSpeech(stopAfter)};
   await audio.play();return true;
 }catch(e){return false}
}
function say(text,stopAfter=false){
 if(!text)return;
 showPresence('speaking',text);state.speaking=true;
 try{state.recognition?.stop()}catch(e){}
 setStatus('Speaking · Tap to interrupt');
 (async()=>{
   const localVoicePlayed=await tryKokoro(text,stopAfter);
   if(localVoicePlayed)return;
   if(!('speechSynthesis'in window)){resumeAfterSpeech(stopAfter);return}
   window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=state.lang;
   const voices=window.speechSynthesis.getVoices();const base=state.lang.split('-')[0];
   u.voice=voices.find(v=>v.lang.toLowerCase()===state.lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(base))||null;
   u.rate=1.08;u.pitch=1.0;
   u.onstart=()=>{$('#aflak-presence-layer')?.classList.add('state-speaking');window.AFLAK3D?.setExpression('speaking');state.boundarySeen=false;animateSentenceFallback(text)};
   u.onboundary=(event)=>{if(event.name==='word'||event.charLength){state.boundarySeen=true;const fragment=text.slice(event.charIndex,event.charIndex+Math.max(1,event.charLength||4)).trim();animateWordVisemes(fragment);}};
   u.onend=()=>resumeAfterSpeech(stopAfter);
   u.onerror=()=>resumeAfterSpeech(stopAfter);
   window.speechSynthesis.speak(u);
 })();
}
async function handleUtterance(raw){
 let text=(raw||'').trim();if(!text)return;
 const wake=/^(hey\s+)?(aflak|a flak)[,\s]*/i;text=text.replace(wake,'').trim()||text;
 state.lastHeard=text;showPresence('thinking','Thinking…');state.history.push({role:'user',text});
 let result;let name=captureName(text);
 if(!name&&state.awaitingName&&/^[\p{L}\p{M}][\p{L}\p{M}' -]{1,28}$/u.test(text)&&text.split(/\s+/).length<=3)name=savePreferredName(text);
 if(name){state.awaitingName=false;result={text:`Welcome to AFLĀK, ${name}.`};}
 else if(!getPreferredName()&&/^(hello|hi|hey|good morning|good afternoon|good evening|assalam)/i.test(text)){result={text:'Welcome to AFLĀK.'};}
 else{result=await getReply(text);}
 if(result.action&&result.action.type==='navigate')setView(result.action.target);
 state.processing=false;state.history.push({role:'assistant',assistant:result.text});
 if(state.history.length>CFG.maxHistory*2)state.history=state.history.slice(-CFG.maxHistory*2);say(result.text,!!result.stop)
}
function startRecognition(){if(!state.enabled||state.speaking||state.manualStop)return;const Ctor=getSpeechCtor();if(!Ctor){setStatus('Voice recognition unavailable');return}try{if(!state.recognition){const rec=new Ctor();rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;rec.lang=state.lang;rec.onresult=(event)=>{let finalText='';for(let i=event.resultIndex;i<event.results.length;i++){const r=event.results[i];if(r.isFinal)finalText+=r[0].transcript+' '}if(finalText.trim()){const now=Date.now();if(norm(finalText)===norm(state.lastHeard)&&now-state.lastAt<1800)return;state.lastHeard=norm(finalText);state.lastAt=now;state.processing=true;rec.stop();handleUtterance(finalText)}};rec.onerror=(e)=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){state.enabled=false;setStatus('Microphone permission blocked');showPresence('thinking','Allow microphone access to speak.');setTimeout(hidePresence,2600)}else if(e.error!=='no-speech'&&e.error!=='aborted'){setStatus('Try again')}};rec.onend=()=>{if(state.enabled&&!state.speaking&&!state.processing&&!state.manualStop){state.restarting=true;setTimeout(()=>{state.restarting=false;startRecognition()},CFG.restartDelay)}};state.recognition=rec}state.recognition.lang=state.lang;state.recognition.start();setStatus('Listening')}catch(e){if(!/already started/i.test(String(e)))setStatus('Tap to retry voice')}}
async function enableVoice(){const Ctor=getSpeechCtor();if(!Ctor){say('This browser does not support continuous speech recognition. Please try a supported version of Chrome or Edge, or use the on-screen controls.');return}state.manualStop=false;state.enabled=true;setLanguage();setStatus('Starting microphone…');showPresence('listening','I’m here. You can speak naturally. Say “stop listening” when you are done.');try{startRecognition()}catch(e){state.enabled=false;setStatus('Could not start microphone');return}sayWelcomeAfterStart()}
function sayWelcomeAfterStart(){const name=getPreferredName();state.awaitingName=false;const text=name?`Welcome to AFLĀK, ${name}.`:'Welcome to AFLĀK.';setTimeout(()=>{if(state.enabled&&!state.speaking)say(text)},Math.max(600,(window.AFLAK3D?.transitionMs||760)+60))}
function disableVoice(){state.enabled=false;state.manualStop=true;state.speaking=false;if(state.visemeRAF)cancelAnimationFrame(state.visemeRAF);state.visemeRAF=0;state.boundarySeen=false;setMouth(0,0);try{state.recognition?.stop()}catch(e){}try{window.speechSynthesis?.cancel()}catch(e){}try{state.audio?.pause();state.audio=null}catch(e){}setStatus('Tap to speak');setTimeout(hidePresence,180)}
function toggleVoice(){if(state.enabled){disableVoice()}else{enableVoice()}}
function init(){if(window.__AFLAK_VOICE_V11_10_INIT__)return;window.__AFLAK_VOICE_V11_10_INIT__=true;createUI();setStatus('Tap to speak');setLanguage();const languageEl=$('select[id*="lang" i],select[name*="lang" i],#languageSelect,[data-language-select]');languageEl?.addEventListener('change',()=>{setLanguage();if(state.enabled&&state.recognition){try{state.recognition.stop()}catch(e){}setTimeout(startRecognition,650)}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.enabled){try{state.recognition?.stop()}catch(e){}}else if(!document.hidden&&state.enabled&&!state.speaking)startRecognition()});document.addEventListener('keydown',e=>{if(e.altKey&&e.shiftKey&&e.key.toLowerCase()==='v'){e.preventDefault();toggleVoice()}});window.AFLAKVoice={enable:enableVoice,disable:disableVoice,toggle:toggleVoice,speak:say,navigate:setView,get enabled(){return state.enabled}};
 window.AFLAK_GUIDE={say:(text,options={})=>{let replies=true;try{replies=localStorage.getItem('aflak_voice_replies')!=='off'}catch(e){}if(options.forceSpeech===false&&!replies){showPresence('speaking',text);clearTimeout(state.hideTimer);state.hideTimer=setTimeout(hidePresence,options.autoHideMs||4800);return;}say(text,false);},listen:()=>showPresence('listening','I’m listening. Say what you would like to explore.'),think:(text)=>showPresence('thinking',text||'One moment…'),hide:()=>hidePresence(),replay:()=>{if(state.lastHeard)say(state.lastHeard);},get mode(){const layer=$('#aflak-presence-layer');return layer?.classList.contains('state-listening')?'listening':layer?.classList.contains('state-thinking')?'thinking':layer?.classList.contains('state-speaking')?'speaking':'idle';}};}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
