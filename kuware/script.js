
// ════════════════════════════════
//  STATE
// ════════════════════════════════
var users   = JSON.parse(localStorage.getItem('kw_users')   || '[]');
var curUser = JSON.parse(localStorage.getItem('kw_current') || 'null');
var votes   = JSON.parse(localStorage.getItem('kw_votes')   || '{}');

// ════════════════════════════════
//  CLAIMS DATA
// ════════════════════════════════
var CLAIMS = [
  {id:1,cat:'Infrastructure',status:'verified', title:'Kenya added 1,200 km of tarmac roads in 2023–2024',          source:'KeNHA Annual Report 2024',              evidence:'KeNHA records confirm 1,248 km of new tarmac roads gazetted Jan 2023–Dec 2024, verified against GPS survey data submitted to Parliament.',       agree:78,  total:3841, date:'12 Mar 2025'},
  {id:2,cat:'Economic',      status:'debunked', title:'Fuel prices dropped by 20% since the last general election', source:'EPRA Petroleum Price Data',              evidence:'EPRA data shows petrol rose from KSh 134.72 to KSh 176.90 per litre between Aug 2022 and Jan 2025 — a 31.4% increase, not a decrease.',      agree:18,  total:5120, date:'08 Feb 2025'},
  {id:3,cat:'Health',        status:'review',   title:'Universal Health Coverage now covers 80% of Kenyans',        source:'Ministry of Health / NHIF Data',         evidence:'Ministry targets 80% by 2027. Current SHA/NHIF enrolment is ~54% as of Q4 2024. Independent verification ongoing.',                         agree:51,  total:2107, date:'20 Jan 2025'},
  {id:4,cat:'Education',     status:'verified', title:'Free Day Secondary Education budget increased by 18% in FY 2024/25', source:'National Treasury Budget Statement', evidence:'Budget allocated KSh 61.8B, up from KSh 52.4B in FY 2023/24 — an increase of 17.94%.',                                                       agree:82,  total:1934, date:'15 Apr 2025'},
  {id:5,cat:'Economic',      status:'debunked', title:'Public debt has reduced under the current administration',  source:'CBK Quarterly Economic Review',           evidence:'CBK data shows public debt grew from KSh 8.7T (2022) to KSh 10.6T (2024). Debt-to-GDP is at 67.4%, above the 55% threshold.',              agree:22,  total:4480, date:'03 May 2025'},
  {id:6,cat:'Infrastructure',status:'review',   title:'SGR Phase 2B extension to Kisumu is 60% complete',          source:'Kenya Railways Corporation',              evidence:'KRC has not released Phase 2B completion data since mid-2023. Parliament\'s Transport Committee is seeking current reports.',               agree:44,  total:987,  date:'29 Apr 2025'},
  {id:7,cat:'Security',      status:'verified', title:'National Police Service recruited 5,000 officers in 2024',  source:'NPS Annual Report 2024',                  evidence:'NPS confirmed graduation of 5,012 constables from various colleges in the 2024 cohort, published in the Kenya Gazette.',                  agree:75,  total:1621, date:'17 Mar 2025'},
  {id:8,cat:'Health',        status:'debunked', title:'Government has built 100 new hospitals in five years',       source:'Ministry of Health Capital Projects List', evidence:'Ministry lists 38 completed health facility constructions 2019–2024 and 29 under construction. The "100 hospitals" figure is unsupported.',  agree:29,  total:3210, date:'11 May 2025'},
  {id:9,cat:'Education',     status:'review',   title:'Primary school enrolment reached 100% in all 47 counties',  source:'Kenya National Bureau of Statistics',     evidence:'KNBS 2024 shows national net enrolment above 92% but 11 counties — mainly ASAL — are still below 80%. Full verification underway.',        agree:58,  total:1430, date:'06 Jun 2025'},
  {id:10,cat:'Security',     status:'review',   title:'Crime rates dropped by 30% since the 2022 elections',       source:'National Crime Research Centre',          evidence:'NCRC data shows a 12% reduction in reported violent crimes 2022–2024. The "30% drop" figure has not been corroborated in any official release.',agree:36, total:892,  date:'01 Jun 2025'},
];

function applyTheme(theme){
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('kuwaref-theme', theme);
}
function toggleTheme(){
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}
(function initTheme(){
  const saved = localStorage.getItem('kuwaref-theme');
  applyTheme(saved || 'dark');
})();
// ════════════════════════════════
//  NAV / PAGE ROUTING
// ════════════════════════════════
var currentPage = 'home';
var PAGES = ['home','claims','pillars','about','methodology','media','contact'];

function navTo(id) {
  if (!PAGES.includes(id)) return;
  // hide all pages
  PAGES.forEach(function(p){ document.getElementById('page-'+p).classList.remove('active'); });
  document.getElementById('page-'+id).classList.add('active');
  // update nav highlight
  PAGES.forEach(function(p){
    var el = document.getElementById('nl-'+p);
    if(el) el.classList.toggle('active', p===id);
  });
  currentPage = id;
  window.scrollTo(0,0);
  // lazy renders
  if(id==='claims') renderPublicClaims('all');
}

// ════════════════════════════════
//  MOBILE MENU
// ════════════════════════════════
function toggleMobile(){ document.getElementById('mobile-menu').classList.toggle('open'); }
function closeMobile(){  document.getElementById('mobile-menu').classList.remove('open'); }

// ════════════════════════════════
//  MODALS
// ════════════════════════════════
function openAuth(panel){
  swPanel(panel);
  document.getElementById('auth-modal').classList.add('open');
}
function closeModal(id){
  var el=document.getElementById(id);
  el.classList.remove('open');
  var vid=el.querySelector('video');
  if(vid){ vid.pause(); vid.currentTime=0; }
}

function swPanel(name){
  clearForms();
  document.getElementById('p-register').style.display = name==='register' ? '' : 'none';
  document.getElementById('p-login').style.display    = name==='login'    ? '' : 'none';
}
function clearForms(){
  document.querySelectorAll('.form-error').forEach(function(e){e.style.display='none';});
  document.querySelectorAll('.form-success').forEach(function(e){e.style.display='none';});
}
function showErr(id){ var e=document.getElementById(id); if(e) e.style.display='block'; }
function setBtn(id,loading,text){
  var b=document.getElementById(id); if(!b) return;
  b.disabled=loading;
  b.innerHTML=loading?'<span class="spinner"></span>Please wait…':text;
}

// ════════════════════════════════
//  REGISTER
// ════════════════════════════════
function doRegister(){
  clearForms();
  var name  = document.getElementById('r-name').value.trim();
  var id    = document.getElementById('r-id').value.trim();
  var phone = document.getElementById('r-phone').value.trim();
  var county= document.getElementById('r-county').value;
  var pass  = document.getElementById('r-pass').value;
  var ok=true;
  if(!name||name.split(' ').length<2){showErr('e-r-name');ok=false;}
  if(!/^\d{7,8}$/.test(id)){showErr('e-r-id');ok=false;}
  if(!/^(\+?254|0)[17]\d{8}$/.test(phone.replace(/\s/g,''))){showErr('e-r-phone');ok=false;}
  if(!county){showErr('e-r-county');ok=false;}
  if(pass.length<6){showErr('e-r-pass');ok=false;}
  if(!ok) return;
  if(users.find(function(u){return u.id===id;})){
    document.getElementById('e-r-id').textContent='This ID is already registered.';
    showErr('e-r-id'); return;
  }
  setBtn('reg-btn',true);
  setTimeout(function(){
    var u={name:name,id:id,phone:phone,county:county,pass:pass};
    users.push(u);
    localStorage.setItem('kw_users',JSON.stringify(users));
    localStorage.setItem('kw_current',JSON.stringify(u));
    curUser=u;
    document.getElementById('reg-ok').style.display='block';
    setBtn('reg-btn',false,'Create My Referee Account');
    showToast('Welcome, '+name.split(' ')[0]+'! 🎉','success');
    setTimeout(function(){ closeModal('auth-modal'); showDash(true); },1200);
  },1400);
}

// ════════════════════════════════
//  LOGIN
// ════════════════════════════════
function doLogin(){
  clearForms();
  var id   = document.getElementById('l-id').value.trim();
  var pass = document.getElementById('l-pass').value;
  var ok=true;
  if(!id){showErr('e-l-id');ok=false;}
  if(!pass){showErr('e-l-pass');ok=false;}
  if(!ok) return;
  setBtn('login-btn',true);
  setTimeout(function(){
    var u=users.find(function(x){return x.id===id&&x.pass===pass;});
    if(!u){
      showErr('e-l-creds');
      setBtn('login-btn',false,'Sign In'); return;
    }
    localStorage.setItem('kw_current',JSON.stringify(u));
    curUser=u;
    document.getElementById('login-ok').style.display='block';
    setBtn('login-btn',false,'Sign In');
    showToast('Welcome back, '+u.name.split(' ')[0]+'!','success');
    setTimeout(function(){ closeModal('auth-modal'); showDash(true); },1000);
  },1200);
}

function logout(){
  curUser=null;
  localStorage.removeItem('kw_current');
  showDash(false);
  showToast('Signed out successfully.','info');
}

// ════════════════════════════════
//  DASHBOARD
// ════════════════════════════════
function showDash(show){
  var site = document.getElementById('main-nav');
  var ticker = document.getElementById('site-ticker');
  document.getElementById('dashboard').style.display = show ? 'block' : 'none';
  // hide all pages and nav when in dash
  PAGES.forEach(function(p){ document.getElementById('page-'+p).style.display = show ? 'none' : ''; });
  if(site) site.style.display = show ? 'none' : '';
  if(ticker) ticker.style.display = show ? 'none' : '';
  if(show && curUser){
    var first = curUser.name.split(' ')[0];
    document.getElementById('dash-first').textContent = first;
    document.getElementById('dash-name').textContent  = curUser.name;
    document.getElementById('dash-avatar').textContent = first.charAt(0).toUpperCase();
    renderDash('all');
    updateDashStats();
  } else if(!show){
    // restore active page visibility
    PAGES.forEach(function(p){
      var el = document.getElementById('page-'+p);
      el.style.display = '';
      el.classList.toggle('active', p===currentPage);
    });
  }
}

function updateDashStats(){
  var uv = votes[curUser ? curUser.id : ''] || {};
  var vCount = Object.keys(uv).length;
  document.getElementById('ds-voted').textContent   = vCount;
  document.getElementById('ds-pending').textContent = Math.max(0, CLAIMS.length - vCount);
}

function renderDash(filter){
  var uv = votes[curUser ? curUser.id : ''] || {};
  var list = filter==='all' ? CLAIMS : CLAIMS.filter(function(c){return c.cat===filter;});
  var el = document.getElementById('dash-claims');
  el.innerHTML = list.map(function(c){
    var sc = c.status==='verified'?'is-verified':c.status==='debunked'?'is-debunked':'is-review';
    var badge = c.status==='verified'
      ? '<span class="badge verified">VERIFIED</span>'
      : c.status==='debunked'
      ? '<span class="badge debunked">DEBUNKED</span>'
      : '<span class="badge review">UNDER REVIEW</span>';
    var myVote = uv[c.id];
    var actions = myVote
      ? '<div class="dc-voted-badge '+(myVote==='true'?'v':myVote==='false'?'d':'u')+'">'+(myVote==='true'?'✅ You said: TRUE':myVote==='false'?'🟥 You said: FALSE':'🟡 You said: NOT SURE')+'</div>'
      : '<button class="dc-vote-btn true-btn"   onclick="castVote('+c.id+',\'true\')"><svg viewBox="0 0 24 24" fill="none"><path d="m5 12 5 5L20 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>TRUE</button>'
       +'<button class="dc-vote-btn false-btn"  onclick="castVote('+c.id+',\'false\')"><svg viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>FALSE</button>'
       +'<button class="dc-vote-btn unsure-btn" onclick="castVote('+c.id+',\'unsure\')"><svg viewBox="0 0 24 24" fill="none"><path d="M12 16v1M12 7a3 3 0 011.93 5.27C13.38 12.73 12 13.56 12 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>NOT SURE</button>';
    return '<div class="dc-item '+sc+'" id="dci-'+c.id+'">'
      +'<div class="dc-header"><div class="dc-title">'+c.title+'</div>'+badge+'</div>'
      +'<div class="dc-meta-row"><span class="dc-cat">'+c.cat+'</span><span class="dc-source">📂 '+c.source+'</span><span class="dc-date">'+c.date+'</span></div>'
      +'<div class="dc-evidence"><strong>📊 Evidence</strong>'+c.evidence+'</div>'
      +'<div class="dc-actions">'+actions+'<div class="dc-result">'+c.agree+'% agree<br><span style="color:var(--txt3)">'+c.total.toLocaleString()+' votes</span></div></div>'
      +'</div>';
  }).join('');
}

function castVote(cid, verdict){
  if(!curUser) return;
  var uv = votes[curUser.id] || {};
  uv[cid] = verdict;
  votes[curUser.id] = uv;
  localStorage.setItem('kw_votes',JSON.stringify(votes));
  var msgs = {true:'✅ Voted: TRUE',false:'🟥 Voted: FALSE',unsure:'🟡 Voted: NOT SURE'};
  showToast(msgs[verdict],'success');
  var el = document.getElementById('dci-'+cid);
  if(el){
    var act = el.querySelector('.dc-actions');
    var res = act ? act.querySelector('.dc-result') : null;
    if(act){
      var bc=verdict==='true'?'v':verdict==='false'?'d':'u';
      var bt=verdict==='true'?'✅ You said: TRUE':verdict==='false'?'🟥 You said: FALSE':'🟡 You said: NOT SURE';
      act.innerHTML='<div class="dc-voted-badge '+bc+'">'+bt+'</div>'+(res?res.outerHTML:'');
    }
  }
  updateDashStats();
}

// Dashboard filter pills
document.getElementById('dash-pill-row').addEventListener('click',function(e){
  var t=e.target; if(!t.hasAttribute('data-df')) return;
  document.querySelectorAll('#dash-pill-row .pill').forEach(function(p){p.classList.remove('active');});
  t.classList.add('active');
  renderDash(t.getAttribute('data-df'));
});

// ════════════════════════════════
//  PUBLIC CLAIMS
// ════════════════════════════════
function renderPublicClaims(filter){
  var list = filter==='all' ? CLAIMS : CLAIMS.filter(function(c){return c.cat===filter;});
  var el = document.getElementById('public-claims-grid');
  el.innerHTML = list.map(function(c){
    var badge = c.status==='verified'
      ? '<span class="badge verified">VERIFIED</span>'
      : c.status==='debunked'
      ? '<span class="badge debunked">DEBUNKED</span>'
      : '<span class="badge review">UNDER REVIEW</span>';
    var fillColor = c.status==='verified'?'var(--verified)':c.status==='debunked'?'var(--debunked)':'var(--review)';
    return '<div class="claim-card" style="animation:fadeUp .5s ease both">'
      +'<div class="cc-top"><span class="cc-tag">'+c.cat+'</span>'+badge+'</div>'
      +'<div class="cc-title">'+c.title+'</div>'
      +'<div class="cc-source">📂 '+c.source+'</div>'
      +'<div class="cc-meter"><div class="cc-meter-fill" style="width:'+c.agree+'%;background:'+fillColor+'"></div></div>'
      +'<div class="cc-meta"><span>'+c.agree+'% community agreement</span><span>'+c.total.toLocaleString()+' votes</span></div>'
      +'</div>';
  }).join('');
}

// Claims page filter pills
document.getElementById('page-claims').addEventListener('click',function(e){
  if(!e.target.classList.contains('pill') || !e.target.hasAttribute('data-filter')) return;
  document.querySelectorAll('#page-claims .pill').forEach(function(p){p.classList.remove('active');});
  e.target.classList.add('active');
  renderPublicClaims(e.target.getAttribute('data-filter'));
});

// ════════════════════════════════
//  CONTACT FORM
// ════════════════════════════════
function submitContact(){
  clearForms();
  var name    = document.getElementById('cf-name').value.trim();
  var email   = document.getElementById('cf-email').value.trim();
  var subject = document.getElementById('cf-subject').value;
  var message = document.getElementById('cf-message').value.trim();
  var ok=true;
  if(!name){showErr('err-cf-name');ok=false;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showErr('err-cf-email');ok=false;}
  if(!subject){showErr('err-cf-subject');ok=false;}
  if(!message){showErr('err-cf-message');ok=false;}
  if(!ok) return;
  setBtn('cf-btn',true);
  setTimeout(function(){
    document.getElementById('contact-form-success').style.display='block';
    setBtn('cf-btn',false,'Send Message');
    showToast('Message sent! We\'ll be in touch.','success');
    ['cf-name','cf-email','cf-message'].forEach(function(id){document.getElementById(id).value='';});
    document.getElementById('cf-subject').value='';
  },1300);
}

// ════════════════════════════════
//  MEDIA MODAL
// ════════════════════════════════
var MEDIA = {
  kuwareflaunch: {video:'images/kuwaref.mp4', type:'🎬 KuwaRef · Official Launch', title:'Watch: The KuwaRef Launch — Kenya\'s Referee Nation Begins', desc:'The official launch video for KuwaRef, introducing Kenya\'s first citizen-powered fact-checking platform and the Referee Nation movement.'},
  ntvKenya:    {emoji:'📺',type:'🔴 NTV Kenya · Prime Time News',    title:'How KuwaRef is changing the way Kenyan youth engage with political facts',               desc:'A prime-time feature exploring how Data Determinics built a civic fact-checking movement reaching tens of thousands across Kenyan campuses. The segment features exclusive interviews with KuwaRef founders and university students ahead of the 2027 elections.'},
  nationMedia: {emoji:'📰',type:'📰 Daily Nation · Front Page',       title:'Data Determinics: The startup holding politicians to account with numbers',              desc:'An in-depth profile exploring how a small team of Kenyan researchers and media professionals built a platform that cross-references political claims against official government data — and why it matters.'},
  citizenTv:   {emoji:'📡',type:'🔴 Citizen TV · Daybreak',           title:'Fact or Fiction? Young Kenyans are now the referees of political truth',                 desc:'The Daybreak team examines how the "Referee Nation" movement is growing beyond university campuses into mainstream civic discourse, with a live demonstration of the KuwaRef platform.'},
  theStandard: {emoji:'✍️',type:'📝 The Standard · Opinion',          title:'Why every Kenyan should be a referee before they vote',                                  desc:'A column arguing that data literacy is the missing ingredient in Kenya\'s democratic process, citing KuwaRef\'s methodology as a model for citizen-led accountability and calling for expansion to all 47 counties.'},
  kbc:         {emoji:'🎙️',type:'🎙️ KBC Radio · Breakfast Show',    title:'KuwaRef co-founders on building Kenya\'s first citizen fact-check platform',             desc:'A 20-minute interview with the founding team of Data Determinics, covering the origins of KuwaRef, the challenges of building civic tech in Kenya, and plans to reach 100,000 referees by the 2027 general election.'},
};
function openMediaModal(key){
  var d=MEDIA[key]; if(!d) return;
  var visual=document.getElementById('mm-visual');
  if(d.video){
    visual.innerHTML='<video src="'+d.video+'" controls playsinline style="width:100%;height:100%;object-fit:cover;background:#000"></video>';
  } else {
    visual.innerHTML=d.emoji;
  }
  document.getElementById('mm-type').textContent=d.type;
  document.getElementById('mm-title').textContent=d.title;
  document.getElementById('mm-desc').textContent=d.desc;
  document.getElementById('media-modal').classList.add('open');
}

// ════════════════════════════════
//  TOAST
// ════════════════════════════════
var toastTimer;
function showToast(msg,type){
  var t=document.getElementById('toast');
  t.className='toast '+(type||'info');
  t.textContent=msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){t.classList.remove('show');},3400);
}

// ════════════════════════════════
//  HERO SLIDER
// ════════════════════════════════
(function(){
  var slides=document.querySelectorAll('.kw-slide');
  var dots=document.querySelectorAll('.kw-dot');
  var ctr=document.getElementById('kwCtr');
  var prog=document.getElementById('kwProg');
  if(!slides.length) return;
  var n=slides.length, cur=0, timer;
  function goTo(i){
    slides[cur].classList.remove('on'); dots[cur].classList.remove('on');
    cur=(i+n)%n;
    slides[cur].classList.add('on'); dots[cur].classList.add('on');
    if(ctr) ctr.innerHTML='<b>'+String(cur+1).padStart(2,'0')+'</b> / '+String(n).padStart(2,'0');
    var dur=parseInt(slides[cur].getAttribute('data-dur')||'8000',10);
    if(prog){prog.classList.remove('run');prog.style.animationDuration=dur+'ms';void prog.offsetWidth;prog.classList.add('run');}
    clearInterval(timer); timer=setInterval(function(){goTo(cur+1);},dur);
  }
  document.getElementById('kwPrev').onclick=function(){goTo(cur-1);};
  document.getElementById('kwNext').onclick=function(){goTo(cur+1);};
  dots.forEach(function(d,i){d.onclick=function(){goTo(i);};});
  var d0=parseInt(slides[0].getAttribute('data-dur')||'8000',10);
  if(prog) prog.style.animationDuration=d0+'ms';
  timer=setInterval(function(){goTo(cur+1);},d0);
})();

// ════════════════════════════════
//  COUNT-UP (scoreboard)
// ════════════════════════════════
function countUp(el,target,dur){
  if(!el) return;
  var start=performance.now();
  (function step(now){
    var p=Math.min((now-start)/dur,1), e=1-Math.pow(1-p,3);
    el.textContent=Math.round(target*e).toLocaleString();
    if(p<1) requestAnimationFrame(step); else el.textContent=target.toLocaleString();
  })(start);
}
var sbDone=false;
var sbObs=new IntersectionObserver(function(entries){
  if(entries[0].isIntersecting&&!sbDone){
    sbDone=true;
    countUp(document.getElementById('sb-total'),1847,1600);
    countUp(document.getElementById('sb-v'),1214,1400);
    countUp(document.getElementById('sb-d'),389,1200);
    countUp(document.getElementById('sb-r'),244,1000);
  }
},{threshold:.3});
var sb=document.querySelector('.scoreboard');
if(sb) sbObs.observe(sb);

// ════════════════════════════════
//  FADE-IN CARDS ON SCROLL
// ════════════════════════════════
var fadeObs=new IntersectionObserver(function(entries){
  entries.forEach(function(e){
    if(e.isIntersecting){e.target.style.opacity='1';e.target.style.transform='translateY(0)';}
  });
},{threshold:.08});
function observeCards(){
  document.querySelectorAll('.claim-card,.step-card,.testi-card,.media-card,.pillar-card,.am,.contact-item').forEach(function(el){
    el.style.opacity='0';el.style.transform='translateY(20px)';
    el.style.transition='opacity .45s ease,transform .45s ease';
    fadeObs.observe(el);
  });
}
observeCards();

// ════════════════════════════════
//  AUTO-RESTORE SESSION
// ════════════════════════════════
if(curUser){ showDash(true); }

// nav-link active on page load
document.getElementById('nl-home').classList.add('active');
