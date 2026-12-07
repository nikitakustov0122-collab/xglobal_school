// Keep short Russian prepositions, conjunctions and particles with the next word.
// Text only: never rewrite URLs, form values, identifiers or HTML attributes.
function glueShortWords(text) {
  return String(text).replace(/(?<![\p{L}\p{N}_])((?:из-за|из-под|без|для|при|про|под|над|перед|через|между|обо|об|во|ко|со|из|от|до|по|на|за|не|ни|но|да|или|либо|[авикосу]))[ \t]+(?=[«„“"(\[]?[\p{L}\p{N}])/giu, '$1\u00a0');
}

function polishTypography(root=document.body) {
  if (!root) return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let node;
  while ((node=walker.nextNode())) {
    if (!node.parentElement || node.parentElement.closest('script,style,textarea,input,select,code,pre,[contenteditable],[data-no-typography]')) continue;
    const next=glueShortWords(node.nodeValue);
    if(next!==node.nodeValue)node.nodeValue=next;
  }
}

function renderTranslation(el) {
  const key=el.dataset.i18n;
  let text=glueShortWords(t(key));
  const phrases=(DATA.emphasis?.[currentLang]?.[key]||[]).map(glueShortWords);
  el.replaceChildren();
  while (text) {
    const match=phrases.map(phrase=>({phrase,index:text.indexOf(phrase)})).filter(m=>m.index>=0).sort((a,b)=>a.index-b.index||b.phrase.length-a.phrase.length)[0];
    if(!match){el.append(document.createTextNode(text));break;}
    el.append(document.createTextNode(text.slice(0,match.index)));
    const strong=document.createElement('strong');strong.textContent=match.phrase;el.append(strong);
    text=text.slice(match.index+match.phrase.length);
  }
}


const DATA = window.XGLOBAL_DATA || {};
const I18N = DATA.translations || {};
const TEAM_MEMBERS = DATA.members || [];
const REVIEWS = DATA.reviews || [];
const CASES = DATA.cases || [];
const HOME_IMAGES = DATA.homeImages || DATA.promImages || [];
const PROM_IMAGES = DATA.promImages || [];
let currentLang = (()=>{try{return localStorage.getItem('xglobal_lang')}catch{return null}})() || 'ru';
if(!I18N[currentLang]) currentLang = 'ru';
const qs=(s,p=document)=>p.querySelector(s); const qsa=(s,p=document)=>[...p.querySelectorAll(s)];
const t=(k)=> (I18N[currentLang] && I18N[currentLang][k]) || (I18N.ru && I18N.ru[k]) || k;
function icon(name){const map={phone:'<svg viewBox="0 0 24 24" fill="none"><path d="M7.2 4.1c.5-.5 1.2-.6 1.8-.3l2 1c.8.4 1.1 1.3.8 2.1l-.7 1.7c-.1.3 0 .6.2.8l3 3c.2.2.5.3.8.2l1.7-.7c.8-.3 1.7 0 2.1.8l1 2c.3.6.2 1.3-.3 1.8l-1.1 1.1c-.8.8-2 1.1-3.1.8-2.1-.6-4.3-2-6.4-4.1s-3.5-4.3-4.1-6.4c-.3-1.1 0-2.3.8-3.1L7.2 4.1Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',email:'<svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16v10H4V7Zm0 .6 8 5 8-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',telegram:'<svg viewBox="0 0 24 24" fill="none"><path d="m19.9 5.2-2.6 13c-.2.9-.8 1.1-1.5.7l-4.2-3.1-2 2c-.2.2-.4.4-.9.4l.3-4.3 7.8-7c.3-.3-.1-.4-.5-.2l-9.7 6.1-4.2-1.3c-.9-.3-1-.9.2-1.4l16.4-6.3c.8-.3 1.5.2 1.2 1.4Z" fill="currentColor"/></svg>',vk:'<svg viewBox="0 0 24 24" fill="none"><path d="M12.73 16.27c-4.8 0-7.53-3.29-7.64-8.77h2.4c.08 4.03 1.86 5.74 3.28 6.09V7.5h2.27v3.48c1.4-.15 2.88-1.73 3.38-3.48h2.27c-.38 2.15-1.98 3.73-3.12 4.38 1.14.53 2.96 1.92 3.65 4.39H16.7c-.54-1.68-1.9-2.97-3.66-3.15v3.15h-.31Z" fill="currentColor"/></svg>',arrow:'<svg viewBox="0 0 24 24" fill="none"><path d="M6 12h12M13 5l7 7-7 7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'}; return map[name]||'';}
function applyI18n(){document.documentElement.lang=currentLang; qsa('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n)); document.title=t('site.title'); const desc=qs('meta[name="description"]'); if(desc) desc.setAttribute('content', t('site.desc')); qsa('[data-lang-choice]').forEach(el=>el.classList.toggle('active', el.dataset.langChoice===currentLang)); renderDynamic();}
function setLang(lang){currentLang=lang; localStorage.setItem('xglobal_lang', lang); applyI18n();}
function initMenu(){const b=qs('.menu-btn'), d=qs('.mobile-drawer'), bg=qs('.drawer-backdrop'); if(!b) return; const close=()=>{b.classList.remove('open');d.classList.remove('open');bg.classList.remove('open');document.body.classList.remove('lock')}; const open=()=>{b.classList.add('open');d.classList.add('open');bg.classList.add('open');document.body.classList.add('lock')}; b.addEventListener('click', ()=> b.classList.contains('open')?close():open()); bg.addEventListener('click', close); qsa('.mobile-drawer a').forEach(a=>a.addEventListener('click', close));}
function modal(html){qs('#modalContent').innerHTML=html; qs('#modalLayer').classList.add('open'); document.body.classList.add('lock');}
function closeModal(){qs('#modalLayer').classList.remove('open'); qs('#modalContent').innerHTML=''; document.body.classList.remove('lock');}
function initModal(){qs('#modalClose').addEventListener('click', closeModal); qs('#modalLayer').addEventListener('click',(e)=>{if(e.target.id==='modalLayer') closeModal()}); document.addEventListener('keydown',(e)=>{if(e.key==='Escape') closeModal()});}

function openLightbox(src,type='image'){modal(`<div class="lightbox">${type==='video'?`<video controls autoplay playsinline src="${src}"></video>`:`<img src="${src}" alt="X.Global">`}</div>`)}
function renderHomeReviews(){const wrap=qs('#homeReviews'); if(!wrap) return; wrap.innerHTML=REVIEWS.slice(0,3).map(r=>`<article class="card review-card"><blockquote>${r[currentLang].title}</blockquote><div class="review-meta">${r[currentLang].meta}</div><p>${r[currentLang].excerpt}</p><button class="review-open" data-img="${r.img}">${t('reviews.open')} ${icon('arrow')}</button></article>`).join(''); qsa('.review-open',wrap).forEach(b=>b.addEventListener('click',()=>openLightbox(b.dataset.img)));}
function renderHomeGallery(){const wrap=qs('#homeGallery'); if(!wrap) return; wrap.innerHTML=HOME_IMAGES.map(src=>`<button class=\"media-tile\" data-src=\"${src}\"><img src=\"${src}\" alt=\"X.Global\" loading=\"lazy\"></button>`).join(''); qsa('.media-tile',wrap).forEach(b=>b.addEventListener('click',()=>openLightbox(b.dataset.src)));}
function memberCard(m){return `<article class="card tutor-card ${m.leader?'leader-large':''}"><img class="portrait ${m.leader?'portrait-large':''}" src="${m.thumb||m.img}" alt="${m[currentLang].name}"><div class="tutor-copy"><div class="tag">${m[currentLang].role}</div><h3>${m[currentLang].name}</h3><p class="subject-line">${m[currentLang].subjects}</p><p>${m[currentLang].short}</p><button class="link-btn" data-member="${m.id}">${t('team.more')}</button></div></article>`;}
function renderHomeTeam(){const wrap=qs('#homeLeaders'); if(!wrap) return; wrap.innerHTML=TEAM_MEMBERS.filter(m=>m.leader).map(m=>`<article class="card leader-card"><img class="portrait portrait-${m.id}" src="${m.img}" alt="${m[currentLang].name}"><div><div class="tag">${m[currentLang].role}</div><h3>${m[currentLang].name}</h3><p>${m[currentLang].short}</p><a class="card-link" href="team.html">${t('team.more')}</a></div></article>`).join('') + `<article class="card team-group"><img src="assets/media/prom/prom_media2.webp" alt="X.Global team"><div class="overlay-caption"><h3>${t('allteam')}</h3><a class="card-link" href="team.html">${t('teachers.go')}</a></div></article>`;}
function openMember(id){const m=TEAM_MEMBERS.find(x=>x.id===id); if(!m) return; const d=m[currentLang]; modal(`<div class="member-modal"><img src="${m.img}" alt="${d.name}"><div><div class="tag">${d.role}</div><h2>${d.name}</h2><p class="subject-line">${d.subjects}</p><p>${d.bio}</p><ul class="fact-list">${d.facts.map(f=>`<li>${f}</li>`).join('')}</ul><button class="btn btn-primary" id="memberTrial">${t('team.cta')}</button></div></div>`); qs('#memberTrial').addEventListener('click', openTrial);}
function renderTeamPage(){const leaders=qs('#teamLeaders'), teachers=qs('#teamTeachers'); if(!leaders||!teachers) return; leaders.innerHTML=TEAM_MEMBERS.filter(m=>m.leader).map(memberCard).join(''); teachers.innerHTML=TEAM_MEMBERS.filter(m=>!m.leader).map(memberCard).join(''); qsa('[data-member]').forEach(b=>b.addEventListener('click',()=>openMember(b.dataset.member)));}
function renderCases(){const wrap=qs('#casesList'); if(!wrap) return; const posterFor=(src)=>src.replace(/\.mp4$/,'-poster.jpg'); wrap.innerHTML=CASES.map(c=>`<article class="card case-card"><div class="case-top"><div class="case-metric"><span>${c.stat}</span><small>${currentLang==='ru'?c.stat_caption_ru:c.stat_caption_en}</small></div><div class="case-copy"><h3>${c[currentLang].title}</h3><p class="case-subtitle">${c[currentLang].subtitle}</p><p>${c[currentLang].text}</p></div></div><div class="mini-gallery">${c.media.map(src=>src.endsWith('.mp4')?`<button class="media-tile small video-tile" data-type="video" data-src="${src}"><img class="video-poster" src="${posterFor(src)}" alt="Video preview" loading="lazy"><span class="play-badge" aria-hidden="true">▶</span></button>`:`<button class="media-tile small" data-type="image" data-src="${src}"><img src="${src}" alt="case"></button>`).join('')}</div></article>`).join(''); qsa('.mini-gallery .media-tile',wrap).forEach(b=>b.addEventListener('click',()=>openLightbox(b.dataset.src, b.dataset.type || 'image')));}
function renderAdvReviews(){const wrap=qs('#reviewsPager'); if(!wrap) return; const groups=[REVIEWS.slice(0,3),REVIEWS.slice(3,6),REVIEWS.slice(6,8)]; wrap.innerHTML=`<div class="review-track">${groups.map(group=>`<div class="review-page">${group.map(r=>`<article class="card review-card"><blockquote>${r[currentLang].title}</blockquote><div class="review-meta">${r[currentLang].meta}</div><p>${r[currentLang].excerpt}</p><button class="review-open" data-img="${r.img}">${t('reviews.open')} ${icon('arrow')}</button></article>`).join('')}</div>`).join('')}</div><div class="gallery-controls"><button class="icon-btn" data-dir="prev">←</button><button class="icon-btn" data-dir="next">→</button></div>`; let idx=0; const track=qs('.review-track',wrap); const pages=qsa('.review-page',wrap); const update=()=>track.style.transform=`translateX(-${idx*100}%)`; qsa('[data-dir]',wrap).forEach(b=>b.addEventListener('click',()=>{idx=b.dataset.dir==='next'?Math.min(idx+1,pages.length-1):Math.max(idx-1,0); update()})); qsa('.review-open',wrap).forEach(b=>b.addEventListener('click',()=>openLightbox(b.dataset.img)));}
function renderProm(){const wrap=qs('#promGallery'); if(!wrap) return; wrap.innerHTML=PROM_IMAGES.map(src=>`<button class="media-tile" data-src="${src}"><img src="${src}" alt="X.Global event"></button>`).join(''); qsa('.media-tile',wrap).forEach(b=>b.addEventListener('click',()=>openLightbox(b.dataset.src)));}
function renderDynamic(){renderHomeReviews(); renderHomeGallery(); renderHomeTeam(); renderTeamPage(); renderCases(); renderAdvReviews(); renderProm();}
document.addEventListener('DOMContentLoaded',()=>{qsa('[data-lang-choice]').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.langChoice))); initMenu(); initModal(); applyI18n(); qsa('[data-open-trial]').forEach(b=>b.addEventListener('click', openTrial)); qsa('.contact-chip').forEach(el=>el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon || '')));});

// Shared behavior for iteration 3. Personal form entries stay in memory only.
const CONFIG = window.XGLOBAL_CONFIG || {};
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const langText = (ru,en) => currentLang === 'ru' ? ru : en;
const safeStorage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key,value) { try { localStorage.setItem(key,value); } catch {} }
};
try { localStorage.removeItem('xglobal_trial_form'); } catch {}
let returnFocus = null, activeMember = null, trialState = null, requestPending = false;

function applyI18n() {
  document.documentElement.lang = currentLang;
  qsa('[data-i18n]').forEach(renderTranslation);
  const titleKey = document.documentElement.dataset.pageTitle || 'site.title';
  document.title = t(titleKey) + (titleKey === 'site.title' ? '' : ' — X.Global');
  const meta = qs('meta[name="description"]');
  if(meta) meta.content = t('site.desc');
  qsa('[data-lang-choice]').forEach(b => { b.classList.toggle('active',b.dataset.langChoice === currentLang); b.setAttribute('aria-pressed',String(b.dataset.langChoice === currentLang)); });
  qs('.menu-btn')?.setAttribute('aria-label', t(qs('.menu-btn')?.classList.contains('open') ? 'menu.close' : 'menu.open'));
  qs('#modalClose')?.setAttribute('aria-label',t('close'));
  qs('.exam-links')?.setAttribute('aria-label',langText('Экзамены','Exams'));
  qs('#helpScroller')?.setAttribute('aria-label',langText('Направления обучения','Learning goals'));
  qsa('.bento-photo img').forEach(el=>el.alt=langText('Команда X.Global','The X.Global team'));
  qsa('.subject-scroller').forEach(el=>el.setAttribute('aria-label',t('programs.subjects')));
  renderDynamic();
  renderThankYou();
  polishUi();
}
function setLang(lang) {
  if(!I18N[lang] || requestPending) return;
  const form = qs('#trialForm');
  const draft = form ? readForm(form) : null;
  currentLang=lang; safeStorage.set('xglobal_lang',lang); applyI18n();
  if(draft) openTrial({...trialState,draft});
  else if(activeMember && qs('#modalLayer').classList.contains('open')) openMember(activeMember);
}
function backgroundInert(on) {
  qsa('body > header, body > main, body > footer, body > .floating-cta').forEach(el=>el.inert=on);
}
function modal(markup) {
  const layer=qs('#modalLayer');
  if(!layer.classList.contains('open')) returnFocus=document.activeElement;
  qs('#modalContent').innerHTML=markup;
  layer.inert=false; layer.setAttribute('aria-hidden','false'); layer.classList.add('open');
  qs('#modalContent').scrollTop=0;
  document.body.classList.add('lock'); backgroundInert(true);
  const title=qs('h1,h2,.script-title',qs('#modalContent'));
  if(title){title.id='dialogTitle';layer.setAttribute('aria-labelledby','dialogTitle');}
  else layer.removeAttribute('aria-labelledby');
  polishUi(qs('#modalContent'));
  requestAnimationFrame(()=>{const f=qs('input:not([type="hidden"]):not([tabindex="-1"]),button,a',qs('#modalContent'));(f || qs('#modalClose')).focus({preventScroll:true});});
}
function closeModal() {
  if(requestPending) return;
  const layer=qs('#modalLayer'); layer.classList.remove('open');layer.setAttribute('aria-hidden','true');layer.inert=true;
  qs('#modalContent').innerHTML='';document.body.classList.remove('lock');backgroundInert(false);
  activeMember=null;trialState=null;
  if(returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
}
function trapTab(e,root,extra=[]) {
  if(e.key!=='Tab')return;
  const all=[...extra,...qsa('a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),summary,[tabindex="0"]',root)].filter(el=>el.getClientRects().length && !el.closest('[hidden]') && !el.closest('[inert]'));
  if(!all.length)return;
  const first=all[0],last=all[all.length-1];
  if(e.shiftKey && (document.activeElement===first || !all.includes(document.activeElement))) {e.preventDefault();last.focus();}
  else if(!e.shiftKey && document.activeElement===last) {e.preventDefault();first.focus();}
}
function initModal() {
  qs('#modalClose').addEventListener('click',closeModal);
  qs('#modalLayer').addEventListener('click',e=>{if(e.target.id==='modalLayer')closeModal();});
  document.addEventListener('keydown',e=>{
    if(!qs('#modalLayer').classList.contains('open'))return;
    if(e.key==='Escape')closeModal();
    trapTab(e,qs('#modalLayer'));
  });
}
function initMenu() {
  const b=qs('.menu-btn'),d=qs('.mobile-drawer'),bg=qs('.drawer-backdrop');if(!b)return;
  const close=()=>{b.classList.remove('open');d.classList.remove('open');bg.classList.remove('open');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label',t('menu.open'));d.inert=true;document.body.classList.remove('lock');};
  const open=()=>{b.classList.add('open');d.classList.add('open');bg.classList.add('open');b.setAttribute('aria-expanded','true');b.setAttribute('aria-label',t('menu.close'));d.inert=false;document.body.classList.add('lock');qs('a',d)?.focus();};
  b.addEventListener('click',()=>b.classList.contains('open')?close():open());
  bg.addEventListener('click',close);qsa('a',d).forEach(a=>a.addEventListener('click',close));
  document.addEventListener('keydown',e=>{if(!d.classList.contains('open'))return;if(e.key==='Escape'){close();b.focus();}trapTab(e,d,[b]);});
  matchMedia('(min-width:1101px)').addEventListener('change',close);
}
function contactMarkup() {
  return `<div class="modal-contacts"><a class="modal-contact-btn" href="tel:+79219238774">${icon('phone')}<span>+7 (921) 923-87-74</span></a><a class="modal-contact-btn" href="https://t.me/xGlobalmanager" target="_blank" rel="noopener">${icon('telegram')}<span>@xGlobalmanager</span></a><a class="modal-contact-btn icon-only" href="https://vk.ru/x.global_school" target="_blank" rel="noopener" aria-label="VK">${icon('vk')}</a></div><a class="modal-email-text" href="mailto:n.grshnk@gmail.com">n.grshnk@gmail.com</a>`;
}
function multiField(name,options,selected=[],other='',required=false) {
  return `<div class="form-field"><label id="${name}Label">${t('form.'+name)}${required?' *':''}</label><details class="multi-select" data-field="${name}"><summary aria-labelledby="${name}Label ${name}Summary"><span id="${name}Summary">${t('form.choose')}</span><span class="select-chevron" aria-hidden="true"></span></summary><div class="multi-options">${options.map(o=>`<label class="check-option"><input type="checkbox" name="${name}" value="${esc(o.id)}" ${selected.includes(o.id)?'checked':''}><span>${esc(o[currentLang])}</span></label>`).join('')}</div></details>${name==='teachers'?`<small>${t('form.optional')}</small>`:`<label class="other-field" ${selected.includes('other')?'':'hidden'}><span>${t('form.otherDetail')}</span><input name="${name}Other" maxlength="500" value="${esc(other)}" ${selected.includes('other')?'required':''}></label>`}</div>`;
}
function readForm(form) {
  const f=new FormData(form);
  const result={};
  for(const k of ['fullName','contact','channel','subjectsOther','goalsOther','formatsOther','website']) result[k]=String(f.get(k)||'').trim();
  for(const k of ['subjects','goals','formats','teachers']) result[k]=f.getAll(k).map(String);
  result.consent=f.get('consent')==='on';return result;
}
function updateMulti(details) {
  const field=details.dataset.field;
  const selected=qsa('input:checked',details);
  const labels=selected.map(el=>el.nextElementSibling.textContent);
  qs('summary span',details).textContent=labels.length?labels.join(', '):t('form.choose');
  details.classList.toggle('has-selection',!!labels.length);
  const other=qs('.other-field',details.parentElement);
  if(other){other.hidden=!selected.some(el=>el.value==='other');qs('input',other).required=!other.hidden;}
}
function openTrial(options={}) {
  if(options instanceof Event) options={};
  activeMember=null; requestPending=false;
  const program=options.program || '';
  const normalizedGoal=['gcse','a-level','ib','sat','csca'].includes(options.goal)?'international':options.goal;
  const draft=options.draft || {subjects:options.subject?[options.subject]:[],goals:normalizedGoal?[normalizedGoal]:[],formats:options.format?[options.format]:[],teachers:options.teacher?[options.teacher]:[]};
  trialState={program,format:options.format,goal:options.goal,requestId:options.requestId || (crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`)};
  const tutors=TEAM_MEMBERS.map(m=>({id:m.id,ru:m.ru.name,en:m.en.name}));
  const channels=['WhatsApp','Telegram','Instagram','ВКонтакте','MAX','phone'];
  modal(`<div class="modal-header"><h2 class="script-title">${t(program==='mock-exams'?'mock.form.title':'trial.title')}</h2><p>${t(program==='mock-exams'?'mock.form.subtitle':'trial.subtitle')}</p></div><form class="trial-form" id="trialForm"><p class="form-hint">${t('form.required')}</p><fieldset class="form-body"><label><span>${t('form.fullName')} *</span><input name="fullName" autocomplete="name" required maxlength="160" value="${esc(draft.fullName)}"></label><label><span>${t('form.contact')} *</span><input name="contact" autocomplete="off" required maxlength="200" value="${esc(draft.contact)}"></label><fieldset class="channel-field"><legend>${t('form.channel')} *</legend><div class="channel-options">${channels.map((c,i)=>`<label><input type="radio" name="channel" value="${c}" required ${draft.channel===c?'checked':''}><span>${c==='phone'?t('form.phone'):c==='ВКонтакте'?langText('ВКонтакте','VK'):c}</span></label>`).join('')}</div></fieldset>${multiField('goals',DATA.formOptions.goals,draft.goals,draft.goalsOther,true)}${multiField('subjects',DATA.formOptions.subjects,draft.subjects,draft.subjectsOther,true)}${multiField('formats',DATA.formOptions.formats,draft.formats,draft.formatsOther)}${multiField('teachers',tutors,draft.teachers)}<label class="consent-option"><input type="checkbox" name="consent" required ${draft.consent?'checked':''}><span>${t('form.consent')} * <a class="consent-link" href="assets/docs/personal-data-consent.pdf" target="_blank" rel="noopener">${t('form.consent.link')}</a></span></label><div class="honeypot" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div></fieldset><div class="form-status" id="formStatus" role="alert" tabindex="-1" hidden></div><button class="btn btn-primary" type="submit">${t('form.send')}</button></form>${contactMarkup()}`);
  const form=qs('#trialForm');
  qsa('.multi-select',form).forEach(d=>{updateMulti(d);d.addEventListener('change',()=>updateMulti(d));});
  form.addEventListener('input',()=>{if(!requestPending){trialState.requestId=crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random().toString(36).slice(2)}`;qs('#formStatus').hidden=true;}});
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(requestPending)return;
    const draft=readForm(form), status=qs('#formStatus');
    const error=message=>{status.textContent=message;status.hidden=false;status.focus();};
    if(!draft.goals.length || !draft.subjects.length){error(t('form.selectionError'));return;}
    if(!form.reportValidity() || !draft.fullName || !draft.contact || !draft.channel || !draft.consent){error(t('form.requiredError'));return;}
    if(['goals','subjects','formats'].some(name=>draft[name].includes('other')&&!draft[name+'Other'])){error(t('form.otherError'));return;}
    if(!CONFIG.formEndpoint){error(t('form.unavailable'));return;}
    let endpoint;try {endpoint=new URL(CONFIG.formEndpoint,location.href);}catch {error(t('form.unavailable'));return;}
    if(endpoint.protocol!=='https:' && endpoint.origin!==location.origin){error(t('form.unavailable'));return;}
    const humanOptions=name=>draft[name].map(id=>name==='teachers'?TEAM_MEMBERS.find(m=>m.id===id)?.ru.name:DATA.formOptions[name].find(o=>o.id===id)?.ru).filter(Boolean);
    const payload={...draft,subjects:humanOptions('subjects'),goals:humanOptions('goals'),formats:humanOptions('formats'),teachers:humanOptions('teachers'),requestId:trialState.requestId,program,language:currentLang,sourcePage:location.pathname,consentVersion:'2026-11-25'};
    requestPending=true;form.setAttribute('aria-busy','true');qs('.form-body',form).disabled=true;
    const submit=qs('[type="submit"]',form);submit.disabled=true;submit.textContent=t('form.sending');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
    try {
      const response=await fetch(endpoint.href,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),signal:controller.signal,redirect:'follow',credentials:'omit'});
      if(!response.ok)throw new Error('http');
      const result=await response.json();
      if(result.ok!==true || result.requestId!==payload.requestId)throw new Error('unconfirmed');
      try {sessionStorage.setItem('xglobal_submission',JSON.stringify({id:result.requestId,time:Date.now()}));}catch{}
      location.href='thank-you.html';
    } catch {error(t('form.failed'));}
    finally {clearTimeout(timer);requestPending=false;form.removeAttribute('aria-busy');qs('.form-body',form).disabled=false;submit.disabled=false;submit.textContent=t('form.send');}
  });
}
function money(n){return new Intl.NumberFormat(currentLang==='ru'?'ru-RU':'en-GB').format(n)+' ₽';}
function pricingMarkup(m) {
  if(!m.prices)return `<p class="price-note">${t('tutor.priceAsk')}</p>`;
  const [p60,p90,...packs]=m.prices;
  return `<div class="tutor-pricing"><h3>${t('tutor.pricing')}</h3><div class="lesson-rates"><span><b>${money(p60)}</b> / ${langText('60 минут','60 min')}</span><span><b>${money(p90)}</b> / ${langText('90 минут','90 min')}</span></div><table class="package-table"><caption>${t('tutor.packages')}</caption><thead><tr><th>${langText('Занятий','Lessons')}</th><th>${langText('Стоимость','Price')}</th></tr></thead><tbody>${[4,8,12].map((n,i)=>`<tr><th scope="row">${n}</th><td>${money(packs[i])}</td></tr>`).join('')}</tbody></table></div>`;
}
function memberCard(m) {
  const d=m[currentLang];
  return `<article class="card tutor-card ${m.leader?'leader-large':''}" id="tutor-${m.id}"><img class="portrait ${m.leader?'portrait-large':''} portrait-${m.id}" src="${m.thumb||m.img}" alt="${esc(d.name)}" loading="lazy"><div class="tutor-copy"><div class="tag">${d.role}</div><h3>${d.name}</h3><p class="subject-line">${d.subjects}</p><p>${d.short}</p>${m.prices?`<div class="tutor-rate">${money(m.prices[0])}<small> / ${langText('60 минут','60 min')}</small></div>`:`<p class="price-note">${t('tutor.priceAsk')}</p>`}<button class="link-btn" data-member="${m.id}">${langText('Подробнее и абонементы','Profile and packages')} →</button></div></article>`;
}
function openMember(id) {
  const m=TEAM_MEMBERS.find(x=>x.id===id);if(!m)return;
  activeMember=id;trialState=null;const d=m[currentLang];
  modal(`<div class="member-modal"><img class="portrait-${id}" src="${m.img}" alt="${esc(d.name)}"><div><div class="tag">${d.role}</div><h2>${d.name}</h2><p class="subject-line">${d.subjects}</p><p>${d.bio}</p><ul class="fact-list">${d.facts.map(f=>`<li>${f}</li>`).join('')}</ul>${pricingMarkup(m)}<button class="btn btn-primary" id="memberTrial">${t('team.cta')}</button></div></div>`);
  qs('#memberTrial').addEventListener('click',()=>openTrial({teacher:id}));
}
function renderThankYou() {
  if(!qs('#thanksTitle'))return;
  let sent=false;
  try {const marker=JSON.parse(sessionStorage.getItem('xglobal_submission')||'null');sent=!!marker?.id && Date.now()-marker.time<1800000;}catch{}
  qs('#thanksTitle').textContent=t(sent?'thanks.title':'thanks.pending.title');
  qs('#thanksCopy').textContent=t(sent?'thanks.copy':'thanks.pending.copy');
  document.title=t(sent?'thanks.title':'thanks.pending.title')+' — X.Global';
  qs('.thanks-team img').alt=t('thanks.photo');
}
document.addEventListener('DOMContentLoaded',()=>{
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-trial-goal],[data-trial-subject],[data-trial-program]');
    if(trigger)openTrial({goal:trigger.dataset.trialGoal,subject:trigger.dataset.trialSubject,program:trigger.dataset.trialProgram,format:trigger.dataset.trialFormat});
  });
  qsa('.help-grid,.subject-scroller,.photo-scroller').forEach(el=>el.addEventListener('keydown',e=>{if(e.target!==el)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();el.scrollBy({left:(e.key==='ArrowRight'?1:-1)*280,behavior:'smooth'});}}));
});

// Shared UI polish: new dynamic content follows the same typography and focus rules.
function prepareGlints(root=document) {
  root.querySelectorAll('.btn-secondary,.contact-chip,.modal-contact-btn,.subject-chip,.exam-links a,.multi-select,.channel-options label,.menu-btn,.lang-switch').forEach(el=>el.classList.add('edge-glint'));
  root.querySelectorAll('.trial-form input:not([type="checkbox"]):not([type="radio"]):not([tabindex="-1"]),.trial-form textarea').forEach(input=>{
    if(input.parentElement.classList.contains('form-glint-shell'))return;
    const shell=document.createElement('span');shell.className='form-glint-shell edge-glint';
    input.before(shell);shell.append(input);
  });
}
function alignLeaderCards() {
  for(const selector of ['#homeLeaders .leader-card','#teamLeaders .leader-large']) {
    const cards=qsa(selector), copies=cards.map(c=>c.querySelector('.tutor-copy')||c.lastElementChild);
    copies.forEach(copy=>[...copy.children].forEach(el=>el.style.minHeight=''));
    if(cards.length<2 || Math.abs(cards[0].getBoundingClientRect().top-cards[1].getBoundingClientRect().top)>8)continue;
    const count=Math.max(...copies.map(c=>c.children.length));
    for(let i=0;i<count;i++){
      const fields=copies.map(c=>c.children[i]).filter(Boolean);
      const height=Math.ceil(Math.max(...fields.map(f=>f.getBoundingClientRect().height)));
      fields.forEach(f=>f.style.minHeight=height+'px');
    }
  }
}
function polishUi(root=document.body) {
  polishTypography(root);prepareGlints(root);
  requestAnimationFrame(alignLeaderCards);
  const button=qs('.floating-cta');if(button){button.setAttribute('aria-label',t('cta.try'));button.title=t('cta.try');}
}
function initFloatingCta() {
  const button=qs('.floating-cta'), footer=qs('.site-footer'), hero=qs('.hero,.page-hero,.program-detail-top');
  if(!button || !footer)return;
  let scheduled=false,compact=false;
  const update=()=>{
    scheduled=false;
    const foot=footer.getBoundingClientRect(),header=qs('.site-header');
    const heroBottom=hero?.getBoundingClientRect().bottom||0;
    const headerBottom=header?.getBoundingClientRect().bottom||0;
    const footerVisible=foot.top<innerHeight-32;
    // Hysteresis avoids flicker at the hero boundary.
    compact=!footerVisible && (compact?heroBottom<headerBottom+85:heroBottom<headerBottom+40);
    const dock=foot.bottom<=innerHeight+1;
    button.classList.toggle('is-compact',compact);
    button.classList.toggle('is-docked',dock);
    if(dock && button.parentElement!==footer)footer.append(button);
    if(!dock && button.parentElement!==document.body)document.body.append(button);
  };
  const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
  document.fonts?.ready.then(schedule);update();
}
document.addEventListener('DOMContentLoaded',()=>{
  polishUi();initFloatingCta();
  let resizeFrame;
  addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(alignLeaderCards);});
  document.fonts?.ready.then(alignLeaderCards);
});
