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
    var darkZones = '.scorecard, .cta, .field-card--cricket, .tile, .site-footer, .writing .spine, .contact-card--primary, .btn:not(.btn--ghost):not(.btn--light), .board, .photo, .portrait, .almanac';
    var lightInDark = '.pg:not(.pg--cover):not(.pg--endpaper), .bookplate';   // paper pages inside the dark almanac
    var clickable = 'a, button, [role="button"], label, summary, .leaf.is-next, .leaf.is-prev';
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!started) { rx = mx; ry = my; started = true; }
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      html.classList.add('cursor-on');
    });
    document.addEventListener('mouseover', function (e) {
      var t = e.target;
      html.classList.toggle('cursor-hover', !!(t.closest && t.closest(clickable)));
      html.classList.toggle('cursor-light', !!(t.closest && t.closest(darkZones) && !t.closest(lightInDark)));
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

/* ---- v6: the almanac flip-book on the home page ---- */
(function () {
  var book = document.getElementById('book');
  if (!book || !('classList' in book)) return;
  var section = book.closest('.almanac') || book.parentElement;
  var stage = book.parentElement;
  var controls = section.querySelector('.book-controls');
  var status = section.querySelector('.bk-status');
  var btnPrev = section.querySelector('[data-book="prev"]');
  var btnNext = section.querySelector('[data-book="next"]');
  var how = section.querySelector('.almanac-how');
  var pages = Array.prototype.filter.call(book.children, function (el) { return el.classList.contains('pg'); });
  var N = pages.length;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touchFirst = window.matchMedia('(hover: none)').matches;

  var mode = '';        // 'spread': two pages side by side · 'single': one page at a time (phones)
  var leaves = [];      // a leaf is one sheet of paper: a front face and a back face
  var cur = 0;          // spread: how many leaves are turned · single: the page on show
  var pw = 0;           // page width in px
  var seq = 0;          // keeps later page turns on top of earlier ones
  var stackL, stackR, stackTimer, lastDrag = 0;

  var dur = function () { return reduce ? 0 : (mode === 'spread' ? 900 : 700); };
  var maxCur = function () { return mode === 'spread' ? leaves.length : leaves.length - 1; };
  var curFor = function (page) { return mode === 'spread' ? Math.ceil(page / 2) : page; };
  var firstPage = function () { return mode === 'spread' ? Math.max(0, cur * 2 - 1) : cur; };
  var visible = function () {
    if (mode === 'single') return [cur];
    var v = [];
    if (cur > 0) v.push(cur * 2 - 1);
    if (cur < leaves.length) v.push(cur * 2);
    return v;
  };
  // Unturned leaves: the lowest one sits on top. Turned leaves: the highest one does.
  var zOf = function (i) { return i < cur ? i + 1 : leaves.length - i; };

  // ---- size the book to the screen ----
  var size = function () {
    var W = stage.clientWidth, m = 'single', H;
    if (W >= 700) {
      H = Math.max(480, Math.min(window.innerHeight - 170, 720));   // leave room for the header and the buttons
      pw = Math.floor(Math.min(W / 2 - 8, H * 0.7, 480));
      if (pw >= 340) m = 'spread';
    }
    var ph;
    if (m === 'spread') ph = Math.round(pw / 0.7);
    else {
      pw = Math.floor(Math.min(W, 420));
      ph = Math.round(Math.max(pw / 0.72, Math.min(window.innerHeight * 0.74, 640, pw / 0.6)));
    }
    book.style.setProperty('--pw', pw + 'px');
    book.style.setProperty('--ph', ph + 'px');
    return m;
  };

  // ---- bind the pages into leaves ----
  var build = function (m, page) {
    pages.forEach(function (p) {
      p.classList.remove('face--front', 'face--back');
      p.removeAttribute('inert');
      book.appendChild(p);
    });
    Array.prototype.slice.call(book.querySelectorAll('.leaf, .stack')).forEach(function (el) { el.remove(); });
    mode = m;
    book.classList.toggle('spread', m === 'spread');
    book.classList.toggle('single', m === 'single');
    stackL = document.createElement('div'); stackL.className = 'stack stack--left';
    stackR = document.createElement('div'); stackR.className = 'stack stack--right';
    book.appendChild(stackL); book.appendChild(stackR);
    leaves = [];
    var step = m === 'spread' ? 2 : 1;
    for (var i = 0; i < N; i += step) {
      var leaf = document.createElement('div');
      leaf.className = 'leaf';
      pages[i].classList.add('face--front');
      leaf.appendChild(pages[i]);
      var back = m === 'spread' ? pages[i + 1] : null;
      if (back) back.classList.add('face--back');
      else {
        back = document.createElement('div');
        back.className = 'pg face--back face--blank';
        back.setAttribute('aria-hidden', 'true');
      }
      leaf.appendChild(back);
      book.appendChild(leaf);
      leaves.push(leaf);
    }
    cur = Math.max(0, Math.min(curFor(page), maxCur()));
    book.classList.add('no-anim');
    leaves.forEach(function (l, i) { l.classList.toggle('is-turned', i < cur); l.style.zIndex = zOf(i); });
    render(0);
    void book.offsetWidth;   // apply the new layout before turning animation back on
    book.classList.remove('no-anim');
  };

  // ---- show the state: which pages can be read, buttons, status ----
  var render = function (stackDelay) {
    var v = visible(), L = leaves.length;
    var hadFocus = book.contains(document.activeElement) && document.activeElement !== book;
    pages.forEach(function (p, i) {
      if (v.indexOf(i) === -1) p.setAttribute('inert', ''); else p.removeAttribute('inert');
    });
    leaves.forEach(function (l, i) {
      l.classList.toggle('is-next', i === cur && cur < maxCur());
      l.classList.toggle('is-prev', i === cur - 1);
    });
    book.classList.toggle('at-front', mode === 'spread' && cur === 0);
    book.classList.toggle('at-back', mode === 'spread' && cur === L);
    var stacks = function () {
      stackL.classList.toggle('on', mode === 'spread' && cur > 0);
      stackR.classList.toggle('on', mode === 'single' || cur < L);
    };
    clearTimeout(stackTimer);
    if (stackDelay) stackTimer = setTimeout(stacks, stackDelay); else stacks();
    showStatus();
    if (btnPrev) btnPrev.disabled = cur <= 0;
    if (btnNext) btnNext.disabled = cur >= maxCur();
    if (hadFocus && (!book.contains(document.activeElement) || document.activeElement.closest('[inert]'))) {
      book.focus({ preventScroll: true });
    }
  };

  // page names follow the edition the reader picked (plain English or cricket)
  var titleOf = function (i) {
    var p = pages[i], c = document.documentElement.classList.contains('ed-cricket') && p.getAttribute('data-title-cricket');
    return c || p.getAttribute('data-title');
  };
  var showStatus = function () { if (status) status.textContent = visible().map(titleOf).join('  ·  '); };
  document.addEventListener('editionchange', showStatus);

  // ---- turning ----
  var fly = function (leaf, turned, delay, ms) {
    var gen = leaf._gen = (leaf._gen || 0) + 1;
    var time = ms == null ? dur() : ms;
    leaf.style.zIndex = 200 + (++seq);
    leaf.style.transitionDuration = ms == null ? '' : time + 'ms';
    leaf.classList.add('is-moving');
    var start = function () { leaf.classList.toggle('is-turned', turned); };
    if (delay) setTimeout(function () { if (leaf._gen === gen) start(); }, delay); else start();
    setTimeout(function () {
      if (leaf._gen !== gen) return;
      leaf.classList.remove('is-moving');
      leaf.style.transitionDuration = '';
      leaf.style.zIndex = zOf(leaves.indexOf(leaf));
    }, delay + time + 60);
  };

  var go = function (target) {
    target = Math.max(0, Math.min(target, maxCur()));
    if (target === cur || isNaN(target)) return;
    var fwd = target > cur, list = [], i;
    if (fwd) for (i = cur; i < target; i++) list.push(i);
    else for (i = cur - 1; i >= target; i--) list.push(i);
    var gap = reduce ? 0 : Math.min(110, 700 / list.length);
    cur = target;
    list.forEach(function (n, k) { fly(leaves[n], fwd, k * gap); });
    render((list.length - 1) * gap + dur() * 0.5);
  };

  // ---- drag a page by its edge, or swipe on a phone ----
  var drag = null;
  book.addEventListener('dragstart', function (e) { e.preventDefault(); });
  book.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || e.target.closest('a, button')) return;
    var r = book.getBoundingClientRect();
    drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, right: e.clientX > r.left + r.width / 2, on: false, p: 0 };
  });
  book.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }   // they are scrolling
      if (Math.abs(dx) < 8) return;
      var fwd = mode === 'spread' ? drag.right : dx < 0;
      if (fwd ? cur >= maxCur() : cur <= 0) { drag = null; return; }
      drag.on = true;
      drag.fwd = fwd;
      drag.leaf = leaves[fwd ? cur : cur - 1];
      drag.leaf._gen = (drag.leaf._gen || 0) + 1;   // stop any turn this leaf was in the middle of
      drag.leaf.style.zIndex = 100000;
      drag.leaf.style.transitionDuration = '';
      drag.leaf.classList.add('is-dragging', 'is-moving');
      book.classList.add('is-dragging');
      try { book.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    }
    var span = mode === 'spread' ? pw * 1.6 : pw * 1.1;
    drag.p = Math.max(0, Math.min(1, (drag.fwd ? -dx : dx) / span));
    drag.leaf.style.transform = 'rotateY(' + (drag.fwd ? -180 * drag.p : -180 * (1 - drag.p)).toFixed(2) + 'deg)';
  });
  var endDrag = function (e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    if (!d.on) return;
    lastDrag = Date.now();
    var speed = (d.fwd ? d.x - e.clientX : e.clientX - d.x) / Math.max(1, e.timeStamp - d.t);   // px per ms
    var commit = !cancelled && (d.p > 0.3 || (speed > 0.45 && d.p > 0.04));
    var rest = commit ? 1 - d.p : d.p;
    book.classList.remove('is-dragging');
    d.leaf.classList.remove('is-dragging');
    d.leaf.style.transform = '';
    if (commit) cur += d.fwd ? 1 : -1;
    // finish the turn (or fall back) from wherever the finger let go
    fly(d.leaf, d.fwd === commit, 0, reduce ? 0 : Math.max(260, rest * dur()));
    render(commit ? rest * dur() * 0.5 : 0);
  };
  book.addEventListener('pointerup', function (e) { endDrag(e, false); });
  book.addEventListener('pointercancel', function (e) { endDrag(e, true); });

  // ---- click a page to turn it ----
  book.addEventListener('click', function (e) {
    if (Date.now() - lastDrag < 400 || e.target.closest('a, button')) return;
    var r = book.getBoundingClientRect(), x = e.clientX - r.left;
    if (mode === 'spread') go(x > r.width / 2 ? cur + 1 : cur - 1);
    else go(x < r.width * 0.3 ? cur - 1 : cur + 1);
  });

  // ---- contents, "read it again" and the buttons under the book ----
  section.addEventListener('click', function (e) {
    var b = e.target.closest('[data-goto], [data-book]');
    if (!b) return;
    var a = b.getAttribute('data-book');
    if (a === 'next') go(cur + 1);
    else if (a === 'prev') go(cur - 1);
    else go(curFor(parseInt(b.getAttribute('data-goto'), 10)));
    if (book.contains(b)) book.focus({ preventScroll: true });
  });

  // ---- keyboard ----
  section.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key, t = null;
    if (k === 'ArrowRight') t = cur + 1;
    else if (k === 'ArrowLeft') t = cur - 1;
    else if (k === 'Home' && e.target === book) t = 0;
    else if (k === 'End' && e.target === book) t = maxCur();
    if (t === null) return;
    e.preventDefault();
    go(t);
  });

  // ---- start ----
  book.classList.add('is-ready');
  build(size(), 0);
  if (controls) {
    controls.hidden = false;
    // on phones the back-to-top button would sit on top of "Turn": tuck it away while the book's buttons are on screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        document.body.classList.toggle('book-in-view', entries[0].isIntersecting);
      }).observe(controls);
    }
  }
  if (how && touchFirst) how.textContent = 'Tap a page or swipe to turn it.';
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var m = size();
      if (m !== mode) build(m, firstPage());
    }, 120);
  });
})();

/* ---- v7: two editions of the site, plain English (default) and cricket ---- */
(function () {
  var html = document.documentElement;
  var KEY = 'sp-edition';
  var swaps = Array.prototype.slice.call(document.querySelectorAll('[data-cricket]'));
  var switches = Array.prototype.slice.call(document.querySelectorAll('.ed-switch'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var textOf = function (markup) { var d = document.createElement('div'); d.innerHTML = markup; return d.textContent.replace(/\s+/g, ' ').trim(); };
  swaps.forEach(function (el) { el._plain = el.innerHTML; });

  var set = function (cricket, animate) {
    html.classList.toggle('ed-cricket', cricket);
    swaps.forEach(function (el) {
      var next = cricket ? el.getAttribute('data-cricket') : el._plain;
      if (el.innerHTML === next) return;
      el.innerHTML = next;
      // in the cricket edition, labels say what they mean in plain English on hover
      if (el.classList.contains('xl')) {
        if (cricket) el.title = 'In plain English: ' + textOf(el._plain);
        else el.removeAttribute('title');
      }
      if (animate && !reduce) { el.classList.remove('xl-flip'); void el.offsetWidth; el.classList.add('xl-flip'); }
    });
    switches.forEach(function (b) { b.setAttribute('aria-pressed', cricket ? 'true' : 'false'); });
    document.dispatchEvent(new CustomEvent('editionchange', { detail: { cricket: cricket } }));
  };

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
  if (saved === 'cricket') set(true, false);

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ed-switch, [data-edition]');
    if (!b) return;
    var cricket = b.classList.contains('ed-switch') ? !html.classList.contains('ed-cricket') : b.getAttribute('data-edition') === 'cricket';
    set(cricket, true);
    try { localStorage.setItem(KEY, cricket ? 'cricket' : 'plain'); } catch (err) { /* private mode */ }
  });
})();
