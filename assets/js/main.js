/* Sawan Pandita — e-Portfolio scripts (no libraries) */
(function () {
  document.documentElement.classList.remove('no-js');

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Back-to-top button: show after scrolling down
  var toTop = document.querySelector('.to-top');
  if (toTop) {
    var onScroll = function () { toTop.classList.toggle('show', window.scrollY > 600); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Photos not added yet -> show a designed placeholder instead of a broken image
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    var swap = function () {
      var box = document.createElement('div');
      box.className = 'photo-fallback';
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', img.alt);
      var parts = img.getAttribute('data-fallback').split('|');
      box.innerHTML = '<div><b>' + parts[0] + '</b>' + (parts[1] ? '<span>' + parts[1] + '</span>' : '') + '</div>';
      img.replaceWith(box);
    };
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener('error', swap);
  });


  // Logos: try the .svg, then the .png, then fall back to a text wordmark (or hide the slot)
  document.querySelectorAll('img.logo').forEach(function (img) {
    var fallback = function () {
      var word = img.getAttribute('data-wordmark');
      if (word) {
        var span = document.createElement('span');
        span.className = 'wordmark'; span.textContent = word;
        img.replaceWith(span);
      } else {
        img.remove();
      }
    };
    var onErr = function () {
      var png = img.getAttribute('data-png');
      if (png && !img.getAttribute('data-tried')) { img.setAttribute('data-tried', '1'); img.src = png; }
      else fallback();
    };
    img.addEventListener('error', onErr);
    if (img.complete && img.naturalWidth === 0) onErr();
  });

  // Documents not uploaded yet -> button says "coming soon" instead of a dead link
  document.querySelectorAll('a[data-doc]').forEach(function (a) {
    fetch(a.getAttribute('href'), { method: 'HEAD' }).then(function (r) {
      if (!r.ok) throw new Error('missing');
    }).catch(function () {
      a.setAttribute('aria-disabled', 'true');
      a.removeAttribute('href');
      a.textContent = a.getAttribute('data-doc') || 'PDF coming soon';
    });
  });

  // Reveal-on-scroll and count-up numbers
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var countUp = function (el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = (el.getAttribute('data-count').split('.')[1] || '').length;
    if (reduce || isNaN(target)) return;
    var start = null, dur = 1200;
    var fmt = function (n) { return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }); };
    var step = function (t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = fmt(0);
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        e.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(e.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Project filters
  var filterBar = document.querySelector('.filters');
  if (filterBar) {
    var cards = document.querySelectorAll('.cards .card[data-cat]');
    var status = document.getElementById('filter-status');
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      filterBar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      var f = btn.getAttribute('data-filter'), shown = 0;
      cards.forEach(function (c) {
        var show = f === 'all' || c.getAttribute('data-cat').split(' ').indexOf(f) !== -1;
        c.hidden = !show;
        if (show) shown++;
      });
      if (status) status.textContent = 'Showing ' + shown + ' project' + (shown === 1 ? '' : 's');
    });
  }


  // ---- v2: scroll progress bar, career timeline line, custom cursor ----
  var bar = document.querySelector('.progress span');
  var tl = document.querySelector('.tl');
  var tlLine = tl && tl.querySelector('.tl-progress');
  var tlItems = tl ? tl.querySelectorAll('.tl-item') : [];
  var ticking = false;
  var onScrollV2 = function () {
    ticking = false;
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
    if (tlLine) {
      var r = tl.getBoundingClientRect();
      var mark = window.innerHeight * 0.6;               // the line "draws" up to 60% down the screen
      var p = Math.max(0, Math.min((mark - r.top) / r.height, 1));
      if (reduce) p = 1;
      tlLine.style.transform = 'scaleY(' + p + ')';
      tlItems.forEach(function (it) {
        it.classList.toggle('passed', reduce || it.getBoundingClientRect().top + 30 < mark);
      });
    }
  };
  var requestV2 = function () { if (!ticking) { ticking = true; requestAnimationFrame(onScrollV2); } };
  window.addEventListener('scroll', requestV2, { passive: true });
  window.addEventListener('resize', requestV2);
  onScrollV2();

  // Custom cursor: only for a real mouse, and never when reduced motion is on
  var html = document.documentElement;
  if (window.matchMedia('(pointer: fine)').matches && window.matchMedia('(hover: hover)').matches && !reduce) {
    var dot = document.createElement('div'); dot.className = 'cursor-dot';
    var ring = document.createElement('div'); ring.className = 'cursor-ring';
    document.body.appendChild(ring); document.body.appendChild(dot);
    html.classList.add('has-cursor');
    var mx = -100, my = -100, rx = -100, ry = -100, started = false;
    var darkZones = '.scorecard, .cta, .field-card--cricket, .tile, .site-footer, .writing .spine, .contact-card--primary, .btn:not(.btn--ghost):not(.btn--light), .nav-links a[aria-current="page"], .photo, .portrait';
    var clickable = 'a, button, [role="button"], label, summary';
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!started) { rx = mx; ry = my; started = true; }
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      html.classList.add('cursor-on');
    });
    document.addEventListener('mouseover', function (e) {
      var t = e.target;
      html.classList.toggle('cursor-hover', !!(t.closest && t.closest(clickable)));
      html.classList.toggle('cursor-light', !!(t.closest && t.closest(darkZones)));
    });
    document.documentElement.addEventListener('mouseleave', function () { html.classList.remove('cursor-on'); });
    document.addEventListener('mousedown', function () { html.classList.add('cursor-down'); });
    document.addEventListener('mouseup', function () { html.classList.remove('cursor-down'); });
    (function loop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      requestAnimationFrame(loop);
    })();
  }

  // Footer year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
