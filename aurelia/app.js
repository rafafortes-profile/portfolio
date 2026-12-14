'use strict';

// The prototype is entirely local. No messages, reservations or API requests are sent.
const ASSETS = {
  hero:'cd114c93564d753d.png', discover:'bbd1efa7e86fc405.png', care:'aefc8984e3cec83e.svg',
  avatar:'ddb00457c1391ed4.png', cruise:'99ec643540794df8.png', airport:'aa04e3af9c208e1c.png',
  dinner:'98bc962f821858dc.png', spa:'1e61cfcf4be803d8.png', shared:'434560c4ef1b8535.png', private:'c2358803e26eba01.png',
  arrow:'b9edd38e35b0a4ef.svg', arrowBlack:'e603c47caab8e385.svg', arrowUp:'567976bd57598813.svg',
  trend:'24a5fa0424628a7d.svg', clock:'bc1abf887235353f.svg', clockOverview:'5d199062d52585d3.svg',
  sun:'dc713cee599ea558.svg', loader:'ad12b4fe53898240.svg', message:'a812fd6df828f68e.svg',
  chevron:'c3e5dafa6c9c98be.svg', users:'9813757a5d628e9b.svg', check:'3331d7b7d6e00977.svg',
  messageCircle:'7e9105b1c3e5ec1c.svg', refresh:'86f097332ea63c4d.svg', coffee:'ec0f888832a6b27d.svg',
  smile:'d08ddeb681bcdf73.svg', anchor:'2d53503a7a0d7e1b.svg', close:'4931b992428dd96c.svg',
  radioOn:'757d85d95be00436.svg', radioOff:'f78ef76f10ae6e3a.svg',
  line:'164a83118cb692fb.svg', lineReview:'6b208ec1b17ffb3b.svg', footerLine:'d880dc6b7df0e9eb.svg',
  vertical:'87b8f952a6ce2786.svg', verticalSent:'9a60407f0198fd75.svg'
};
const REQUESTS = [
  {id:'cruise',title:'Private sunset cruise',reason:'Privacy and budget conflict',guest:'Mr. & Mrs. Bennett',extra:'VIP · Returning guests',queueGuest:'Mr. & Mrs. Bennett · Returning guests',due:'Hold expires Thu, 18:00',image:'cruise'},
  {id:'airport',title:'Airport transfer',reason:'Schedule conflict',guest:'Mr. Laurent',extra:'Arrival coordination',queueGuest:'Mr. Laurent',due:'Review today',image:'airport'},
  {id:'dinner',title:'Dinner reservation',reason:'Preference conflict',guest:'Ms. Moreau',extra:'Guest preferences',queueGuest:'Ms. Moreau',due:'Review today',image:'dinner'},
  {id:'spa',title:'Spa treatment',reason:'Approval required',guest:'Mr. & Mrs. Hayes',extra:'Guest experience',queueGuest:'Mr. & Mrs. Hayes',due:'Review today',image:'spa'}
];
const GUIDES = [
  ['both','Present both alternatives'],['shared','Present the shared cruise only'],['private','Present the private cruise only'],
  ['find','Find other private options within budget'],['custom','Provide custom instructions']
];
const STORAGE_KEY = 'aurelia-desktop-prototype-v1';
const freshState = () => ({selected:'cruise',contexts:{},guides:{},customInstructions:{},drafts:{},sent:{},events:[]});
let state = freshState();
try {
  const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
  if(saved && REQUESTS.some(r=>r.id===saved.selected) && saved.contexts && saved.guides && saved.customInstructions && saved.drafts && saved.sent && Array.isArray(saved.events)) state={...state,...saved};
} catch { /* File previews and browsers with blocked storage still work in memory. */ }
const app=document.querySelector('#app');
const drawer=document.querySelector('#drawer');
let drawerTrigger=null;
let profileOpen=false;
let editing=false;
let unsavedDraft='';
let toastTimer;
let pageRevealObserver=null;
let heroVideoObserver=null;
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const asset=name=>'assets/'+ASSETS[name];
const photo=(name,alt,cls='',lazy=false)=>`<img src="${asset(name)}" alt="${escapeHTML(alt)}" class="${cls}"${lazy?' loading="lazy" decoding="async"':''}>`;
const icon=(name,small=false)=>`<span class="icon${small?' small':''}" aria-hidden="true"><img src="${asset(name)}" alt=""></span>`;
const line=(name='line')=>`<div class="separator" aria-hidden="true"><img src="${asset(name)}" alt=""></div>`;
const vertical=()=>`<img class="vline" src="${asset(route()==='sent'?'verticalSent':'vertical')}" alt="" aria-hidden="true">`;
const request=()=>REQUESTS.find(r=>r.id===state.selected)||REQUESTS[0];
const currentGuide=()=>state.guides[state.selected]||'both';
const isSent=id=>Boolean(state.sent[id]);
const activeRequests=()=>REQUESTS.filter(r=>!isSent(r.id));
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch{/* Continue in memory. */}}
function record(type,text){state.events.unshift({type,text,at:new Date().toISOString()});state.events=state.events.slice(0,50);save();}
function toast(text,success=false){const node=document.querySelector('#toast');node.innerHTML=`${success?icon('check'):''}<span>${escapeHTML(text)}</span>`;node.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),3500);}
function route(){const value=location.hash.replace(/^#\/?/,'').split('?')[0];return ['overview','attention','review','sent','guests','activity'].includes(value)?value:'home';}
function navigate(page){if(route()===page){render();window.scrollTo(0,0);}else location.hash='/'+page;}
function selectRequest(id){if(!REQUESTS.some(r=>r.id===id))return;state.selected=id;editing=false;save();navigate(isSent(id)?'sent':'attention');}
function setScale(){document.documentElement.style.setProperty('--asset-scale',.625);const footerLine=app.querySelector('.landing-footer .separator');if(footerLine)footerLine.style.setProperty('--footer-line-scale',footerLine.clientWidth/748);}
setScale();window.addEventListener('resize',setScale);

function landing(){return `<main id="main" class="landing" data-node-id="1:616">
  <section class="hero" aria-labelledby="hero-title">
    <video class="hero-video" autoplay muted loop playsinline preload="auto" poster="${asset('hero')}" aria-hidden="true" tabindex="-1"><source src="assets/aurelia-sunset.mp4" type="video/mp4"></video>
    <nav class="hero-nav" aria-label="Welcome"><a href="#discover" data-action="discover">Discover Aurelia</a><a href="#/overview" class="signin">Sign in</a></nav>
    <div class="hero-heading"><h1 id="hero-title">Aurelia.</h1><p>The art of thoughtful hospitality.</p></div>
    <div class="care-card">${photo('care','','care-surface')}<div class="care-copy">Powered by AI.<br><strong>Defined by human care.</strong><small>A new era of hospitality</small></div></div>
  </section>
  <section class="discovery" id="discover" aria-labelledby="discovery-title">
    <a class="discovery-photo" href="#/overview" aria-label="Experience Aurelia">${photo('discover','Breakfast on a terrace overlooking the bay of Rio de Janeiro.','',true)}<span class="round">${icon('arrowUp')}</span></a>
    <div><h2 id="discovery-title">Every detail.<br>Every guest.</h2><p class="footnote">Effortlessly orchestrated by Aurelia.</p></div>
    <p class="discovery-statement">We take care of the complexity, so you can focus on what makes hospitality truly human.</p>
  </section>
  <footer class="landing-footer"><p>© 2026 Aurelia, Inc.</p>${line('footerLine')}<p>Designed around human care.</p></footer>
</main>`;}
function workspaceBrand(){return '<a href="#/overview" class="brand" aria-label="Aurelia — Overview">Aurelia.</a>';}
function sidebar(active){return `<aside class="sidebar" aria-label="Main navigation">${vertical()}<div class="sidebar-inner">${workspaceBrand()}<nav class="nav">${['Overview','Attention','Guests','Activity'].map(name=>`<a href="#/${name.toLowerCase()}" ${active===name.toLowerCase()?'aria-current="page"':''}>${name}</a>`).join('')}</nav></div></aside>`;}
function profile(){return `<div class="profile"><button data-action="profile" aria-label="Alexandra — profile and prototype options" aria-expanded="${profileOpen}">${photo('avatar','Alexandra','avatar')}</button>${profileOpen?`<div class="profile-menu"><strong>Alexandra</strong><p>Your concierge workspace</p><button data-action="reset">Restart prototype</button><a href="#/home">Back to Aurelia</a></div>`:''}</div>`;}
function queueCard(r){return `<button class="queue-card ${r.id===state.selected?'selected':''}" data-action="request" data-id="${r.id}" ${r.id===state.selected?'aria-current="true"':''}><span class="due">${r.due}</span><span><h3>${r.title}</h3><span class="reason">${isSent(r.id)?'Awaiting guest response':r.reason}</span></span><span class="guest">${escapeHTML(r.queueGuest)}</span></button>`;}
function queue(){const active=activeRequests();const recent=REQUESTS.filter(r=>isSent(r.id));return `<aside class="queue" aria-label="Requests requiring attention">${vertical()}<h2>Needs attention</h2><div class="queue-list">${active.map(queueCard).join('')||'<p class="queue-empty">All caught up.</p>'}</div>${recent.length?`<h3 class="recent">Recently addressed</h3><div class="queue-list">${recent.map(queueCard).join('')}</div>`:''}</aside>`;}
function metric(label,value,page,trend=''){return `<a class="metric" href="#/${page}"><span class="metric-label">${label}</span><span class="metric-bottom"><span class="metric-total"><span class="metric-number">${value}</span>${trend?`<span class="trend">${icon('trend')}${trend}</span>`:''}</span><span class="round">${icon('arrowUp')}</span></span></a>`;}
function dashboard(){const count=activeRequests().length;const primary=activeRequests()[0];return `<main id="main" class="dashboard" data-node-id="1:119"><h1>Good morning,<br>Alexandra.</h1>
  <section class="metrics" aria-label="Workspace overview">${metric('Active guests','40','guests','+2')}${metric('Needs attention',String(count).padStart(2,'0'),'attention')}${metric('Awaiting response',String(8+Object.keys(state.sent).length).padStart(2,'0'),'activity')}</section>
  <section class="moments"><h2>${count?`${count} ${count===1?'moment requires':'moments require'} your attention today.`:'Every moment is in good hands.'}</h2>
    ${primary?`<button class="feature" data-action="request" data-id="${primary.id}">${photo(primary.image,primary.title,'',true)}<span class="feature-copy"><span class="statusline">${icon('clockOverview')}${primary.due}</span><h3>${primary.title}</h3><span class="subtitle">${primary.reason}</span><span class="guest-label">${escapeHTML(primary.guest)}${primary.id==='cruise'?' / VIP':''}</span><span class="round dark">${icon('arrow')}</span></span></button>`:`<div class="success-card"><h2>All requests have been addressed.</h2><p>Aurelia will bring you back in whenever your judgment is needed.</p></div>`}
    <div class="request-grid">${activeRequests().slice(1).map(r=>`<button class="request-tile ${r.id}" data-action="request" data-id="${r.id}">${photo(r.image,r.title,'',true)}<span class="tile-copy"><h3>${r.title}</h3><span class="subtitle">${r.reason.toLowerCase()}</span><span class="guest-label">${escapeHTML(r.guest)}</span></span></button>`).join('')}</div>
  </section><footer class="dashboard-footer"><p class="footnote">Aurelia is active and continues to coordinate your other guest requests</p><p class="copyright">© 2026 Aurelia, Inc.</p></footer></main>`;}
// The supplied background clip loops at normal speed, without audio or UI controls.
function syncHeroVideo(){
  const video=app.querySelector('.hero-video');
  if(!video)return;
  const bounds=video.getBoundingClientRect();
  if(motionPreference.matches||document.hidden||bounds.bottom<=0||bounds.top>=innerHeight){video.pause();return;}
  video.playbackRate=1;
  const playback=video.play();
  if(playback)playback.catch(()=>{/* Keep the poster when autoplay is unavailable. */});
}
function initHeroVideo(){
  const video=app.querySelector('.hero-video');
  if(!video)return;
  video.muted=true;
  video.defaultMuted=true;
  video.defaultPlaybackRate=1;
  video.playbackRate=1;
  if(motionPreference.matches)video.removeAttribute('autoplay');
  video.addEventListener('loadedmetadata',syncHeroVideo,{once:true});
  if('IntersectionObserver' in window){
    heroVideoObserver=new IntersectionObserver(syncHeroVideo,{threshold:0});
    heroVideoObserver.observe(video);
  }
  syncHeroVideo();
}
// Page blocks reveal once on entry; their reserved sizes stay put.
function initPageLoading(){
  const page=app.querySelector('.overview, .landing, .review-shell, .support, .attention-shell');
  if(!page||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const home=page.classList.contains('landing');
  const reviewPage=page.classList.contains('review-shell');
  const supportPage=page.classList.contains('support');
  const attentionPage=page.classList.contains('attention-shell');
  const blocks=page.querySelectorAll(home?'.hero, .discovery > *, .landing-footer':reviewPage?'.review header, .recipient, .message-card, .personalized, .review .hold-note, .review .actions':supportPage?'.support-header, .content-width > h1, .content-width > .page-subtitle, .guest-row, .activity-item, .empty-state':attentionPage?'.queue > h2, .queue > .recent, .queue-card, .detail > .content-width > *':'.dashboard h1, .metric, .moments > h2, .feature, .moments > .success-card, .request-tile, .dashboard-footer');
  pageRevealObserver=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      entry.target.classList.add('is-revealed');
      pageRevealObserver?.unobserve(entry.target);
    }
  },{threshold:0.08,rootMargin:'0px 0px -24px 0px'});
  for(const [index,block] of [...blocks].entries()){
    block.dataset.reveal='';
    if(reviewPage&&index<3)block.style.setProperty('--reveal-delay',`${index*60}ms`);
    if(attentionPage&&block.matches('.queue-card')){
      const cardIndex=[...block.parentElement.children].indexOf(block);
      block.style.setProperty('--reveal-delay',`${Math.min(cardIndex,3)*90}ms`);
    }
    if(supportPage&&block.matches('.guest-row, .activity-item')){
      const rowIndex=[...block.parentElement.children].indexOf(block);
      block.style.setProperty('--reveal-delay',`${Math.min(rowIndex,3)*90}ms`);
    }
    if(block.matches('.metric, .request-tile, .discovery > *')){
      const index=[...block.parentElement.children].indexOf(block);
      block.style.setProperty('--reveal-delay',`${index*90}ms`);
    }
    pageRevealObserver.observe(block);
  }
  page.classList.add('reveal-ready');
}
function header(eyebrow,title,subtitle){return `<header><p class="eyebrow">${eyebrow}</p><h1 class="page-heading">${title}</h1><p class="page-subtitle">${escapeHTML(subtitle)}</p></header>`;}
function recommendation(){return `<section class="recommendation"><div class="note-label">${icon('sun')}Aurelia recommends</div><h2>Present both alternatives, leading with the private experience.</h2><p>The original private cruise is unavailable. The alternative better aligns with the guests' preference for privacy, despite exceeding their preferred budget.</p></section>`;}
function alternative(kind){const priv=kind==='private';return `<article class="alternative${priv?' is-recommended':''}" data-kind="${kind}" aria-label="${priv?'Private cruise, €1,400, recommended':'Shared cruise, €700'}"><div class="alternative-photo">${photo(kind,priv?'Private yacht deck with champagne overlooking the water.':'Guests enjoying a shared sailing cruise at sunset.')}${priv?`<span class="recommended">${icon('loader')}recommended</span>`:''}</div><div class="alternative-copy"><h3>${priv?'Private':'Shared'} cruise</h3><span class="confirmation">${priv?'Explicit guest authorization required':'Guest confirmation required'}</span><span class="price">${priv?'€1,400':'€700'}</span><span class="points"><span>${priv?'Private experience':'Within budget'}</span><span>${priv?'€400 above preferred budget':'Shared experience'}</span></span></div></article>`;}
function knowledge(){const context=state.contexts[state.selected];return `<section class="guest-knowledge"><h2 class="section-heading">Share your guest knowledge</h2><p>Is there anything else Aurelia should know about this guest?</p>${context?`<p class="context-saved">${escapeHTML(context)}</p>`:''}<button class="link" data-action="context">${context?'Edit context':'+ Add context'}</button></section>`;}
function detail(){const r=request();if(isSent(r.id))return sent();if(r.id!=='cruise')return secondaryDetail(r);return `<main id="main" class="detail" data-node-id="1:191">
  ${header('decision required',r.title,`${r.guest} · VIP · Returning guests`)}
  <dl class="guest-facts"><div><dt>Arrival</dt><dd>Friday</dd></div><div><dt>Length of stay</dt><dd>4 nights</dd></div><div><dt>Preferred budget</dt><dd>€1,000</dd></div></dl>
  <p class="preference-label">Guest preferences</p><div class="tags"><span class="tag">Intimate settings</span><span class="tag">Privacy</span><span class="tag">Quiet experiences</span></div>
  <section class="request-original">${line()}<details><summary><span class="summary-label">${icon('message',true)}View original guest request</span>${icon('chevron')}</summary><p class="original-copy">We would love a quiet, private sunset cruise on Sunday. Our preferred budget is €1,000. Please let us know what you can arrange.</p></details>${line()}</section>
  ${recommendation()}<section class="alternatives"><h2 class="section-heading">Available alternatives</h2><div class="alternative-grid">${alternative('shared')}${alternative('private')}</div><p class="statusline hold-note">${icon('clock')}Complimentary hold expires Thursday, 18:00.</p></section>
  ${knowledge()}<div class="actions"><button class="pill outline" data-action="guide">Guide Aurelia differently</button><button class="pill black wide" data-action="review">Review message ${icon('arrow')}</button></div>
</main>`;}
function secondaryDetail(r){return `<main id="main" class="detail"><p class="eyebrow">decision required</p><h1 class="page-heading">${r.title}</h1><p class="page-subtitle">${escapeHTML(r.guest)} · ${r.extra}</p><section class="recommendation"><div class="note-label">${icon('sun')}Aurelia recommends</div><h2>Bring your guest knowledge into the next step.</h2><p>${r.reason}. Review the guest's preferences and guide Aurelia before contacting the guest.</p></section>${photo(r.image,r.title,'secondary-photo')}${knowledge()}<div class="actions"><button class="pill black wide" data-action="review">Review message ${icon('arrow')}</button></div></main>`;}
function defaultDraft(){const r=request();const context=state.contexts[r.id];if(r.id!=='cruise')return `Dear ${r.guest.replace(/^Mr\. & Mrs\./,'Mr. and Mrs.')},\n\nWe are coordinating your ${r.title.toLowerCase()} and would like to confirm your preferences before proceeding.\n\n${context?`We have also noted: ${context}\n\n`:''}Please let us know your preferred arrangements so we can take care of the details.\n\nWarm regards,\n\nAlexandra\nYour concierge`;
  const guide=currentGuide();const anniversary=context&&/anniversary|anivers[aá]rio|wedding/i.test(context);let intro=anniversary?`To make your anniversary celebration even more special, we've found a beautiful private sunset cruise for Sunday.`:`We've found a beautiful private sunset cruise for Sunday.`;
  let body=`${intro}\n\nThe private experience is available for €1,400, and we've secured a complimentary hold until Thursday at 6 PM.\n\nAlternatively, we can arrange a shared sunset cruise for €700.`;
  if(guide==='shared')body=`We can arrange a shared sunset cruise for Sunday, available for €700 and within your preferred budget.`;
  if(guide==='private')body=`${intro}\n\nThe private experience is available for €1,400, which is €400 above your preferred budget. We've secured a complimentary hold until Thursday at 6 PM.`;
  if(guide==='find')body=`We are exploring other private sunset cruise options within your preferred budget of €1,000. We will share suitable alternatives as soon as we have confirmed availability.`;
  if(guide==='custom')body=`We are personalizing your Sunday sunset cruise experience and will share arrangements that reflect your preferences.\n\n${state.customInstructions[r.id]||''}`;
  if(context&&!anniversary)body+=`\n\nWe have also noted: ${context}`;
  return `Dear Mr. and Mrs. Bennett,\n\n${body}\n\n${guide==='find'?'Please let us know if there are any additional preferences we should keep in mind.':'Please let us know which experience you would prefer and confirm that you approve its total cost.'}\n\nWarm regards,\n\nAlexandra\nYour concierge`;
}
function formattedDraft(text){return escapeHTML(text).replace(/(private sunset cruise for Sunday\.|shared sunset cruise for €700|€1,400|Thursday at 6 PM\.|Alexandra)/g,'<strong>$1</strong>');}
function review(){const r=request();const text=state.drafts[r.id]??defaultDraft();return `<main id="main" class="detail review" data-node-id="1:401">${header('guest communication','Review message','Review and personalize before sending.')}<div class="recipient">${line('lineReview')}<span class="recipient-icon">${icon('users')}</span><div><p>${escapeHTML(r.guest)}</p><small>${r.extra}</small></div></div>
  <section class="message-card"><h2 class="message-label">Message draft</h2>${editing?`<label for="message-edit" class="sr-only">Message to guest</label><textarea id="message-edit" class="message-editor">${escapeHTML(unsavedDraft)}</textarea><div class="editor-actions"><button class="link" data-action="save-message">Save changes</button><button class="link" data-action="cancel-edit">Cancel edit</button></div>`:`<div class="message-body">${formattedDraft(text)}</div><button class="link" data-action="edit-message">Edit message</button>`}</section>
  ${state.contexts[r.id]&&!state.drafts[r.id]?`<section class="recommendation personalized"><div class="note-label">${icon('sun')}Personalized by Aurelia</div><h2>${/10th.*anniversary|10.*anivers[aá]rio/i.test(state.contexts[r.id])?`Your knowledge of the couple's 10th wedding anniversary has been incorporated into this message.`:'Your guest knowledge has been incorporated into this message.'}</h2></section>`:''}
  <p class="statusline hold-note">${icon('clock')}Sending this message does not confirm a reservation.</p><div class="actions"><button class="pill outline" data-action="cancel-review">Cancel</button><button class="pill black wide" data-action="send" ${editing?'disabled':''}>Send to guest ${icon('arrow')}</button></div></main>`;}
function itinerary(){return `<section class="itinerary"><div class="itinerary-heading"><h2 class="section-heading">Guest itinerary</h2><p>2 of 4 confirmed</p></div><div class="progress" role="progressbar" aria-label="Confirmed itinerary items" aria-valuemin="0" aria-valuemax="4" aria-valuenow="2"><span></span></div><div class="itinerary-list">${[['message','Airport transportation','Confirmed'],['coffee','Saturday dinner','Confirmed'],['smile','Spa treatment','Awaiting provider'],['anchor','Sunday sunset cruise',isSent('cruise')?'Awaiting guest':'Decision required']].map(([ico,title,status])=>`<div class="itinerary-row"><span>${icon(ico)}${title}</span><span>${status}</span></div>`).join('')}</div></section>`;}
function sent(){const r=request();return `<main id="main" class="detail sent" data-node-id="1:484">${header('awaiting guest response',r.title,`${r.guest} · ${r.extra}`)}
  <section class="success-card"><div class="note-label">${icon('check')}Back in Aurelia's hands</div><h2>Your message has been sent. Aurelia will continue coordinating and bring you back in whenever your judgment is needed.</h2><p>No further action is required from you right now.</p></section>
  <section class="next-section"><h2 class="section-heading">What happens next</h2><div class="next-list">${[
    ['messageCircle','Guest response',"Monitor the guest’s reply and verify authorization before booking.",'Awaiting guest',''],
    ['clock','Private cruise hold','Monitor the complimentary hold and notify you if no decision is received before expiration.','Expires Thursday, 18:00','gold'],
    ['refresh','Spa treatment','Continue following up with the provider until availability is confirmed.','Awaiting provider confirmation','']
  ].map(([ico,title,description,status,cls])=>`<div class="next-row"><span class="next-icon">${icon(ico)}</span><div class="next-copy"><h3>${title}</h3><p>${description}</p></div><span class="next-state ${cls}">${status}</span></div>`).join('')}</div></section>${r.id==='cruise'?itinerary():''}<div class="actions"><button class="pill outline" data-action="next">${activeRequests().length?'Review next request':'Back to overview'} ${icon('arrowBlack')}</button></div></main>`;}
function guests(){return `<main id="main" class="support"><div class="support-header"><h1>Your guests.</h1><label><span class="sr-only">Search guests</span><input class="search" type="search" id="guest-search" placeholder="Search guests" autocomplete="off"></label></div><p class="page-subtitle">Guest knowledge, thoughtfully connected.</p><div class="guest-table">${REQUESTS.map(r=>`<button class="guest-row" data-action="guest" data-id="${r.id}" data-guest-name="${escapeHTML(r.guest.toLowerCase())}"><span class="initials">${{cruise:'B',airport:'L',dinner:'M',spa:'H'}[r.id]}</span><span><h2>${escapeHTML(r.guest)}</h2><p>${r.extra}</p></span><span class="tag">${isSent(r.id)?'Awaiting response':'Needs attention'}</span><span class="round">${icon('arrowUp')}</span></button>`).join('')}</div><p class="empty-state" id="no-guests" hidden>No guests match your search.</p></main>`;}
function activity(){return `<main id="main" class="support"><h1>Quietly taking care.</h1><p class="page-subtitle">Aurelia is active and continues to coordinate your other guest requests.</p><div class="activity-list">${state.events.map(e=>`<article class="activity-item"><span class="round">${icon(e.type==='sent'?'check':'sun')}</span><div><h2>${e.type==='sent'?'Message sent':e.type==='context'?'Guest knowledge updated':'Guidance updated'}</h2><p>${escapeHTML(e.text)}</p></div><time datetime="${escapeHTML(e.at)}">${new Date(e.at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</time></article>`).join('')}${!state.events.length?`<article class="activity-item"><span class="round">${icon('refresh')}</span><div><h2>Aurelia is coordinating your guest requests.</h2><p>8 requests are awaiting a response. Moments that need your judgment appear in Attention.</p></div></article>`:''}</div></main>`;}
function render(){heroVideoObserver?.disconnect();heroVideoObserver=null;app.querySelector('.hero-video')?.pause();pageRevealObserver?.disconnect();pageRevealObserver=null;if(drawer.open)drawer.close();const page=route();document.documentElement.classList.toggle('workspace-mode',page!=='home');setScale();profileOpen=false;let content;
  const previousWorkspace=app.querySelector('.workspace');
  const enteringAttention=page==='attention'&&!['attention','sent'].includes(previousWorkspace?.dataset.page);
  const switchingAttention=['attention','sent'].includes(page)&&['attention','sent'].includes(previousWorkspace?.dataset.page)&&previousWorkspace.dataset.requestId!==state.selected;
  const queueScroll=previousWorkspace?.querySelector('.queue')?.scrollTop||0;
  const detailScroll=previousWorkspace?.dataset.page===page&&previousWorkspace?.dataset.requestId===state.selected?previousWorkspace.querySelector('.detail')?.scrollTop||0:0;
  if(page==='home'){app.innerHTML=landing();setScale();initPageLoading();initHeroVideo();document.title='Aurelia — Thoughtful hospitality';return;}
  if(page==='sent'&&!isSent(state.selected)){navigate('attention');return;}
  if(page==='review'&&isSent(state.selected)){navigate('sent');return;}
  const reviewAlreadyOpen=page==='review'&&Boolean(app.querySelector('.review-shell'));
  if(page==='attention'&&activeRequests().length&&!isSent(state.selected)&&!activeRequests().some(r=>r.id===state.selected)){state.selected=activeRequests()[0].id;save();}
  const active=['attention','review','sent'].includes(page)?'attention':page;
  if(page==='overview')content=dashboard();else if(page==='guests')content=guests();else if(page==='activity')content=activity();else if(page==='review')content=review();else content=`<div class="workspace" data-page="${page}" data-request-id="${state.selected}">${queue()}${page==='sent'?sent():detail()}</div>`;
  // Keep the 1080 px compact sizes; wider screens expand only column spacing.
  content=content.replace(/(<main[^>]*>)/,'$1<div class="content-width">').replace('</main>','</div></main>');
  app.innerHTML=`<div class="shell ${page==='overview'?'overview':page==='review'?'review-shell':['attention','sent'].includes(page)?'attention-shell':''}">${page==='review'?workspaceBrand():sidebar(active)}${profile()}${content}</div>`;
  const workspace=app.querySelector('.attention-shell .workspace');
  if(workspace){workspace.querySelector('.queue').scrollTop=queueScroll;const main=workspace.querySelector('.detail');main.tabIndex=0;main.scrollTop=detailScroll;}
  if(switchingAttention)workspace.querySelector('.detail > .content-width').classList.add('request-entering');
  if(['overview','guests','activity'].includes(page)||(page==='review'&&!reviewAlreadyOpen))initPageLoading();
  if(enteringAttention)initPageLoading();
  document.title=`${({overview:'Overview',attention:request().title,review:'Review message',sent:'Awaiting response',guests:'Guests',activity:'Activity'})[page]} — Aurelia`;
}
function closeDrawer(){drawer.close();if(drawerTrigger?.isConnected)drawerTrigger.focus();}
function openDrawer(mode){drawerTrigger=document.activeElement;drawer.dataset.mode=mode;const r=request();const example=r.id==='cruise'?'The couple is celebrating their 10th wedding anniversary on Sunday.':'';
  let content=mode==='context'?`<h2 id="drawer-title">Is there anything else Aurelia should know about this guest?</h2><label class="sr-only" for="guest-context">Guest context</label><textarea id="guest-context" maxlength="2000" placeholder="Share what makes this guest's stay special.">${escapeHTML(state.contexts[r.id]??example)}</textarea>`:
  `<h2 id="drawer-title">Guide Aurelia</h2><p class="page-subtitle">Choose how you'd like to proceed.</p><fieldset class="guide-options" style="border:0;padding:0;margin-left:0;margin-right:0"><legend class="sr-only">How should Aurelia proceed?</legend>${GUIDES.map(([value,label])=>`<label class="radio-option"><input type="radio" name="guide" value="${value}" ${currentGuide()===value?'checked':''}>${icon(currentGuide()===value?'radioOn':'radioOff')}<span>${label}</span></label>`).join('')}</fieldset><label class="custom-instructions" ${currentGuide()==='custom'?'':'hidden'}><span class="sr-only">Custom instructions</span><textarea id="custom-instructions" maxlength="2000" placeholder="Tell Aurelia how to proceed.">${escapeHTML(state.customInstructions[r.id]||'')}</textarea></label>`;
  drawer.innerHTML=`<div class="drawer-close"><button class="round" data-action="close-drawer" aria-label="Close panel">${icon('close')}</button></div><div class="drawer-content">${content}<p class="form-error" id="drawer-error" role="alert"></p></div><footer class="drawer-footer"><button class="pill black" data-action="update-drawer">Update ${icon('arrow')}</button></footer>`;
  drawer.showModal();
}
function showGuest(id){const r=REQUESTS.find(i=>i.id===id);if(!r)return;drawerTrigger=document.activeElement;drawer.dataset.mode='guest';drawer.innerHTML=`<div class="drawer-close"><button class="round" data-action="close-drawer" aria-label="Close panel">${icon('close')}</button></div><div class="drawer-content"><h2 id="drawer-title">${escapeHTML(r.guest)}</h2><p class="page-subtitle">${r.extra}</p><div class="guest-profile"><span class="tag">${isSent(id)?'Awaiting response':'Needs attention'}</span><h3 class="section-heading" style="margin-top:2rem">${r.title}</h3><p class="page-subtitle">${r.reason}</p>${state.contexts[id]?`<p class="page-subtitle">${escapeHTML(state.contexts[id])}</p>`:''}${id==='cruise'?itinerary():''}</div></div><footer class="drawer-footer"><button class="pill black" data-action="request" data-id="${id}">View request ${icon('arrow')}</button></footer>`;drawer.showModal();}
function updateDrawer(){const r=request();const error=drawer.querySelector('#drawer-error');if(drawer.dataset.mode==='context'){
  const context=drawer.querySelector('#guest-context').value.trim();state.contexts[r.id]=context;delete state.drafts[r.id];record('context',`${r.guest} · ${context||'Guest context cleared.'}`);closeDrawer();const y=window.scrollY;render();window.scrollTo(0,y);toast('Guest knowledge updated.');
 }else{const selected=drawer.querySelector('input[name="guide"]:checked');const custom=drawer.querySelector('#custom-instructions').value.trim();if(!selected)return;if(selected.value==='custom'&&!custom){error.textContent='Add instructions so Aurelia knows how to proceed.';drawer.querySelector('#custom-instructions').focus();return;}
  state.guides[r.id]=selected.value;state.customInstructions[r.id]=custom;delete state.drafts[r.id];record('guide',`${r.guest} · ${GUIDES.find(g=>g[0]===selected.value)[1]}`);closeDrawer();const y=window.scrollY;render();window.scrollTo(0,y);toast('Your guidance has been updated.');}}
document.addEventListener('click',event=>{const el=event.target.closest('[data-action]');if(!el)return;const action=el.dataset.action;
 if(action==='discover'){event.preventDefault();document.querySelector('#discover').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 else if(action==='request'){if(drawer.open)closeDrawer();selectRequest(el.dataset.id);}
 else if(action==='profile'){profileOpen=!profileOpen;const container=document.querySelector('.profile');container.outerHTML=profile();}
 else if(action==='context'||action==='guide')openDrawer(action);
 else if(action==='close-drawer')closeDrawer();
 else if(action==='update-drawer')updateDrawer();
 else if(action==='review'){editing=false;navigate('review');}
 else if(action==='cancel-review'){editing=false;navigate('attention');}
 else if(action==='edit-message'){editing=true;unsavedDraft=state.drafts[state.selected]??defaultDraft();const y=window.scrollY;render();window.scrollTo(0,y);document.querySelector('#message-edit').focus({preventScroll:true});}
 else if(action==='save-message'){const value=document.querySelector('#message-edit').value.trim();if(!value){toast('Write a message before saving.');return;}state.drafts[state.selected]=value;save();editing=false;const y=window.scrollY;render();window.scrollTo(0,y);toast('Message updated.');}
 else if(action==='cancel-edit'){editing=false;const y=window.scrollY;render();window.scrollTo(0,y);}
 else if(action==='send'){if(editing||isSent(state.selected))return;state.sent[state.selected]={at:new Date().toISOString(),message:state.drafts[state.selected]??defaultDraft()};record('sent',`${request().guest} · ${request().title}`);navigate('sent');toast('Message sent successfully',true);}
 else if(action==='next'){const next=activeRequests()[0];if(next)selectRequest(next.id);else navigate('overview');}
 else if(action==='guest')showGuest(el.dataset.id);
 else if(action==='reset'){state=freshState();editing=false;save();navigate('home');toast('Prototype restarted.');}
});
document.addEventListener('click',event=>{if(profileOpen&&!event.target.closest('.profile')){profileOpen=false;const node=document.querySelector('.profile');if(node)node.outerHTML=profile();}});
drawer.addEventListener('change',event=>{if(event.target.name!=='guide')return;for(const radio of drawer.querySelectorAll('input[name="guide"]'))radio.closest('label').querySelector('img').src=asset(radio.checked?'radioOn':'radioOff');drawer.querySelector('.custom-instructions').hidden=event.target.value!=='custom';drawer.querySelector('#drawer-error').textContent='';});
drawer.addEventListener('click',event=>{if(event.target!==drawer)return;const r=drawer.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDrawer();});
drawer.addEventListener('close',()=>{if(drawerTrigger?.isConnected)drawerTrigger.focus();});
document.addEventListener('input',event=>{if(event.target.id!=='guest-search')return;const q=event.target.value.trim().toLowerCase();let visible=0;document.querySelectorAll('[data-guest-name]').forEach(row=>{row.hidden=!row.dataset.guestName.includes(q);if(!row.hidden)visible++;});document.querySelector('#no-guests').hidden=visible>0;});
document.addEventListener('visibilitychange',syncHeroVideo);
motionPreference.addEventListener('change',syncHeroVideo);
window.addEventListener('hashchange',()=>{editing=false;render();window.scrollTo(0,0);const main=document.querySelector('#main');if(main){main.tabIndex=-1;main.focus({preventScroll:true});}});
render();
