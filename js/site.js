(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var html=document.documentElement;
  function clamp(v,a,b){return v<a?a:v>b?b:v}

  /* smooth scroll */
  var lenis=null;
  if(!reduce&&window.Lenis){lenis=new Lenis({lerp:.085,smoothWheel:true,wheelMultiplier:.95});window.lenisInstance=lenis}

  /* page change: an ink sheet rises with the name of the next page, then lifts away */
  var veil=document.querySelector('.veil'),vname=veil?veil.querySelector('b'):null,arriving=html.classList.contains('arriving');
  try{sessionStorage.removeItem('wf-veil')}catch(e){}
  if(arriving&&veil){vname.textContent=html.getAttribute('data-arrive')||'';setTimeout(function(){html.classList.remove('arriving');veil.classList.add('lift');setTimeout(function(){veil.classList.remove('lift')},1000)},260)}
  else html.classList.remove('arriving');
  function nameFor(a){var t=a.getAttribute('data-name');if(t)return t;var h=a.getAttribute('href').replace(/#.*$/,'').replace(/\.html$/,'');var nav=document.querySelector('header nav a[href="'+h+'.html"]');if(nav)return nav.textContent;if(h==='index')return 'Word Force';var tt=a.querySelector('.t,h3,b');return tt?tt.textContent:'Word Force'}
  document.addEventListener('click',function(e){
    var a=e.target.closest('a');if(!a||reduce||!veil||a.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var href=a.getAttribute('href')||'';if(!/\.html(#.*)?$/.test(href)||/^[a-z]+:/i.test(href))return;
    var u=new URL(a.href,location.href);if(u.pathname===location.pathname)return;
    e.preventDefault();var n=nameFor(a);vname.textContent=n;try{sessionStorage.setItem('wf-veil',n)}catch(err){}
    veil.classList.remove('lift');veil.classList.add('cover');setTimeout(function(){location.href=u.href},900);
  });
  addEventListener('pageshow',function(ev){if(ev.persisted&&veil){veil.classList.remove('cover');html.classList.remove('arriving')}});
  var START=arriving?700:80;

  /* typesetting: keep the last two words of a paragraph together, and split titles into words */
  document.querySelectorAll('h2,p,.quote span').forEach(function(el){if(el.closest('.say'))return;var l=el.lastChild;if(!l||l.nodeType!==3)return;var t=l.nodeValue.replace(/\s+$/,''),i=t.lastIndexOf(' ');if(i>0)l.nodeValue=t.slice(0,i)+' '+t.slice(i+1)});
  if(!reduce)document.querySelectorAll('h1:not(.nosplit)').forEach(function(h){
    var txt=h.textContent.trim(),words=txt.split(/\s+/);h.setAttribute('aria-label',txt);h.textContent='';h.classList.add('split');
    words.forEach(function(w,i){var o=document.createElement('span');o.className='w';o.setAttribute('aria-hidden','true');var n=document.createElement('span');n.textContent=w;n.style.transitionDelay=(i*60)+'ms';o.appendChild(n);h.appendChild(o);if(i<words.length-1)h.appendChild(document.createTextNode(' '))});
  });

  /* manifesto lines: every word starts pale and darkens as the line passes the middle of the screen */
  var sayWords=[];
  document.querySelectorAll('.say').forEach(function(el){
    var txt=el.textContent.trim().split(/\s+/);el.setAttribute('aria-label',el.textContent.trim());el.textContent='';
    txt.forEach(function(w,i){var s=document.createElement('span');s.className='wd';s.setAttribute('aria-hidden','true');s.textContent=w;el.appendChild(s);if(i<txt.length-1)el.appendChild(document.createTextNode(' '));sayWords.push(s)});
  });
  function sayTick(){
    if(!sayWords.length)return;
    var line=innerHeight*.62;
    for(var i=0;i<sayWords.length;i++){var r=sayWords[i].getBoundingClientRect();sayWords[i].classList.toggle('lit',reduce||r.top<line)}
  }

  /* intro */
  setTimeout(function(){
    document.querySelectorAll('.split,.hero').forEach(function(el){el.classList.add('on')});
    document.querySelectorAll('.fade').forEach(function(el,i){el.style.transitionDelay=(420+i*110)+'ms';el.classList.add('on')});
  },START);

  /* reveals */
  var rows=[].slice.call(document.querySelectorAll('.list .row,.facts li,.pieces li,.card,.verse,.figs figure,.stat,.svc>div,.mf li'));
  rows.forEach(function(r){r.classList.add('rv')});
  var watch=[].slice.call(document.querySelectorAll('.lines')).filter(function(l){return !l.closest('.panel')});
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){var k=0;es.forEach(function(x){if(x.isIntersecting){if(x.target.classList.contains('rv'))x.target.style.transitionDelay=(k++*55)+'ms';x.target.classList.add('on');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px'});
    rows.concat(watch).forEach(function(r){io.observe(r)});
  }else rows.concat(watch).forEach(function(r){r.classList.add('on')});

  /* the ink panel widens to the edges of the screen as it arrives */
  var panels=[].slice.call(document.querySelectorAll('.panel'));
  function panelTick(){
    panels.forEach(function(p){
      var bg=p.querySelector('.panel-bg'),r=p.getBoundingClientRect(),q=reduce?1:clamp((innerHeight-r.top)/(innerHeight*.8),0,1),k=1-Math.pow(1-q,3);
      bg.style.setProperty('--px',((1-k)*6).toFixed(3)+'vw');
      if(!p.classList.contains('done')&&q>.55){p.classList.add('done');p.querySelectorAll('.lines').forEach(function(l){l.classList.add('on')})}
    });
  }

  /* header hides on the way down, returns on the way up */
  var head=document.querySelector('header'),last=0;
  function headerTick(){var y=scrollY;if(Math.abs(y-last)>4){head.classList.toggle('hide',y>160&&y>last);last=y}}

  /* cursor label, with a picture of the project when a row has one */
  var c=null,lab,pv,cx=-400,cy=-400,px=-400,py=-400;
  if(fine&&!reduce){
    c=document.createElement('div');c.className='cursor';c.setAttribute('aria-hidden','true');
    pv=document.createElement('img');pv.className='pv';pv.alt='';lab=document.createElement('span');lab.className='lab';
    c.appendChild(pv);c.appendChild(lab);document.body.appendChild(c);
    addEventListener('mousemove',function(e){px=e.clientX+24;py=e.clientY+18});
    document.querySelectorAll('[data-cursor]').forEach(function(el){
      el.addEventListener('mouseenter',function(){lab.textContent=el.dataset.cursor;var im=el.dataset.img;c.classList.toggle('img',!!im);if(im)pv.src=im;c.classList.add('on')});
      el.addEventListener('mouseleave',function(){c.classList.remove('on')});
    });
  }

  /* pictures drift a little slower than the page */
  var pars=[];
  if(false){document.querySelectorAll('.card .pic').forEach(function(el){if(el.querySelector('img')){el.setAttribute('data-par','');pars.push(el)}})}
  function parTick(){
    for(var i=0;i<pars.length;i++){var r=pars[i].getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;var c=(r.top+r.height/2-innerHeight/2)/innerHeight;pars[i].style.setProperty('--py',(c*-6).toFixed(2)+'%')}
  }

  function frame(t){
    if(lenis)lenis.raf(t);
    panelTick();headerTick();sayTick();parTick();
    if(c){cx+=(px-cx)*.18;cy+=(py-cy)*.18;c.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0)'}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* the reel in the hero: the real work, one project at a time */
(function(){
  var reel=document.querySelector('.reel');if(!reel)return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var imgs=[].slice.call(reel.querySelectorAll('.reel-frame img')),frame=reel.querySelector('.reel-frame');
  var nameEl=reel.querySelector('.reel-cap b'),roleEl=reel.querySelector('.reel-cap .role'),countEl=reel.querySelector('.reel-cap .count'),bar=reel.querySelector('.reel-time i');
  var i=0,DUR=4200,timer=null,paused=false;
  function show(n){
    var prev=imgs[i];i=(n+imgs.length)%imgs.length;var cur=imgs[i];
    imgs.forEach(function(im){im.classList.remove('was')});
    if(prev!==cur){prev.classList.remove('now');prev.classList.add('was')}
    cur.classList.add('now');
    nameEl.textContent=cur.dataset.name;roleEl.textContent=cur.dataset.role;countEl.textContent=(i+1)+' of '+imgs.length;
    frame.href=cur.dataset.href;frame.setAttribute('data-name',cur.dataset.name);frame.setAttribute('aria-label',cur.dataset.name+', '+cur.dataset.role);
    if(bar&&!reduce){bar.classList.remove('run');void bar.offsetWidth;bar.style.setProperty('--dur',DUR+'ms');bar.classList.add('run')}
  }
  function loop(){clearTimeout(timer);if(reduce||paused)return;timer=setTimeout(function(){show(i+1);loop()},DUR)}
  show(0);setTimeout(loop,900);
  reel.addEventListener('mouseenter',function(){paused=true;clearTimeout(timer);if(bar){var w=getComputedStyle(bar).transform;bar.classList.remove('run');bar.style.transform=w}});
  reel.addEventListener('mouseleave',function(){paused=false;if(bar)bar.style.transform='';show(i+1);loop()});
  document.addEventListener('visibilitychange',function(){if(document.hidden)clearTimeout(timer);else loop()});
})();

/* before and after */
(function(){
  document.querySelectorAll('.compare').forEach(function(box){
    var r=box.querySelector('input');if(!r)return;
    function set(){box.style.setProperty('--p',r.value+'%')}
    r.addEventListener('input',set);set();
  });
})();

/* films load from YouTube only when someone presses play */
(function(){
  document.querySelectorAll('.player[data-yt]').forEach(function(p){
    var b=p.querySelector('.play');if(!b)return;
    b.addEventListener('click',function(){
      var id=p.dataset.yt;if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;
      var f=document.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0';
      f.title=b.getAttribute('aria-label')||'Film';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
      f.referrerPolicy='strict-origin-when-cross-origin';
      p.innerHTML='';p.appendChild(f);
    });
  });
})();

/* theme: follows the system until someone presses the button */
(function(){
  var root=document.documentElement,btns=[].slice.call(document.querySelectorAll('.theme'));
  var mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
  function now(){var t=root.getAttribute('data-theme');return t||(mq&&mq.matches?'dark':'light')}
  function label(){var d=now()==='dark';btns.forEach(function(b){var s=d?'Switch to light mode':'Switch to dark mode';b.setAttribute('aria-label',s);b.title=s;b.setAttribute('aria-pressed',d?'true':'false')})}
  function set(t){root.setAttribute('data-theme',t);try{localStorage.setItem('wf-theme',t)}catch(e){}label()}
  btns.forEach(function(b){b.addEventListener('click',function(){
    var t=now()==='dark'?'light':'dark',calm=matchMedia('(prefers-reduced-motion: reduce)').matches,r=b.getBoundingClientRect();
    root.style.setProperty('--tx',(r.left+r.width/2)+'px');root.style.setProperty('--ty',(r.top+r.height/2)+'px');
    if(document.startViewTransition&&!calm){root.classList.add('theming');var v=document.startViewTransition(function(){set(t)});v.finished.then(function(){root.classList.remove('theming')},function(){root.classList.remove('theming')})}
    else set(t);
  })});
  if(mq&&mq.addEventListener)mq.addEventListener('change',label);
  label();
})();

/* reels play while they are on screen and pause when they leave */
(function(){
  var vids=[].slice.call(document.querySelectorAll('.reel-v video, .clip video'));if(!vids.length)return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window)){vids.forEach(function(v){v.controls=true});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting&&e.intersectionRatio>.35){v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){v.controls=true})}else v.pause()})},{threshold:[0,.35,.6]});
  vids.forEach(function(v){io.observe(v)});
})();


/* the hero word turns over */
(function(){
  var rot=document.querySelector('.rot');if(!rot)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var w=[].slice.call(rot.children),i=0;
  setInterval(function(){var a=w[i];i=(i+1)%w.length;var b=w[i];a.classList.remove('on');a.classList.add('out');b.classList.remove('out');b.style.transition='none';b.style.transform='translateY(105%)';void b.offsetWidth;b.style.transition='';b.style.transform='';b.classList.add('on');setTimeout(function(){a.classList.remove('out')},950)},2300);
})();

/* dropdown pictures follow the link under the pointer */
(function(){
  document.querySelectorAll('.dd-p').forEach(function(p){
    var img=p.querySelector('.dd-pv img');if(!img)return;
    p.querySelectorAll('[data-pv]').forEach(function(a){
      function go(){var src=a.getAttribute('data-pv');if(!src||img.getAttribute('src')===src)return;img.classList.add('swap');setTimeout(function(){img.src=src;img.onload=function(){img.classList.remove('swap')}},140)}
      a.addEventListener('mouseenter',go);a.addEventListener('focus',go);
    });
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.activeElement&&document.activeElement.closest('.dd'))document.activeElement.blur()});
})();

/* mobile menu */
(function(){
  var b=document.querySelector('.menu-btn'),m=document.getElementById('mnav');if(!b||!m)return;
  var html=document.documentElement;
  function set(o){html.classList.toggle('menu-open',o);b.setAttribute('aria-expanded',o?'true':'false');b.textContent=o?'Close':'Menu';m.setAttribute('aria-hidden',o?'false':'true');if(window.lenisInstance){o?window.lenisInstance.stop():window.lenisInstance.start()}}
  b.addEventListener('click',function(){set(!html.classList.contains('menu-open'))});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
  m.addEventListener('click',function(e){if(e.target.closest('a'))setTimeout(function(){set(false)},900)});
})();

/* film strip buttons */
(function(){
  var s=document.querySelector('.strip');if(!s)return;
  function by(d){var c=s.querySelector('.fc');var w=c?c.getBoundingClientRect().width+16:400;s.scrollBy({left:d*w,behavior:'smooth'})}
  var p=document.querySelector('.sn-prev'),n=document.querySelector('.sn-next');
  if(p)p.addEventListener('click',function(){by(-1)});if(n)n.addEventListener('click',function(){by(1)});
  s.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();by(1)}if(e.key==='ArrowLeft'){e.preventDefault();by(-1)}});
})();

/* numbers count up when they arrive */
(function(){
  var els=[].slice.call(document.querySelectorAll('.stat b'));if(!els.length||!('IntersectionObserver' in window))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  els.forEach(function(el){
    var t=el.textContent,m=t.match(/^([^0-9]*)([0-9][0-9,]*\.?[0-9]*)(.*)$/);if(!m)return;
    var pre=m[1],num=parseFloat(m[2].replace(/,/g,'')),post=m[3],dec=(m[2].split('.')[1]||'').length,comma=m[2].indexOf(',')>-1;
    el.dataset.final=t;el.textContent=pre+'0'+post;
    var io=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io.disconnect();var t0=performance.now(),D=1400;
      (function step(now){var k=Math.min(1,(now-t0)/D);k=1-Math.pow(1-k,3);var v=num*k;var s=dec?v.toFixed(dec):Math.round(v).toString();if(comma)s=Number(s).toLocaleString('en-US');el.textContent=pre+s+post;if(k<1)requestAnimationFrame(step);else el.textContent=el.dataset.final})(t0);
    },{threshold:.6});io.observe(el);
  });
})();


/* the wordmark fills the width of the page exactly */
(function(){
  var w=document.querySelector('.wordmark');if(!w)return;
  function fit(){w.style.fontSize='100px';var avail=w.parentElement.clientWidth-parseFloat(getComputedStyle(w.parentElement).paddingLeft)-parseFloat(getComputedStyle(w.parentElement).paddingRight);var r=document.createRange();r.selectNodeContents(w);var width=r.getBoundingClientRect().width;w.style.fontSize=(100*avail/width*0.995).toFixed(2)+'px'}
  fit();addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
})();

/* header gets a soft background once the page moves */
(function(){var h=document.querySelector('header');if(!h)return;function t(){h.classList.toggle('scrolled',scrollY>40)}t();addEventListener('scroll',t,{passive:true})})();

/* marker marks draw themselves when they come into view */
(function(){
  var mks=[].slice.call(document.querySelectorAll('.mk'));if(!mks.length)return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window)){mks.forEach(function(m){m.classList.add('drawn')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var m=e.target,d=m.closest('.hero')?1100:250;setTimeout(function(){m.classList.add('drawn')},d);io.unobserve(m)}})},{threshold:.6});
  mks.forEach(function(m){io.observe(m)});
})();

/* moving grain in the hero: speckles gathered by a slow drifting fog */
(function(){
  var cv=document.querySelector('.grain');if(!cv)return;
  var ctx=cv.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,run=!reduce,btn=document.querySelector('.pause');
  var N=48,grid=new Float32Array(N*N);for(var i=0;i<grid.length;i++)grid[i]=Math.random();
  function sm(t){return t*t*(3-2*t)}
  function vn(x,y){x=((x%N)+N)%N;y=((y%N)+N)%N;var xi=Math.floor(x),yi=Math.floor(y),xf=sm(x-xi),yf=sm(y-yi),x1=(xi+1)%N,y1=(yi+1)%N;
    var a=grid[yi*N+xi],b=grid[yi*N+x1],c=grid[y1*N+xi],d=grid[y1*N+x1];return a+(b-a)*xf+(c-a)*yf+(a-b-c+d)*xf*yf}
  var W=0,H=0,img=null,ink=[10,10,10];
  function size(){var r=cv.getBoundingClientRect(),k=Math.min(1,760/Math.max(1,r.width));W=Math.max(2,Math.round(r.width*k));H=Math.max(2,Math.round(r.height*k));cv.width=W;cv.height=H;img=ctx.createImageData(W,H);readInk();draw(performance.now())}
  function readInk(){var c=getComputedStyle(document.body).color.match(/\d+/g);if(c)ink=[+c[0],+c[1],+c[2]]}
  function draw(now){
    var t=now*0.00004,d=img.data,sx=2.6/W,sy=1.7/H;
    for(var y=0;y<H;y++){for(var x=0;x<W;x++){
      var f=vn(x*sx*3+t*9,y*sy*3+t*5)*0.65+vn(x*sx*7-t*6,y*sy*7+t*3)*0.35;
      f=Math.max(0,f-0.55)*2.2;
      var on=Math.random()<f*0.3,p=(y*W+x)*4;
      d[p]=ink[0];d[p+1]=ink[1];d[p+2]=ink[2];d[p+3]=on?Math.round(30+Math.random()*60):0;
    }}
    ctx.putImageData(img,0,0);
  }
  var last=0;function loop(now){if(run&&now-last>60){draw(now);last=now}requestAnimationFrame(loop)}
  size();addEventListener('resize',size);requestAnimationFrame(loop);
  new MutationObserver(readInk).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  if(btn){btn.textContent=run?'Pause':'Play';btn.setAttribute('aria-label',run?'Pause the moving background':'Play the moving background');
    btn.addEventListener('click',function(){run=!run;btn.textContent=run?'Pause':'Play';btn.setAttribute('aria-pressed',run?'false':'true');btn.setAttribute('aria-label',run?'Pause the moving background':'Play the moving background')})}
})();

/* featured project carousel */
(function(){
  var car=document.querySelector('.car');if(!car)return;
  var tr=car.querySelector('.car-track'),figs=tr.querySelectorAll('figure'),thumbs=[].slice.call(car.querySelectorAll('.car-thumbs button')),cnt=car.querySelector('.count');
  function idx(){return Math.round(tr.scrollLeft/tr.clientWidth)}
  function go(i){i=(i+figs.length)%figs.length;tr.scrollTo({left:i*tr.clientWidth,behavior:'smooth'})}
  function upd(){var i=idx();if(cnt)cnt.textContent=(i+1)+' / '+figs.length;thumbs.forEach(function(b,k){b.classList.toggle('on',k===i)})}
  car.querySelector('.car-prev').addEventListener('click',function(){go(idx()-1)});
  car.querySelector('.car-next').addEventListener('click',function(){go(idx()+1)});
  thumbs.forEach(function(b,k){b.addEventListener('click',function(){go(k)})});
  tr.addEventListener('scroll',function(){clearTimeout(tr._t);tr._t=setTimeout(upd,80)},{passive:true});
  tr.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(idx()+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(idx()-1)}});
})();

/* Afterlife: turn the pages */
(function(){
  var f=document.querySelector('.flip');if(!f)return;
  var leaves=[].slice.call(f.querySelectorAll('.leaf')),cnt=f.querySelector('.count'),k=0,max=leaves.length-1;
  function set(n){k=Math.max(0,Math.min(max,n));leaves.forEach(function(l,i){l.classList.toggle('flipped',i<k)});if(cnt)cnt.textContent=(k+1)+' / '+(max+1)}
  f.querySelector('.fl-next').addEventListener('click',function(){set(k+1)});
  f.querySelector('.fl-prev').addEventListener('click',function(){set(k-1)});
  f.querySelector('.spread').addEventListener('click',function(e){var r=e.currentTarget.getBoundingClientRect();set(e.clientX>r.left+r.width/2?k+1:k-1)});
  f.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();set(k+1)}if(e.key==='ArrowLeft'){e.preventDefault();set(k-1)}});
  set(0);
})();

/* Kanso: the wordmark fills the width, the reel turns, services open one at a time */
(function(){
  function fit(){document.querySelectorAll('.kwm').forEach(function(w){var pr=w.parentNode,cs=getComputedStyle(pr),box=pr.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);w.style.fontSize='100px';var r=box/w.scrollWidth;w.style.fontSize=(100*r*.998)+'px';});}
  fit();addEventListener('resize',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  var reel=document.querySelector('.k-reel');
  if(reel){var im=reel.querySelectorAll('img'),cap=reel.querySelector('.k-cap'),cnt=reel.querySelector('.k-count'),bar=reel.querySelector('.k-prog'),n=0,DUR=3800,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,t=null;
    function pad(x){return (x<10?'0':'')+x}
    function show(k){im[n].classList.remove('on');n=(k+im.length)%im.length;im[n].classList.add('on');cap.textContent=im[n].dataset.name;cap.href=im[n].dataset.href;cnt.textContent=pad(n+1)+' / '+pad(im.length);run()}
    function run(){clearTimeout(t);if(bar){bar.classList.remove('run');void bar.offsetWidth;bar.style.setProperty('--dur',DUR+'ms');if(!reduce)bar.classList.add('run')}if(!reduce)t=setTimeout(function(){if(!document.hidden)show(n+1);else run()},DUR)}
    reel.addEventListener('click',function(e){if(e.target.closest('a'))return;show(n+1)});
    if(im.length>1)run();}
  /* the time in New York, to the minute */
  var clocks=document.querySelectorAll('time.ny');
  if(clocks.length){var fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'});
    function tick(){var v=fmt.format(new Date());clocks.forEach(function(c){c.textContent=v})}tick();setInterval(tick,15000);}
  /* work filter */
  var fb=document.querySelectorAll('.k-filter button'),cards=document.querySelectorAll('#kcards .kcard');
  fb.forEach(function(b){b.addEventListener('click',function(){var f=b.dataset.f;fb.forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false')});
    cards.forEach(function(c){var show=f==='all'||c.dataset.kind===f;c.classList.toggle('off',!show);c.classList.toggle('big',show&&f==='all'&&c===cards[0])});
    var first=[].filter.call(cards,function(c){return !c.classList.contains('off')})[0];if(f!=='all'&&first)first.classList.add('big');});});
  /* the record counts up once */
  var nums=document.querySelectorAll('.k-num b[data-n]');
  if(nums.length&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var el=e.target,raw=el.dataset.n,m=raw.match(/^(\d+)(.*)$/);if(!m)return;var end=+m[1],suf=m[2],t0=null;
      function step(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1400),v=Math.round(end*(1-Math.pow(1-p,3)));el.textContent=v+suf;if(p<1)requestAnimationFrame(step)}requestAnimationFrame(step)})},{threshold:.6});
    nums.forEach(function(b){io.observe(b)});}
  var items=document.querySelectorAll('.k-svc li');
  items.forEach(function(li){var b=li.querySelector('.t');function open(){items.forEach(function(x){var on=x===li;x.classList.toggle('on',on);x.querySelector('.t').setAttribute('aria-expanded',on?'true':'false')})}
    b.addEventListener('click',open);if(matchMedia('(hover:hover)').matches)li.addEventListener('mouseenter',open);});
})();

/* Hero wordmark. At rest it is plain type. Near the cursor the letters break
   into grains that drift on a slow flow field and settle back into place;
   once everything has settled the real text takes over again. */
(function(){
  var h1=document.querySelector('.k-hero h1.kwm');if(!h1)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!matchMedia('(pointer: fine)').matches)return;
  var hero=h1.parentNode,cv=document.createElement('canvas'),gl;
  try{gl=cv.getContext('webgl',{antialias:false,alpha:true})}catch(e){}
  if(!gl)return;
  cv.className='k-dots';cv.setAttribute('aria-hidden','true');hero.appendChild(cv);
  var vs='attribute vec3 p;uniform vec2 r;uniform float s;varying float a;void main(){a=p.z;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);gl_PointSize=s;}',
      fs='precision mediump float;uniform vec3 c;varying float a;void main(){gl_FragColor=vec4(c,a);}';
  function sh(t,src){var x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);return x}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){cv.remove();return}
  gl.useProgram(pr);
  var buf=gl.createBuffer(),loc=gl.getAttribLocation(pr,'p'),uR=gl.getUniformLocation(pr,'r'),uS=gl.getUniformLocation(pr,'s'),uC=gl.getUniformLocation(pr,'c');
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  var N=0,X,Y,VX,VY,TX,TY,G,Q,W=0,H=0,PX=0,PY=0,dpr=1,step=1,mx=-1e4,my=-1e4,pmx=-1e4,pmy=-1e4,live=false,vis=true,calm=0,R=120;
  function sample(){
    var hr=h1.getBoundingClientRect(),cs=getComputedStyle(h1),fsz=parseFloat(cs.fontSize);if(!hr.width)return false;
    PX=Math.round(hr.width*.06);PY=Math.round(hr.height*.45);W=Math.round(hr.width+PX*2);H=Math.round(hr.height+PY*2);R=Math.max(90,hr.height*.42);
    var h0=hero.getBoundingClientRect();
    cv.style.left=(hr.left-h0.left-PX)+'px';cv.style.top=(hr.top-h0.top-PY)+'px';cv.style.width=W+'px';cv.style.height=H+'px';
    dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);gl.viewport(0,0,cv.width,cv.height);
    var oc=document.createElement('canvas');oc.width=W;oc.height=H;var x=oc.getContext('2d');
    x.font=cs.fontWeight+' '+fsz+'px '+cs.fontFamily;x.textBaseline='alphabetic';x.fillStyle='#000';
    var asc=x.measureText('W').fontBoundingBoxAscent||fsz*.8,t=h1.firstChild,rg=document.createRange();
    for(var i=0;i<t.length;i++){if(t.data[i]===' ')continue;rg.setStart(t,i);rg.setEnd(t,i+1);var r=rg.getBoundingClientRect();x.fillText(t.data[i],r.left-hr.left+PX,r.top-hr.top+PY+asc)}
    var d=x.getImageData(0,0,W,H).data,ink=0;for(var k=3;k<d.length;k+=4)if(d[k]>16)ink++;
    step=Math.max(1,Math.ceil(Math.sqrt(ink/130000)));
    var px=[],py=[],pa=[];
    for(var yy=0;yy<H;yy+=step)for(var xx=0;xx<W;xx+=step){var al=d[(yy*W+xx)*4+3];if(al>16){px.push(xx+step/2);py.push(yy+step/2);pa.push(al/255)}}
    N=px.length;X=new Float32Array(px);Y=new Float32Array(py);TX=new Float32Array(px);TY=new Float32Array(py);VX=new Float32Array(N);VY=new Float32Array(N);G=new Float32Array(N*3);Q=new Float32Array(N);for(var q=0;q<N;q++)Q[q]=Math.random();
    for(var j=0;j<N;j++){G[j*3+2]=pa[j]}
    return N>0;
  }
  function draw(){
    for(var i=0,j=0;i<N;i++,j+=3){G[j]=X[i]*dpr;G[j+1]=Y[i]*dpr}
    var c=getComputedStyle(h1).color.match(/[\d.]+/g)||[0,0,0];
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,G,gl.DYNAMIC_DRAW);
    gl.uniform2f(uR,cv.width,cv.height);gl.uniform1f(uS,step*dpr+.35);gl.uniform3f(uC,c[0]/255,c[1]/255,c[2]/255);gl.drawArrays(gl.POINTS,0,N);
  }
  function wake(){if(live)return;live=true;calm=0;draw();h1.classList.add('k-dotted');cv.style.opacity=1;requestAnimationFrame(frame)}
  function sleep(){live=false;for(var i=0;i<N;i++){X[i]=TX[i];Y[i]=TY[i];VX[i]=VY[i]=0}h1.classList.remove('k-dotted');cv.style.opacity=0}
  var t=0;
  function frame(){
    if(!live)return;
    if(!vis){requestAnimationFrame(frame);return}
    t+=1/60;var R2=R*R,moving=0,sp=Math.hypot(mx-pmx,my-pmy),push=Math.min(1,sp/18)+.25;pmx=mx;pmy=my;
    for(var i=0;i<N;i++){
      var x=X[i],y=Y[i],vx=VX[i],vy=VY[i],dx=x-mx,dy=y-my,d2=dx*dx+dy*dy;
      if(d2<R2){var d=Math.sqrt(d2)+.5,f=(1-d/R),qi=Q[i];f=f*f*push*(1.2+qi*3.2);
        var ang=Math.sin(x*.012+t*.8)*2.2+Math.cos(y*.016-t*.6)*2.2+qi*6.283;
        vx+=dx/d*f*.7+Math.cos(ang)*f*1.4;vy+=dy/d*f*.7+Math.sin(ang)*f*1.4}
      var ox=TX[i]-x,oy=TY[i]-y;
      if(vx===0&&vy===0&&ox===0&&oy===0)continue;
      var kk=.012+Q[i]*.018;vx=vx*.9+ox*kk;vy=vy*.9+oy*kk;
      if(Math.abs(vx)<.01&&Math.abs(vy)<.01&&Math.abs(ox)<.25&&Math.abs(oy)<.25){X[i]=TX[i];Y[i]=TY[i];VX[i]=VY[i]=0;continue}
      X[i]=x+vx;Y[i]=y+vy;VX[i]=vx;VY[i]=vy;moving++;
    }
    draw();
    if(moving===0&&(mx<-1e3||!near())){if(++calm>20){sleep();return}}else calm=0;
    requestAnimationFrame(frame);
  }
  function near(){return mx>-R&&my>-R&&mx<W+R&&my<H+R}
  addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;if(N&&near()&&mx>PX*.5&&mx<W-PX*.5&&my>PY*.5&&my<H-PY*.5)wake()},{passive:true});
  document.addEventListener('pointerleave',function(){mx=my=-1e4});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting},{rootMargin:'80px'}).observe(cv);
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){sleep();sample()},250)});
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(function(){if(!sample())cv.remove();else cv.style.opacity=0},80)});
})();
