/* أقسام التعلّم: ربطات الصيد، أنواع العدّة، فيديوهات من حول العالم.
   المحتوى بيتقرأ من learn.json و videos.json، وبيتبدّل لوحده كل أسبوع. */
(function () {
  'use strict';

  function $(s) { return document.querySelector(s); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  /* رقم الأسبوع بتوقيت القاهرة (نفس المعادلة اللي في app.js و سكربتات التحديث) */
  function weekIndex() {
    var o = {};
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' })
        .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    } catch (e) {
      var d = new Date();
      o = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
    }
    var days = Math.floor(Date.UTC(parseInt(o.year, 10), parseInt(o.month, 10) - 1, parseInt(o.day, 10)) / 86400000);
    return Math.floor((days + 3) / 7);
  }

  function getJSON(url) {
    return fetch(url + '?w=' + weekIndex(), { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('bad');
      return r.json();
    });
  }

  /* ------------------------------------------------------------ الربطات */
  function knotBody(k) {
    var wrap = el('div', 'knot-body');
    var use = el('p', 'knot-use');
    var b = el('b', null, 'بتنفع في: ');
    use.appendChild(b);
    use.appendChild(document.createTextNode(k.use));
    wrap.appendChild(use);
    var ol = el('ol', 'knot-steps');
    (k.steps || []).forEach(function (s) { ol.appendChild(el('li', null, s)); });
    wrap.appendChild(ol);
    if (k.tip) {
      var tip = el('p', 'knot-tip');
      tip.appendChild(el('b', null, 'نصيحة: '));
      tip.appendChild(document.createTextNode(k.tip));
      wrap.appendChild(tip);
    }
    return wrap;
  }

  function renderKnots(knots) {
    if (!knots || !knots.length) return;
    var week = $('#knotWeek');
    if (week) {
      var k = knots[weekIndex() % knots.length];
      week.innerHTML = '';
      var card = el('div', 'card knot-week');
      card.appendChild(el('span', 'tag', 'ربطة الأسبوع'));
      card.appendChild(el('h3', null, k.icon + ' ' + k.title));
      card.appendChild(el('span', 'level', 'المستوى: ' + k.level));
      card.appendChild(knotBody(k));
      week.appendChild(card);
    }
    var list = $('#knotList');
    if (list) {
      list.innerHTML = '';
      knots.forEach(function (k) {
        var d = el('details', 'knot');
        var s = el('summary', null, k.icon + ' ' + k.title + ' (' + k.level + ')');
        d.appendChild(s);
        d.appendChild(knotBody(k));
        list.appendChild(d);
      });
    }
  }

  /* ------------------------------------------------------------ أنواع العدّة */
  function renderGearTypes(groups) {
    var box = $('#gearTypes');
    if (!box || !groups || !groups.length) return;
    box.innerHTML = '';
    groups.forEach(function (g) {
      var card = el('div', 'card');
      card.appendChild(el('h3', null, g.icon + ' ' + g.title));
      var ul = el('ul', 'gt-list');
      (g.items || []).forEach(function (it) {
        var li = el('li');
        li.appendChild(el('b', null, it.name + ': '));
        li.appendChild(document.createTextNode(it.desc));
        ul.appendChild(li);
      });
      card.appendChild(ul);
      box.appendChild(card);
    });
  }

  /* ------------------------------------------------------------ الفيديوهات */
  var YT_ID = /^[A-Za-z0-9_-]{11}$/;

  function videoCard(v) {
    var card = el('div', 'video');
    var btn = el('button', 'vthumb');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'شغّل الفيديو: ' + v.title);
    var img = el('img');
    img.src = 'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg';
    img.alt = '';
    img.loading = 'lazy';
    btn.appendChild(img);
    btn.appendChild(el('span', 'play', '▶'));
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0&playsinline=1';
      f.title = v.title;
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      btn.replaceWith(f);
    });
    card.appendChild(btn);
    var t = el('p', 'vtitle', v.title);
    t.setAttribute('dir', 'ltr');
    card.appendChild(t);
    var meta = el('p', 'vmeta small muted', (v.cat === 'fight' ? '⚔️ صراع مع السمكة' : '🎓 تعليمي') + ' · ' + (v.channel || ''));
    card.appendChild(meta);
    return card;
  }

  function pickVideos(items) {
    var ok = (items || []).filter(function (v) { return v && YT_ID.test(v.id || '') && v.title; });
    var fight = ok.filter(function (v) { return v.cat === 'fight'; });
    var learn = ok.filter(function (v) { return v.cat !== 'fight'; });
    var w = weekIndex();
    function take(pool, n, off) {
      var out = [];
      if (!pool.length) return out;
      var start = (w * n + off) % pool.length;
      for (var i = 0; i < Math.min(n, pool.length); i++) out.push(pool[(start + i) % pool.length]);
      return out;
    }
    return take(fight, 3, 0).concat(take(learn, 2, 0));
  }

  function renderFallback(box) {
    box.innerHTML = '';
    var p = el('p', 'lead', 'الفيديوهات الأسبوعية بتتحمّل تلقائيًا. لحد ما تظهر، دوّر بنفسك على أقوى لقطات الصيد من حول العالم:');
    box.appendChild(p);
    var row = el('div', 'cta');
    [
      ['⚔️ صراع مع السمكة', 'big fish fight shore'],
      ['🎓 تعلّم الصيد', 'fishing for beginners tips'],
      ['🪢 ربطات الصيد', 'fishing knots how to tie']
    ].forEach(function (x) {
      var a = el('a', 'btn ghost', x[0]);
      a.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(x[1]);
      a.target = '_blank';
      a.rel = 'noopener';
      row.appendChild(a);
    });
    box.appendChild(row);
  }

  function renderVideos(data) {
    var box = $('#videoGrid');
    if (!box) return;
    var picks = pickVideos(data && data.items);
    if (!picks.length) { renderFallback(box); return; }
    box.innerHTML = '';
    picks.forEach(function (v) { box.appendChild(videoCard(v)); });
  }

  /* ------------------------------------------------------------ تشغيل */
  getJSON('learn.json').then(function (d) {
    renderKnots(d.knots);
    renderGearTypes(d.gearTypes);
  }).catch(function () {
    var m = $('#knotList');
    if (m) m.textContent = 'مقدرناش نحمّل المحتوى دلوقتي، جرّب تحدّث الصفحة.';
  });

  getJSON('videos.json').then(renderVideos).catch(function () {
    var box = $('#videoGrid');
    if (box) renderFallback(box);
  });
})();
