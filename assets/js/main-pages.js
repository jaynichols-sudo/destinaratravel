/* Shared behaviour for the main pages. Moved out of the inline <script> block so browsers can cache it. */
setTimeout(function(){document.querySelectorAll('.reveal,.reveal-left,.reveal-right,.reveal-scale,.hero-badge,.hero h1,.hero p,.hero-buttons').forEach(function(e){e.style.opacity='1';e.style.transform='none'})},2000);// PAGE LOADER
window.addEventListener('load', () => {
  setTimeout(() => {
    var pl=document.getElementById('pageLoader');if(pl)pl.classList.add('hidden');
    animateHero();
  }, 500);
});

// HERO ANIMATIONS
function animateHero() {
  const els = document.querySelectorAll('.hero-badge, .hero h1, .hero p, .hero-buttons');
  els.forEach((el, i) => {
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
      el.style.transition = 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
    }, i * 200);
  });
}

// HERO SLIDESHOW
let currentSlide = 0;
const slides = document.querySelectorAll('.hero-bg-slide');
setInterval(() => { if(slides.length===0)return;
  slides[currentSlide].classList.remove('active');
  currentSlide = (currentSlide + 1) % slides.length;
  slides[currentSlide].classList.add('active');
}, 5000);

// PARTICLES
const particlesContainer = document.getElementById('heroParticles');
for (let i = 0; i < 30; i++) {
  const p = document.createElement('div');
  p.className = 'particle';
  p.style.left = Math.random() * 100 + '%';
  p.style.animationDuration = (Math.random() * 10 + 8) + 's';
  p.style.animationDelay = Math.random() * 10 + 's';
  p.style.width = p.style.height = (Math.random() * 4 + 2) + 'px';
  if(particlesContainer)particlesContainer.appendChild(p);
}

// NAV SCROLL
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

// HAMBURGER
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  mobileMenu.classList.toggle('active');
  document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
});
function closeMobile() {
  hamburger.classList.remove('active');
  mobileMenu.classList.remove('active');
  document.body.style.overflow = '';
}

// CURSOR GLOW
const glow = document.getElementById('cursorGlow');
if (glow && window.innerWidth > 768) {
  document.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
}

// SCROLL REVEAL
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);
document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
  observer.observe(el);
});

// TESTIMONIAL SLIDER
const testTrack = document.getElementById('testTrack');
const testDots = document.querySelectorAll('.test-dot');
let currentTest = 0;
testDots.forEach(dot => {
  dot.addEventListener('click', () => {
    currentTest = parseInt(dot.dataset.slide);
    updateTestSlider();
  });
});
function updateTestSlider() {
  if(testTrack)testTrack.style.transform = 'translateX(-' + (currentTest * 100) + '%)';
  testDots.forEach((d, i) => d.classList.toggle('active', i === currentTest));
}
// Auto-advance
setInterval(() => {
  currentTest = (currentTest + 1) % 3;
  updateTestSlider();
}, 6000);

// MAP PIN HOVER
document.querySelectorAll('.map-pin').forEach(pin => {
  pin.addEventListener('mouseenter', e => {
    const dest = e.target.dataset.dest;
    // Highlight matching card
    document.querySelectorAll('.dest-card').forEach(card => {
      card.style.borderColor = card.dataset.dest === dest ? 'var(--color-accent)' : 'rgba(255,255,255,0.08)';
      card.style.background = card.dataset.dest === dest ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)';
    });
  });
});

// DEST CARD HOVER - highlight matching pin
document.querySelectorAll('.dest-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    const dest = card.dataset.dest;
    document.querySelectorAll('.map-pin').forEach(pin => {
      pin.style.transform = pin.dataset.dest === dest ? 'translate(-50%,-50%) scale(1.8)' : 'translate(-50%,-50%)';
    });
  });
  card.addEventListener('mouseleave', () => {
    document.querySelectorAll('.map-pin').forEach(pin => {
      pin.style.transform = 'translate(-50%,-50%)';
    });
  });
});

// MULTI-STEP FORM
function nextStep(step) {
  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
  document.querySelector('[data-step="' + step + '"]').classList.add('active');
  // Update progress
  document.querySelectorAll('.form-progress-step').forEach((p, i) => {
    p.classList.toggle('active', i < step);
  });
}
function submitForm() {
  nextStep(4);
}

// SMOOTH SCROLL
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// TILT EFFECT ON SERVICE CARDS
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;
    card.style.transform = 'translateY(-10px) perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'translateY(0) perspective(1000px) rotateX(0) rotateY(0)';
  });
});


// DESTINATION TABS
document.querySelectorAll('.dest-tab').forEach(function(tab){
tab.addEventListener('click',function(){
document.querySelectorAll('.dest-tab').forEach(function(t){t.classList.remove('active')});
tab.classList.add('active');
document.querySelectorAll('.dest-content-panel').forEach(function(p){p.classList.remove('active')});
var c=tab.dataset.continent;document.querySelector('.dest-content-panel[data-panel="'+c+'"]').classList.add('active');
});});

// QUIZ LOGIC
var quizAnswers=[];
document.querySelectorAll('.quiz-option').forEach(function(opt){
opt.addEventListener('click',function(){
this.closest('.quiz-options').querySelectorAll('.quiz-option').forEach(function(o){o.classList.remove('selected')});
this.classList.add('selected');quizAnswers.push(this.dataset.value);
var currentQ=this.closest('.quiz-question');
var qNum=parseInt(currentQ.dataset.q);
setTimeout(function(){
if(qNum<4){currentQ.classList.remove('active');
var n=qNum+1;document.querySelector('.quiz-question[data-q="'+n+'"]').classList.add('active');
document.querySelectorAll('.quiz-progress-dot').forEach(function(dot,i){dot.classList.toggle('filled',i<=qNum)});
}else{currentQ.classList.remove('active');showQuizResult();}},400);});});

function showQuizResult(){
var t={relaxation:'The Luxury Relaxer',adventure:'The Bold Explorer',culture:'The Cultural Connoisseur',luxury:'The Refined Traveler'};
var ds={relaxation:'You crave serenity. We recommend the Maldives, Bora Bora, or a luxury Caribbean cruise.',adventure:'You live for adrenaline. We recommend Patagonia, an African safari, or an Alaskan expedition.',culture:'You travel to learn. We recommend Japan, Italy, or a Mediterranean cruise.',luxury:'You appreciate the finer things. We recommend the French Riviera, Dubai, or Regent Seven Seas.'};
var type=quizAnswers[0]||'relaxation';
document.getElementById('resultTitle').textContent=t[type]||t.relaxation;
document.getElementById('resultDesc').textContent=ds[type]||ds.relaxation;
document.getElementById('quizResult').classList.add('active');
document.querySelectorAll('.quiz-progress-dot').forEach(function(d){d.classList.add('filled')});}

// FAQ ACCORDION
document.querySelectorAll('.faq-q').forEach(function(q){
q.addEventListener('click',function(){
var item=q.closest('.faq-item');var wasOpen=item.classList.contains('open');
document.querySelectorAll('.faq-item').forEach(function(i){i.classList.remove('open')});
if(!wasOpen)item.classList.add('open');});});


// ACCESSIBILITY ENHANCEMENTS
// FAQ aria-expanded toggle
document.querySelectorAll('.faq-q').forEach(function(btn){
btn.addEventListener('click',function(){
var expanded=this.getAttribute('aria-expanded')==='true';
document.querySelectorAll('.faq-q').forEach(function(b){b.setAttribute('aria-expanded','false')});
this.setAttribute('aria-expanded',expanded?'false':'true');
});
});
// dest-exp-card keyboard and click navigation
document.querySelectorAll('.dest-exp-card').forEach(function(card){
var h4=card.querySelector('h4');
if(h4){
var name=h4.textContent.trim().toLowerCase().replace(/,\s*/g,'-').replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'');
card.style.cursor='pointer';
card.addEventListener('click',function(){window.location='/destinations/'+name;});
card.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();this.click();}});
}
});
// Fix continent tabs z-index and re-attach handlers
document.querySelectorAll('.dest-tab').forEach(function(tab){
tab.style.position='relative';
tab.style.zIndex='10';
tab.addEventListener('click',function(e){
e.stopPropagation();
var continent=this.dataset.continent;
document.querySelectorAll('.dest-tab').forEach(function(t){t.classList.remove('active')});
document.querySelectorAll('.dest-content-panel').forEach(function(p){p.classList.remove('active')});
this.classList.add('active');
var panel=document.querySelector('[data-panel="'+continent+'"]');
if(panel)panel.classList.add('active');
});
});
// Mobile menu fix
var menuBtn=document.querySelector('.menu-btn');
var navLinks=document.querySelector('.nav-links');
if(menuBtn&&navLinks){
menuBtn.addEventListener('click',function(e){
e.stopPropagation();
navLinks.classList.toggle('active');
this.classList.toggle('active');
var expanded=navLinks.classList.contains('active');
this.setAttribute('aria-expanded',expanded);
this.setAttribute('aria-label',expanded?'Close menu':'Open menu');
});
}



// STICKY CTA - show after scrolling past hero
var stickyCta = document.getElementById('stickyCta');
if(stickyCta){
  window.addEventListener('scroll',function(){
    if(window.scrollY > 800){
      stickyCta.style.opacity='1';
      stickyCta.style.pointerEvents='auto';
    } else {
      stickyCta.style.opacity='0';
      stickyCta.style.pointerEvents='none';
    }
  });
  // Hide when near contact form
  var contactSection = document.getElementById('contact');
  if(contactSection){
    var ctaObserver = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          stickyCta.style.opacity='0';
          stickyCta.style.pointerEvents='none';
        }
      });
    },{threshold:0.3});
    ctaObserver.observe(contactSection);
  }
}

// QUIZ DESTINATION RECOMMENDATIONS
var quizRecs = {
  'beach-romance': ['Maldives','Santorini, Greece','Fiji','Seychelles'],
  'beach-family': ['Caribbean Islands','Hawaii','Costa Rica','Mexico'],
  'beach-friends': ['Thailand','Bali, Indonesia','Caribbean Islands','Barcelona, Spain'],
  'beach-solo': ['Bali, Indonesia','Thailand','Sri Lanka','Portugal'],
  'adventure-romance': ['Iceland','New Zealand','Patagonia','Costa Rica'],
  'adventure-family': ['Costa Rica','Alaska','Australia','New Zealand'],
  'adventure-friends': ['Peru','Iceland','South Africa','Vietnam'],
  'adventure-solo': ['New Zealand','Iceland','Vietnam','Peru'],
  'culture-romance': ['Paris, France','Tuscany, Italy','Japan','Jordan'],
  'culture-family': ['Japan','Egypt','Peru','India'],
  'culture-friends': ['Japan','Morocco','Cambodia','Barcelona, Spain'],
  'culture-solo': ['Japan','Morocco','India','Cambodia'],
  'luxury-romance': ['Maldives','French Polynesia','Amalfi Coast, Italy','Santorini, Greece'],
  'luxury-family': ['Dubai, UAE','Hawaii','Caribbean Islands','Australia'],
  'luxury-friends': ['French Riviera','Dubai, UAE','Barcelona, Spain','Amalfi Coast, Italy'],
  'luxury-solo': ['Japan','French Riviera','Bali, Indonesia','Dubai, UAE']
};
// Override the quiz result to show recommendations
var origQuizFunc = window.showQuizResult;
function enhanceQuizResult(style, companion){
  var key = style + '-' + companion;
  var recs = quizRecs[key] || quizRecs['beach-romance'];
  var container = document.getElementById('quizRecommendations');
  var cards = document.getElementById('quizDestCards');
  if(container && cards){
    cards.innerHTML = '';
    recs.forEach(function(dest){
      var slug = dest.toLowerCase().replace(/,\s*/g,'-').replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'');
      var card = document.createElement('a');
      card.href = '/destinations/' + slug;
      card.style.cssText = 'background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.15);border-radius:12px;padding:15px 20px;color:white;text-decoration:none;font-weight:600;font-family:var(--font-display);transition:all 0.3s;min-width:150px;text-align:center';
      card.textContent = dest;
      card.onmouseover = function(){this.style.background='var(--color-accent)';this.style.borderColor='var(--color-accent)'};
      card.onmouseout = function(){this.style.background='rgba(255,255,255,0.1)';this.style.borderColor='rgba(255,255,255,0.15)'};
      cards.appendChild(card);
    });
    container.style.display = 'block';
  }
}

// Hook into the quiz completion
var quizSteps = document.querySelectorAll('.quiz-step');
var quizOptions = document.querySelectorAll('.quiz-option');
var userAnswers = {style:'beach',companion:'romance',dining:'',item:''};
var answerMap = {
  'Relaxing on a beautiful beach':'beach',
  'Exploring rugged landscapes':'adventure',
  'Discovering history & culture':'culture',
  'Discovering history \u0026 culture':'culture',
  'Being pampered in luxury':'luxury',
  'My significant other':'romance',
  'The whole family':'family',
  'My best friends':'friends',
  'Just me, myself & I':'solo',
  'Just me, myself \u0026 I':'solo'
};
quizOptions.forEach(function(opt){
  opt.addEventListener('click',function(){
    var text = this.textContent.trim();
    Object.keys(answerMap).forEach(function(key){
      if(text.includes(key.substring(0,15))){
        var val = answerMap[key];
        if(['beach','adventure','culture','luxury'].indexOf(val) !== -1) userAnswers.style = val;
        if(['romance','family','friends','solo'].indexOf(val) !== -1) userAnswers.companion = val;
      }
    });
  });
});
// Watch for quiz result display
var quizObserver = new MutationObserver(function(mutations){
  mutations.forEach(function(m){
    if(m.target.style && m.target.style.display !== 'none'){
      var resultHeading = m.target.querySelector('h2');
      if(resultHeading && resultHeading.textContent.includes('You')){
        setTimeout(function(){enhanceQuizResult(userAnswers.style, userAnswers.companion)},500);
      }
    }
  });
});
quizSteps.forEach(function(step){
  quizObserver.observe(step,{attributes:true,attributeFilter:['style','class']});
});

// TOOL CARD KEYBOARD SUPPORT
document.querySelectorAll('.tool-card').forEach(function(card){
  if(!card.getAttribute('tabindex')) card.setAttribute('tabindex','0');
  if(!card.getAttribute('role')) card.setAttribute('role','button');
  card.addEventListener('keydown',function(e){
    if(e.key==='Enter'||e.key===' '){e.preventDefault();this.click();}
  });
});


// MAP PIN TOUCH SUPPORT
document.querySelectorAll('.map-pin-link').forEach(pin => {
  pin.addEventListener('touchstart', function(e) {
    document.querySelectorAll('.map-pin-link .map-tooltip').forEach(t => t.classList.remove('active'));
    this.querySelector('.map-tooltip').classList.add('active');
  });
  pin.addEventListener('mouseenter', function() {
    this.querySelector('.map-tooltip').classList.add('active');
  });
  pin.addEventListener('mouseleave', function() {
    this.querySelector('.map-tooltip').classList.remove('active');
  });
});
