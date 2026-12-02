(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // page transition: cut to black, then the next page fades up
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a || reduce) return;
    var href = a.getAttribute('href');
    if (!href || /^(https?:|mailto:|tel:|#)/.test(href) || a.target === '_blank') return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    try { sessionStorage.setItem('wf-nav', '1'); } catch (x) {}
    root.classList.remove('arriving');
    root.classList.add('leaving');
    setTimeout(function () { window.location.href = href; }, 340);
  });
  window.addEventListener('pageshow', function (ev) {
    if (ev.persisted) root.classList.remove('leaving');
  });

  // headline arrives word by word, like a title card
  if (!reduce) {
    var h = document.querySelector('main h1');
    if (h && !h.querySelector('*')) {
      var words = h.textContent.trim().split(/\s+/);
      h.setAttribute('aria-label', h.textContent.trim());
      h.textContent = '';
      for (var i = 0; i < words.length; i++) {
        var s = document.createElement('span');
        s.className = 'w';
        s.setAttribute('aria-hidden', 'true');
        s.style.animationDelay = (i * 55) + 'ms';
        s.textContent = words[i];
        h.appendChild(s);
        if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
      }
    }
  }

  // a set of panels where one is on at a time; it advances by itself until someone chooses
  function rotate(host, groups, ms) {
    var n = groups[0].length, k = 0, timer = null, seen = false;
    function show(j) {
      k = (j + n) % n;
      for (var g = 0; g < groups.length; g++) {
        for (var i = 0; i < n; i++) {
          var el = groups[g][i], on = i === k;
          el.classList.toggle('on', on);
          if (el.hasAttribute('aria-selected')) el.setAttribute('aria-selected', on ? 'true' : 'false');
        }
      }
    }
    function start() {
      if (reduce || timer) return;
      host.classList.add('auto');
      // restart the progress line on the current item
      show(k);
      timer = setInterval(function () { show(k + 1); }, ms);
    }
    function stop() { host.classList.remove('auto'); clearInterval(timer); timer = null; }
    return { show: show, start: start, stop: stop,
      watch: function () {
        if (reduce || !('IntersectionObserver' in window)) return;
        new IntersectionObserver(function (es) {
          if (es[0].isIntersecting) { if (!seen) start(); } else if (!seen) stop();
        }, { threshold: 0.35 }).observe(host);
      },
      choose: function (j) { seen = true; stop(); show(j); }
    };
  }

  // opening frames cross-fade slowly; the credit under them changes with each frame
  var op = document.querySelector('.opening');
  if (op) {
    var fr = op.querySelectorAll('.frame'), cr = op.querySelectorAll('.credits span');
    if (fr.length > 1 && !reduce) {
      var groups = [fr, cr];
      var rr = rotate(op, groups, 7000);
      rr.start();
      document.addEventListener('visibilitychange', function () { if (document.hidden) rr.stop(); else rr.start(); });
    }
  }

  // verses: each line comes up as it reaches the middle of the screen
  var lines = document.querySelectorAll('.verse blockquote span');
  if (lines.length) {
    if (reduce || !('IntersectionObserver' in window)) { for (var l = 0; l < lines.length; l++) lines[l].classList.add('lit'); }
    else {
      var vo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('lit'); vo.unobserve(e.target); } });
      }, { rootMargin: '-38% 0px -38% 0px' });
      for (var l2 = 0; l2 < lines.length; l2++) vo.observe(lines[l2]);
    }
  }

  // header over the opening picture turns solid once the picture is behind us
  var headEl = document.querySelector('.site-head');
  if (op && headEl) {
    var solid = function () { headEl.classList.toggle('solid', window.scrollY > op.offsetHeight - 90); };
    window.addEventListener('scroll', solid, { passive: true }); solid();
  }

  // small screens: the menu opens over the page
  var mb = document.querySelector('.menu-btn');
  if (mb) mb.addEventListener('click', function () {
    var open = !root.classList.contains('menu-open');
    root.classList.toggle('menu-open', open);
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    mb.textContent = open ? 'Close' : 'Menu';
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) mb.click(); });

  // hairline under the header once the page has moved
  var onScroll = function () { root.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // film player: the YouTube frame is only requested after a press on play
  var players = document.querySelectorAll('.player[data-video]');
  for (var p = 0; p < players.length; p++) (function (el) {
    var btn = el.querySelector('button');
    var id = el.getAttribute('data-video');
    if (!btn || !/^[A-Za-z0-9_-]{6,20}$/.test(id)) return;
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      f.title = el.getAttribute('data-title') || 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      el.textContent = '';
      el.classList.add('playing');
      el.appendChild(f);
    });
  })(players[p]);

  // before and after slider
  var cmp = document.querySelectorAll('.compare');
  for (var c = 0; c < cmp.length; c++) (function (el) {
    var inp = el.querySelector('input');
    if (inp) inp.addEventListener('input', function () { el.style.setProperty('--p', inp.value + '%'); });
  })(cmp[c]);


  // lead picture opens like a shutter
  var bl = document.querySelector('.bleed');
  if (bl && !reduce) bl.classList.add('open');

  // project index: a small picture follows the pointer
  var ix = document.querySelector('[data-peek]');
  if (ix && !reduce && window.matchMedia('(hover: hover)').matches) {
    var peek = document.createElement('div'); peek.className = 'peek'; peek.setAttribute('aria-hidden', 'true');
    var pim = document.createElement('img'); pim.alt = ''; peek.appendChild(pim); document.body.appendChild(peek);
    var px = 0, py = 0, tx = 0, ty = 0, raf = null;
    var loop = function () { px += (tx - px) * 0.18; py += (ty - py) * 0.18; peek.style.left = px + 'px'; peek.style.top = py + 'px'; raf = requestAnimationFrame(loop); };
    ix.addEventListener('mousemove', function (e) { tx = e.clientX + 170; ty = e.clientY; if (!raf) { px = tx; py = ty; loop(); } });
    var rows = ix.querySelectorAll('.ix');
    for (var r2 = 0; r2 < rows.length; r2++) (function (row) {
      row.addEventListener('mouseenter', function () { var src = row.getAttribute('data-img'); if (src) { pim.src = src; peek.classList.add('on'); } else peek.classList.remove('on'); });
    })(rows[r2]);
    ix.addEventListener('mouseleave', function () { peek.classList.remove('on'); cancelAnimationFrame(raf); raf = null; });
  }

  // blocks ease up into place as they enter the screen
  if (!reduce && 'IntersectionObserver' in window) {
    var secs = document.querySelectorAll('.panel, .side, .founder, .mini-item, .roll-row, .prose > section, .feature, .bio, .player, .poster, .do li, .strip-x a, .song, .fig, .tall-figs, .say p');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    for (var q = 0; q < secs.length; q++) { secs[q].classList.add('rv'); io.observe(secs[q]); }
  }
})();
