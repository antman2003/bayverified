/* BayVerified v1.2 — vanilla JS only. */
(()=>{'use strict';
 const menu=document.querySelector('.menu-toggle');const nav=document.getElementById('primary-nav');
 if(menu&&nav){
  const setOpen=open=>{menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open)};
  menu.addEventListener('click',()=>setOpen(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setOpen(false);menu.focus()}});
  document.addEventListener('click',e=>{if(menu.getAttribute('aria-expanded')==='true'&&!nav.contains(e.target)&&!menu.contains(e.target))setOpen(false)});
 }
 const form=document.getElementById('directory-filter');
 if(form){
  const trade=form.querySelector('[name="trade"]'),area=form.querySelector('[name="area"]'),q=form.querySelector('[name="q"]'),cards=[...document.querySelectorAll('[data-contractor-card]')],count=document.getElementById('result-count'),empty=document.getElementById('empty-results');
  const emptyText=empty.textContent;
  const WHOLE='湾区';const isWhole=a=>a===WHOLE||a==='全湾区';
  // Area hierarchy: child -> parent. Matching is two-way (parent selection matches child records and vice versa).
  const PARENT={'Sunnyvale':'南湾','San Jose':'南湾','Santa Clara':'南湾','中半岛':'半岛','Dublin':'东湾','Union City':'东湾','Fremont':'东湾'};
  // Old fine-grained trade values (bookmarked URLs) -> major category.
  const TRADE_ALIAS={'全屋装修':'装修','室内装修':'装修','加建':'装修','新建':'装修','盖房子':'装修','水电':'电工','水管':'水管 / 下水道','下水道':'水管 / 下水道','地板':'地板 / 楼梯 / 木工','楼梯':'地板 / 楼梯 / 木工','木工':'地板 / 楼梯 / 木工'};
  const areaMatch=(sel,rec)=>!sel||isWhole(rec)||isWhole(sel)||sel===rec||PARENT[rec]===sel||PARENT[sel]===rec;
  const params=new URLSearchParams(location.search);
  const setSelected=(el,val)=>{if([...el.options].some(o=>o.value===val))el.value=val};
  setSelected(trade,TRADE_ALIAS[params.get('trade')]||params.get('trade')||'');
  setSelected(area,params.get('area')||'');
  if(q)q.value=params.get('q')||'';
  const update=()=>{
   const parts=c=>[(c.dataset.trades||'').split('|'),(c.dataset.areas||'').split('|')];
   const fold=s=>(s||'').normalize('NFKC').replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g,'-').replace(/\u3002/g,'.');
   const qv=fold(q?.value||'').trim(),phoneLike=/^[\d\s()+.\-]+$/.test(qv);
   let qd=phoneLike?qv.replace(/\D/g,''):'';if(qd.length===11&&qd[0]==='1')qd=qd.slice(1);
   const qMatch=c=>!qv||(!phoneLike&&fold(c.textContent||'').toLowerCase().includes(qv.toLowerCase()))||(qd.length>0&&(c.dataset.phone||'').split(' ').some(p=>p.includes(qd)));
   let shown=cards.filter(c=>{const [ts,as]=parts(c);return(!trade.value||ts.includes(trade.value))&&(!area.value||as.some(a=>areaMatch(area.value,a)))&&qMatch(c)});
   let fallback=false;
   if(!shown.length&&!qv){shown=cards.filter(c=>parts(c)[1].some(a=>isWhole(a)));fallback=shown.length>0}
   cards.forEach(c=>{c.hidden=!shown.includes(c)});
   document.querySelectorAll('[data-group]').forEach(g=>{const n=g.querySelectorAll('[data-contractor-card]:not([hidden])').length;g.hidden=n===0;const s=g.querySelector('[data-group-count]');if(s)s.textContent=n});
   if(fallback){count.textContent=`没有完全符合的师傅 · 以下 ${shown.length} 位为全湾区服务的师傅`;empty.textContent='以下师傅服务全湾区，工种不一定与所选相同，请查看详情确认。';empty.hidden=false}
   else{count.textContent=`共 ${shown.length} 位师傅`;empty.textContent=emptyText;empty.hidden=shown.length!==0}
   const url=new URL(location.href);
   if(trade.value)url.searchParams.set('trade',trade.value);else url.searchParams.delete('trade');
   if(area.value)url.searchParams.set('area',area.value);else url.searchParams.delete('area');
   if(qv)url.searchParams.set('q',qv);else url.searchParams.delete('q');
   history.replaceState(null,'',url.pathname+url.search)};
  form.addEventListener('submit',e=>{e.preventDefault();update();q?.blur()});trade.addEventListener('change',update);area.addEventListener('change',update);q?.addEventListener('input',update);
  document.getElementById('reset-filters')?.addEventListener('click',()=>{trade.value='';area.value='';if(q)q.value='';update()});
  update();
 }
 document.querySelectorAll('[data-tabs]').forEach(root=>{const tabs=[...root.querySelectorAll('[role="tab"]')];const activate=tab=>{for(const t of tabs){const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;const panel=document.getElementById(t.getAttribute('aria-controls'));if(panel)panel.hidden=!selected}};tabs.forEach((t,i)=>{t.addEventListener('click',()=>activate(t));t.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;else if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();activate(tabs[next]);tabs[next].focus()})});activate(tabs[0]);});
})();

(function(){const secs=document.querySelectorAll('.insurance-info');if(!secs||!secs.length)return;const n=new Date(),t=Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()),p=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN};secs.forEach(sec=>{const el=sec.querySelector('[data-insurance-status]');if(!el)return;const st=el.getAttribute('data-insurance-status'),e=p(sec.getAttribute('data-expiration')),c=p(sec.getAttribute('data-checked'));let label='';if(st==='insured'&&e<t)label='原保单到期，待复查';else if((st==='insured'||st==='exempt')&&(t-c)/864e5>30)label='核查超期，待复查';if(label){el.textContent=label;el.classList.remove('insurance-status-insured');el.classList.add('insurance-status-downgraded')}})})();

/* BayVerified 智能搜索 P2 (2026-12-14): rule-based need parsing + weighted ranking.
   Ranking applies ONLY after the user types a need query. Default order is untouched
   （排名不分先后）; nobody is hidden by ranking; unknown fields score neutral, never zero-as-no.
   Name/phone search keeps the legacy behavior in main.js exactly; this layer only
   takes over when a need query is detected and the public index loaded. */
(function () {
  'use strict';
  var fold = function (s) {
    return (s || '').normalize('NFKC')
      .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g, '-')
      .replace(/\u3002/g, '.').toLowerCase();
  };
  // Synonym hit: ASCII terms need whole-token boundaries (ac/gc/sf/door must not
  // match inside words); Chinese terms match as substrings. Longest terms first.
  function termHit(q, term) {
    var t = fold(term).trim();
    if (!t) return false;
    if (/^[a-z0-9][a-z0-9 .'-]*$/.test(t)) {
      var esc = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return new RegExp('(^|[^a-z0-9])' + esc + '([^a-z0-9]|$)').test(q);
    }
    return q.indexOf(t) !== -1;
  }
  function matchDict(q, dict) {
    var hits = [];
    Object.keys(dict || {}).forEach(function (canon) {
      var terms = (dict[canon] || []).slice().sort(function (a, b) { return b.length - a.length; });
      for (var i = 0; i < terms.length; i++) {
        if (termHit(q, terms[i])) { hits.push({ canon: canon, term: terms[i] }); break; }
      }
    });
    return hits;
  }
  var LICENSE_WORDS = ['有执照', '持牌', 'licensed', '有证', '执照'];
  var NEED_MARKERS = ['找', '想', '最好', '需要', '推荐', '靠谱', '维修', '修理', '漏水', '堵', '坏了', '帮忙', '师傅', 'looking for', 'need', 'want'];
  function parseQuery(raw, syn) {
    var q = fold(raw).trim();
    var trades = matchDict(q, syn.trades);
    var areas = matchDict(q, syn.areas);
    var languages = matchDict(q, syn.languages);
    var cities = [], regions = [];
    areas.forEach(function (a) {
      if (/^[A-Z]/.test(a.canon)) cities.push(a.canon); else regions.push(a.canon);
    });
    var license = LICENSE_WORDS.some(function (w) { return termHit(q, w); });
    var markers = NEED_MARKERS.some(function (w) { return q.indexOf(w) !== -1; });
    return {
      q: q, trades: trades, cities: cities, regions: regions,
      languages: languages.map(function (l) { return l.canon; }),
      license: license, markers: markers,
      conditions: trades.length + cities.length + regions.length + languages.length + (license ? 1 : 0)
    };
  }
  var ZH_LANGS = ['中文', '普通话', '广东话', '台山话'];
  function langScore(want, have) {
    if (!have || !have.length) return { s: 6, reason: null }; // unknown = neutral
    for (var i = 0; i < want.length; i++) {
      var w = want[i];
      if (have.indexOf(w) !== -1) return { s: 15, reason: '会' + w };
      if (w === '中文' && have.some(function (h) { return ZH_LANGS.indexOf(h) !== -1; }))
        return { s: 15, reason: '会中文' };
      if (ZH_LANGS.indexOf(w) !== -1 && have.indexOf('中文') !== -1)
        return { s: 10, reason: '会中文' };
    }
    return { s: 0, reason: null }; // known other language only
  }
  function scoreRecord(rec, cond, cityRegion) {
    var s = 0, reasons = [];
    // trade (heaviest)
    var matched = cond.trades.filter(function (t) { return rec.trades.indexOf(t.canon) !== -1; });
    if (matched.length) {
      s += 50 + 8 * (matched.length - 1);
      if (matched.some(function (t) { return t.canon === rec.trades[0]; })) s += 10;
      // Specificity: a longer matched term （屋顶漏水） beats a generic one （漏水）.
      s += Math.min(6, Math.max.apply(null, matched.map(function (t) { return t.term.length; })));
      reasons.push('做' + matched.map(function (t) { return t.canon; }).join('、'));
    }
    // city / region (unknown area = neutral, never zero-as-no)
    var areaDone = false;
    if (!rec.regions.length && (cond.cities.length || cond.regions.length)) { s += 6; areaDone = true; }
    cond.cities.forEach(function (city) {
      if (areaDone) return;
      if (rec.cities.indexOf(city) !== -1) { s += 30; reasons.push('在' + city); areaDone = true; }
      else if (cityRegion[city] && rec.regions.indexOf(cityRegion[city]) !== -1) {
        s += 20; reasons.push('服务' + cityRegion[city]); areaDone = true;
      } else if (rec.regions.indexOf('湾区') !== -1) {
        s += 12; reasons.push('全湾区服务'); areaDone = true;
      }
    });
    if (!areaDone) cond.regions.forEach(function (region) {
      if (areaDone) return;
      if (rec.regions.indexOf(region) !== -1) { s += 20; reasons.push('服务' + region); areaDone = true; }
      else if (region !== '湾区' && rec.regions.indexOf('湾区') !== -1) {
        s += 12; reasons.push('全湾区服务'); areaDone = true;
      } else if (region === '湾区') { s += 12; areaDone = true; }
    });
    // language
    if (cond.languages.length) {
      var ls = langScore(cond.languages, rec.languages);
      s += ls.s;
      if (ls.reason) reasons.push(ls.reason);
    }
    // license preference: verified full, unknown neutral, other small; badge only when verified
    if (cond.license) {
      if (rec.license_state === 'verified') { s += 15; reasons.push('执照已核实'); }
      else if (rec.license_state === 'unknown') s += 6;
      else s += 2;
    }
    return { score: s, reasons: reasons };
  }
  function rank(records, cond, cityRegion) {
    return records.map(function (rec, i) {
      var r = scoreRecord(rec, cond, cityRegion);
      return { rec: rec, score: r.score, reasons: r.reasons, ord: i };
    }).sort(function (a, b) { return b.score - a.score || a.ord - b.ord; });
  }
  function nameExact(q, names) {
    var qn = fold(q).trim().replace(/[\s（）()]/g, '');
    return names.some(function (n) {
      return fold(n).replace(/[\s（）()]/g, '') === qn;
    });
  }
  var api = { fold: fold, parseQuery: parseQuery, scoreRecord: scoreRecord, rank: rank, nameExact: nameExact };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (typeof document === 'undefined') return;

  var form = document.getElementById('directory-filter');
  if (!form) return;
  var q = form.querySelector('[name="q"]');
  var tradeSel = form.querySelector('[name="trade"]');
  var areaSel = form.querySelector('[name="area"]');
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-contractor-card]'));
  var count = document.getElementById('result-count');
  var empty = document.getElementById('empty-results');
  var results = document.getElementById('directory-results');
  if (!q || !cards.length || !results) return;

  var slugOf = function (c) {
    var a = c.querySelector('a[href*="contractors/"]');
    var m = a && /contractors\/([a-z0-9-]+)\.html/.exec(a.getAttribute('href') || '');
    return m ? m[1] : '';
  };
  var nameOf = function (c) {
    var h = c.querySelector('h3');
    return fold(h ? h.textContent : '');
  };
  // Remember original parents/order so clearing restores the exact default list.
  var home = cards.map(function (c) { return { card: c, parent: c.parentNode }; });
  var rankedBox = document.createElement('div');
  rankedBox.className = 'card-list ranked-list';
  rankedBox.hidden = true;
  results.parentNode.insertBefore(rankedBox, results.nextSibling);
  var note = document.createElement('p');
  note.className = 'rank-note';
  note.hidden = true;
  results.parentNode.insertBefore(note, results);
  var sortNote = document.querySelector('.sort-note');
  var sortNoteText = sortNote ? sortNote.textContent : '';
  var emptyText = empty ? empty.textContent : '';

  var index = null, indexFailed = false, loading = false;
  function loadIndex(cb) {
    if (index || indexFailed) { cb(); return; }
    if (loading) return;
    loading = true;
    fetch('/assets/search-index.json?v=44b398647b').then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      index = d; loading = false; cb();
    }).catch(function () {
      indexFailed = true; loading = false; // legacy name/phone search keeps working
    });
  }
  var bySlug = {};
  function ensureMap() {
    if (Object.keys(bySlug).length || !index) return;
    index.records.forEach(function (r) { bySlug[r.slug] = r; });
  }
  var ranked = false;
  function restore() {
    if (!ranked) return;
    ranked = false;
    home.forEach(function (h) { h.parent.appendChild(h.card); });
    cards.forEach(function (c) {
      c.classList.remove('match-top');
      var b = c.querySelector('.match-reasons');
      if (b) b.remove();
    });
    rankedBox.hidden = true;
    note.hidden = true;
    results.hidden = false;
    if (sortNote) sortNote.textContent = sortNoteText;
    // Re-run legacy filter so hidden/count/group state matches current inputs.
    q.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function isNeedQuery(cond, raw) {
    if (!cond.conditions) return false;
    if (/^[\d\s()+.\-]+$/.test(cond.q)) return false;
    // Name first (Opus M1/R1): typing a contractor's exact name always stays
    // legacy name search, even if the name contains area/language/marker words
    // （飞哥（湾区百家装修）, Dereck（广东话）). Partial names and need queries rank,
    // with name-matching cards pinned to the top in apply().
    if (nameExact(cond.q, cards.map(nameOf))) return false;
    return true;
  }
  function apply() {
    var raw = q.value || '';
    if (!index) return;
    ensureMap();
    var cond = parseQuery(raw, index.synonyms);
    if (!raw.trim() || !isNeedQuery(cond, raw)) { restore(); return; }
    // Select filters stay the user's explicit hard filter; ranking orders within it.
    var PARENT = { 'Sunnyvale': '南湾', 'San Jose': '南湾', 'Santa Clara': '南湾', '中半岛': '半岛', 'Dublin': '东湾', 'Union City': '东湾', 'Fremont': '东湾' };
    var isWhole = function (a) { return a === '湾区' || a === '全湾区'; };
    var areaMatch = function (sel, rec) {
      return !sel || isWhole(rec) || isWhole(sel) || sel === rec || PARENT[rec] === sel || PARENT[sel] === rec;
    };
    var visible = cards.filter(function (c) {
      var ts = (c.dataset.trades || '').split('|');
      var as = (c.dataset.areas || '').split('|');
      return (!tradeSel.value || ts.indexOf(tradeSel.value) !== -1) &&
             (!areaSel.value || as.some(function (a) { return areaMatch(areaSel.value, a); }));
    });
    var recs = visible.map(function (c) { return bySlug[slugOf(c)]; }).filter(Boolean);
    var order = rank(recs, cond, index.city_region || {});
    // Opus R1: cards whose name contains the query pin to the top (same match
    // legacy name search uses), so short-form names and need words that appear
    // in names (handyman, 装修公司） both land sensibly.
    var qn = cond.q.replace(/\s+/g, '');
    var cardBySlug2 = {};
    visible.forEach(function (c) { cardBySlug2[slugOf(c)] = c; });
    order.forEach(function (o) {
      var c = cardBySlug2[o.rec.slug];
      if (c && qn && nameOf(c).replace(/\s+/g, '').indexOf(qn) !== -1) {
        o.score += 1000;
        o.reasons.unshift('名字匹配');
      }
    });
    order.sort(function (a, b) { return b.score - a.score || a.ord - b.ord; });
    var cardBySlug = {};
    visible.forEach(function (c) { cardBySlug[slugOf(c)] = c; });
    // Opus M2: a card missing from a stale cached index still shows, at the end.
    var missing = visible.filter(function (c) { return !bySlug[slugOf(c)]; });
    ranked = true;
    results.hidden = true;
    rankedBox.hidden = false;
    order.forEach(function (o, i) {
      var c = cardBySlug[o.rec.slug];
      if (!c) return;
      c.hidden = false;
      c.classList.toggle('match-top', i < 3 && o.score > 0 && o.score < 1000 &&
        (order.length <= 3 || o.score > order[3].score));
      var old = c.querySelector('.match-reasons');
      if (old) old.remove();
      if (o.reasons.length) {
        var div = document.createElement('div');
        div.className = 'match-reasons';
        o.reasons.forEach(function (r) {
          var sp = document.createElement('span');
          sp.className = 'match-badge';
          sp.textContent = r;
          div.appendChild(sp);
        });
        var bottom = c.querySelector('.card-bottom');
        if (bottom) c.insertBefore(div, bottom); else c.appendChild(div);
      }
      rankedBox.appendChild(c);
    });
    missing.forEach(function (c) {
      c.hidden = false;
      c.classList.remove('match-top');
      var old = c.querySelector('.match-reasons');
      if (old) old.remove();
      rankedBox.appendChild(c);
    });
    var total = order.length + missing.length;
    note.hidden = false;
    note.textContent = '已按你的需求匹配度排序，全部 ' + total + ' 位都在下面，没有隐藏。没写明的信息不会被当成没有；清空搜索恢复默认顺序。';
    if (count) count.textContent = '共 ' + total + ' 位师傅（按匹配度排序）';
    if (empty) { empty.textContent = emptyText; empty.hidden = total !== 0; }
    if (sortNote) sortNote.textContent = '按你的需求匹配度排序';
  }
  var onInput = function () {
    if ((q.value || '').trim()) loadIndex(apply);
    else restore();
  };
  // Registered after main.js handlers, so legacy filtering runs first each time;
  // ranked mode then overrides visibility/order. Legacy mode = do nothing extra.
  q.addEventListener('input', onInput);
  tradeSel.addEventListener('change', function () { if (ranked) apply(); });
  areaSel.addEventListener('change', function () { if (ranked) apply(); });
  form.addEventListener('submit', function () { onInput(); });
  document.getElementById('reset-filters')?.addEventListener('click', function () {
    setTimeout(restore, 0);
  });
  if ((q.value || '').trim()) loadIndex(apply); // homepage ?q= need query
})();
