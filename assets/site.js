/* =====================================================================
   부산·에코델타시티 분양전문 | 혜림실장 — 공통 스크립트
   네비게이션 · 카테고리 필터 · 타입 탭 · 방문예약 유입경로 자동 추적
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- 1) 헤더 스크롤 상태 ---------- */
  var nav = document.getElementById('nav');
  if (nav) {
    var onScroll = function () {
      if (window.scrollY > 40) nav.classList.add('solid');
      else nav.classList.remove('solid');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 2) 단지 카테고리 필터 (메인) ---------- */
  var cats = [].slice.call(document.querySelectorAll('[data-filter]'));
  var cards = [].slice.call(document.querySelectorAll('.ccard[data-cat]'));
  var cmp = document.querySelector('.cmp');
  var note = document.querySelector('.filter-note');
  var noteName = note ? note.querySelector('b') : null;

  function applyFilter(key) {
    cats.forEach(function (c) {
      c.classList.toggle('on', c.getAttribute('data-filter') === key);
      c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === key));
    });
    if (!cards.length) return;
    var shown = 0, label = '';
    cards.forEach(function (card) {
      var hit = (key === 'all' || card.getAttribute('data-cat') === key);
      card.classList.toggle('is-off', !hit);
      if (hit) { shown++; label = card.getAttribute('data-name') || label; }
    });
    if (cmp) {
      ['elga', 'edu', 'ggang'].forEach(function (c) {
        cmp.classList.toggle('dim-' + c, key !== 'all' && key !== c);
      });
    }
    if (note) {
      if (key === 'all' || shown !== 1) {
        note.style.display = 'none';
      } else {
        note.style.display = 'flex';
        if (noteName) noteName.textContent = label;
      }
    }
    try {
      var url = new URL(window.location.href);
      if (key === 'all') url.searchParams.delete('cat');
      else url.searchParams.set('cat', key);
      history.replaceState(null, '', url.toString());
    } catch (e) {}
  }

  if (cats.length) {
    cats.forEach(function (c) {
      c.addEventListener('click', function () { applyFilter(c.getAttribute('data-filter')); });
    });
    var initial = 'all';
    try {
      var q = new URLSearchParams(window.location.search).get('cat');
      if (q === 'elga' || q === 'edu' || q === 'ggang') initial = q;
    } catch (e) {}
    applyFilter(initial);
  }

  /* ---------- 3) 타입 탭 (상세 페이지) ---------- */
  var tabs = [].slice.call(document.querySelectorAll('.tab[role="tab"]'));
  if (tabs.length) {
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (o) {
          o.setAttribute('aria-selected', String(o === t));
          var pane = document.getElementById(o.getAttribute('aria-controls'));
          if (pane) pane.hidden = (o !== t);
        });
      });
    });
  }

  /* ---------- 4) 방문예약 유입경로 자동 추적 ----------
     ?src= / ?utm_source= → sessionStorage → 유입 도메인 → '직접방문'
     값을 구글 폼 '유입 경로' 칸(entry.1461505122)에 자동 입력 */
  var ENTRY_ID = 'entry.1461505122';
  var STORE_KEY = 'elga_src';
  var CHANNELS = {
    'insta': '인스타그램', 'instagram': '인스타그램',
    'blog': '네이버블로그', 'naver_blog': '네이버블로그', 'naverblog': '네이버블로그',
    'clip': '네이버클립', 'naver_clip': '네이버클립', 'naverclip': '네이버클립',
    'threads': '스레드',
    'fb': '페이스북', 'facebook': '페이스북',
    'meta': '메타광고', 'meta_ad': '메타광고', 'metaad': '메타광고',
    'youtube': '유튜브쇼츠', 'shorts': '유튜브쇼츠', 'youtube_shorts': '유튜브쇼츠',
    'tiktok': '틱톡',
    'daangn': '당근', 'karrot': '당근'
  };
  var REFERRERS = [
    ['instagram.com', '인스타그램'],
    ['blog.naver.com', '네이버블로그'],
    ['m.blog.naver.com', '네이버블로그'],
    ['clip.naver.com', '네이버클립'],
    ['threads.net', '스레드'],
    ['threads.com', '스레드'],
    ['facebook.com', '페이스북'],
    ['l.facebook.com', '페이스북'],
    ['fb.com', '페이스북'],
    ['youtube.com', '유튜브쇼츠'],
    ['youtu.be', '유튜브쇼츠'],
    ['tiktok.com', '틱톡'],
    ['daangn.com', '당근'],
    ['karrotmarket.com', '당근']
  ];

  function normalize(v) {
    return String(v == null ? '' : v).trim().toLowerCase().replace(/[\s\-]+/g, '_');
  }
  function fromQuery() {
    var m = (window.location.search || '').match(/[?&](?:src|utm_source)=([^&#]*)/i);
    if (!m) return null;
    var raw = '';
    try { raw = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { raw = m[1]; }
    raw = raw.trim();
    if (!raw) return null;
    return CHANNELS[normalize(raw)] || raw;
  }
  function fromStorage() {
    try { return window.sessionStorage.getItem(STORE_KEY); } catch (e) { return null; }
  }
  function fromReferrer() {
    var ref = document.referrer || '';
    if (!ref) return null;
    var host = '';
    try { host = new URL(ref).hostname.toLowerCase(); } catch (e) { return null; }
    if (!host || host === window.location.hostname) return null;
    for (var i = 0; i < REFERRERS.length; i++) {
      var d = REFERRERS[i][0];
      if (host === d || host.slice(-(d.length + 1)) === '.' + d) return REFERRERS[i][1];
    }
    return null;
  }
  function resolveSource() {
    var q = fromQuery();
    if (q) {
      try { window.sessionStorage.setItem(STORE_KEY, q); } catch (e) {}
      return q;
    }
    return fromStorage() || fromReferrer() || '직접방문';
  }
  function applySource(src) {
    var links = document.querySelectorAll('a[href*="docs.google.com/forms"]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href');
      if (!href) continue;
      var url = href.split('#')[0];
      var qi = url.indexOf('?');
      var base = qi >= 0 ? url.slice(0, qi) : url;
      var params = [];
      if (qi >= 0) {
        var parts = url.slice(qi + 1).split('&');
        for (var j = 0; j < parts.length; j++) {
          if (parts[j] && !/^(usp|entry\.\d+)=/.test(parts[j])) params.push(parts[j]);
        }
      }
      params.push('usp=pp_url');
      params.push(ENTRY_ID + '=' + encodeURIComponent(src));
      links[i].setAttribute('href', base + '?' + params.join('&'));
    }
  }

  var SRC = resolveSource();
  applySource(SRC);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { applySource(SRC); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest('a[href*="docs.google.com/forms"]') : null;
    if (a) applySource(SRC);
  }, true);
})();
