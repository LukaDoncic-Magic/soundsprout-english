'use strict';

window.createTown = function createTown({escape,icon,object,resource,audioButton,play,render,clearMedia,navigate,notify,lessons,onComplete,onMistake}) {
  const {places,goods,errands,shelves} = window.TOWN_DATA;
  const errandsById = new Map(errands.map(errand => [errand.id,errand]));
  const key = 'soundsprout.zh.town.v1';
  const firstDay = '2026-01-01';
  const millisPerDay = 86400000;
  const perShelf = 3;
  const size = 4*perShelf;
  const empty = () => ({routes:{}, daily:{}});
  let data = read(empty());
  let panel = {};

  function localDay(date = new Date()) {
    const two = value => String(value).padStart(2,'0');
    return date.getFullYear()+'-'+two(date.getMonth()+1)+'-'+two(date.getDate());
  }

  function dateValue(date) {
    return /^\d{4}-\d{2}-\d{2}$/.test(date || '') ? Date.parse(date+'T00:00:00Z') : NaN;
  }

  function validDate(date) {
    const value = dateValue(date);
    return Number.isFinite(value) && new Date(value).toISOString().slice(0,10) === date && date >= firstDay && date <= localDay();
  }

  function read(fallback) {
    try {
      const raw = JSON.parse(localStorage.getItem(key));
      return raw && typeof raw === 'object' && raw.routes && typeof raw.routes === 'object' && raw.daily && typeof raw.daily === 'object'
        ? raw : fallback;
    } catch {
      return fallback;
    }
  }

  function save() {
    try {localStorage.setItem(key,JSON.stringify(data));}
    catch {notify('浏览器无法保存小镇进度，本次仍可继续。');}
  }

  function mistakes(value) {
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
  }

  function bestResult(value) {
    if (!value || typeof value.hinted !== 'boolean' || !Number.isSafeInteger(value.misses) || value.misses < 0) return null;
    return {hinted:value.hinted, misses:value.misses};
  }

  function routeState(errand) {
    const old = data.routes[errand.id];
    if (!old) return null;
    const bag = Object.fromEntries(errand.stops.filter(stop => stop.choices.includes(old.bag?.[stop.place]))
      .map(stop => [stop.place,old.bag[stop.place]]));
    return {at:Object.hasOwn(places,old.at) ? old.at : '',bag,done:errand.stops.every(stop => bag[stop.place] === stop.need) && old.done === true,
      hinted:old.hinted === true,misses:mistakes(old.misses),best:bestResult(old.best)};
  }

  function recordPoints(run) {
    return 1 + Number(!run.hinted) + Number(run.misses === 0);
  }

  function saveBest(run) {
    const best = run.best;
    const points = recordPoints(run);
    if (!best || points > recordPoints(best) || (points === recordPoints(best) && run.misses < best.misses)) {
      run.best = {hinted:run.hinted,misses:run.misses};
    }
  }

  function shuffle(list,seed) {
    const ordered = [...list];
    for (let i = ordered.length-1; i > 0; i--) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      const j = Math.floor((seed/4294967296)*(i+1));
      [ordered[i],ordered[j]] = [ordered[j],ordered[i]];
    }
    return ordered;
  }

  function board(date) {
    const offset = (dateValue(date)-dateValue(firstDay))/millisPerDay;
    const booths = Array.from({length:4},(_,index) => {
      const shelf = shelves[(offset+2*index)%shelves.length];
      const items = shuffle(shelf.items,offset+index*223+3021).slice(0,perShelf);
      return {...shelf,items};
    });
    return {booths,words:shuffle(booths.flatMap(shelf => shelf.items),offset+719)};
  }

  function sortState(date,work) {
    const old = data.daily[date];
    const ids = new Set(work.words.map(word => word.id));
    return {
      placed:Array.isArray(old?.placed) ? [...new Set(old.placed.filter(id => ids.has(id)))] : [],
      misses:mistakes(old?.misses),hinted:old?.hinted === true,best:bestResult(old?.best),
    };
  }

  function button(text,action,value = '',className = 'secondary',attrs = '') {
    return `<button type="button" class="${className}" data-town-action="${action}" data-value="${escape(value)}" ${attrs}>${escape(text)}</button>`;
  }

  function link(route,text,className = 'secondary') {
    return `<a class="${className}" href="#town${route ? '/'+escape(route) : ''}">${escape(text)}</a>`;
  }

  function art(emoji) {
    return object({emoji});
  }

  function heading(title,sub = '') {
    return `<a class="back" href="#town">${icon('chevron-left')}声芽小镇</a><h1>${escape(title)}</h1>${sub ? `<p class="intro">${escape(sub)}</p>` : ''}`;
  }

  function sound(id,label,words,slow = false) {
    const control = audioButton(`phrases/town/${id}.mp3`,label,'soft',words);
    return slow ? control.replace('data-action="audio"','data-action="audio" data-rate="0.75"') : control;
  }

  function changePage(selector = '#town-focus', alignTop = false) {
    clearMedia();
    render();
    const target = document.querySelector(selector);
    target?.focus({preventScroll:alignTop});
    if (alignTop) target?.scrollIntoView({block:'start'});
  }

  function stars(run) {
    const points = recordPoints(run);
    return `<span class="town-stars" aria-label="${points} 星，共 3 星">${'★'.repeat(points)}<span aria-hidden="true">${'☆'.repeat(3-points)}</span></span>`;
  }

  function entry() {
    return `<a class="picture-entry town-entry" href="#town"><span class="picture-entry-icon">${icon('route')}</span>
      <span><strong>声芽小镇</strong><small>听英语跑腿送货，和朋友挑战当天的词卡。</small></span>${icon('chevron-right')}</a>`;
  }

  function hub() {
    const earned = errands.filter(errand => routeState(errand)?.best).length;
    const next = errands.find(errand => !routeState(errand)?.best);
    return `<div class="town town-hub">
      <a class="back" href="#home">${icon('chevron-left')}学习首页</a>
      <section class="town-hero">
        <div class="town-hero-text"><h1>声芽小镇</h1>
          <p>听懂一句，就能在镇上办成一件事。沿街找一找，把居民要的东西送到手里。</p>
          <div class="controls">${link(next?.id || 'sort',next ? (earned ? '接下一单' : '接第一单') : '玩今天的听词分拣','primary')}${link('stamps','我的小镇图鉴')}<a href="#studio/return" class="link">错词返场</a></div>
        </div>
        <img src="${resource('art/town-neighborhood.webp')}" alt="海边小镇的集市、图书馆、车站、面包店、咖啡馆和公园">
      </section>
      <section class="town-section"><div class="sectionHead"><h2>居民委托</h2><span class="sub">已获得 ${earned} / ${errands.length} 枚印章</span></div>
        <div class="town-list">${errands.map(errand => {
          const run = routeState(errand);
          return `<a class="panel town-mission" href="#town/${errand.id}">
            <div class="spread">${art(errand.emoji)}${run?.best ? stars(run.best) : `<span class="sub">${run ? '进行中' : escape(places[errand.goal][1])}</span>`}</div>
            <strong>${errand.title}</strong><p>${errand.story}</p></a>`;
        }).join('')}</div>
      </section>
      <section class="town-daily-entry panel"><span class="town-feature-icon">${icon('ear')}</span><div><h2>听词分拣站</h2>
        <p>给 12 张英语词卡找对柜台。和朋友打开同一天，就能玩到同一组词。</p></div>${link('sort','开始今日题','primary')}</section>
    </div>`;
  }

  function message({id,title,en,zh},shown) {
    return `<article class="town-message"><div class="spread"><h2 tabindex="-1">${escape(title)}</h2>
      ${button(shown ? '收起双语' : '看双语提示','hint',id,'link',`aria-expanded="${shown}"`)}</div>
      <div class="controls">${sound(id,'听留言',en)}${sound(id,'慢速听',en,true)}</div>
      ${shown ? `<p class="town-en" lang="en">${escape(en)}</p><p>${escape(zh)}</p>` : ''}
      </article>`;
  }

  function mapView(errand,run) {
    return `<section class="panel town-map"><div class="sectionHead"><h2 id="town-map-title" tabindex="-1">去哪里？</h2><span class="sub">点地点就能前往</span></div>
      <div class="town-places" role="group" aria-label="小镇地点"><img src="${resource('art/town-neighborhood.webp')}" alt="">
      ${Object.entries(places).map(([id,[en,zh,emoji]]) => {
        const selected = id === run.at;
        const marker = id === errand.goal ? '交货点' : run.bag[id] ? '已装包' : '';
        return `<button type="button" data-town-action="move" data-value="${id}" class="town-place town-place-${id}${selected ? ' current' : ''}" aria-pressed="${selected}">
          ${art(emoji)}<span><b lang="en">${escape(en)}</b><small>${zh}</small></span>
          ${marker ? `<span class="town-marker">${marker}</span>` : ''}</button>`;
      }).join('')}</div></section>`;
  }

  function goodArt(id) {
    const count = {apples:2,bananas:2,sandwiches:3}[id] || 1;
    return `<span class="town-goods-art${count > 1 ? ' multi' : ''}" data-good="${id}">${art(goods[id][2]).repeat(count)}</span>`;
  }

  function pickupView(errand,run) {
    if (!run.at) return `<section class="town-stop panel"><h2 id="town-focus" tabindex="-1">从一个地点开始</h2><p>先听委托，再从地点图上选一家店。</p></section>`;
    const [en,zh,emoji] = places[run.at];
    const stop = errand.stops.find(stop => stop.place === run.at);
    const summary = `<div class="town-stop-title">${art(emoji)}<h2 id="town-focus" tabindex="-1">${zh} <span lang="en">${en}</span></h2>${button('回到地图','map','','link')}</div>`;
    if (run.at === errand.goal) return `<section class="town-stop panel">${summary}
      <p>${errand.host} 在这里等你。确认三样东西找齐，就可以交货。</p>
      <div class="controls">${button('交出背包里的东西','deliver','','primary')}</div></section>`;
    if (!stop) return `<section class="town-stop panel">${summary}<p>这里没有这一单要取的货。可以再听一遍委托。</p>
      <div class="controls">${sound('place-'+run.at,'听地点名称',en)}</div></section>`;
    const shown = panel.hints?.has(stop.id) || false;
    return `<section class="town-stop panel">${summary}
      ${message({id:stop.id,title:'听听该带走什么',en:stop.en,zh:stop.zh},shown)}
      <div class="town-goods">${stop.choices.map(id => {
        const [name,translation] = goods[id];
        const selected = run.bag[run.at] === id;
        return `<article class="${selected ? 'packed' : ''}">${goodArt(id)}<div><b class="town-en" lang="en">${name}</b>
          ${shown ? `<small>${translation}</small>` : ''}</div>
          <div class="controls">${sound('item-'+id,'听 '+name,name)}${button(selected ? '已装包' : '装进背包','pack',id,selected ? 'soft' : 'secondary',`aria-pressed="${selected}"`)}</div></article>`;
      }).join('')}</div></section>`;
  }

  function bagView(errand,run) {
    const filled = errand.stops.filter(stop => run.bag[stop.place]);
    return `<section class="town-bag panel"><div class="sectionHead"><h2>背包</h2><span class="sub">${filled.length} / ${errand.stops.length} 件</span></div>
      ${filled.length ? `<ul>${filled.map(stop => {
        const [name] = goods[run.bag[stop.place]];
        return `<li>${goodArt(run.bag[stop.place])}<span lang="en">${name}</span>${button('放回','unpack',stop.place,'link',`aria-label="放回 ${escape(name)}"`)}</li>`;
      }).join('')}</ul>` : '<p class="sub">在有货的地点选一样东西，放进背包。</p>'}</section>`;
  }

  function errandView(errand) {
    const run = routeState(errand);
    const [en,zh] = errand.intro;
    const open = `<div class="town town-flow">${heading(errand.title,errand.story)}`;
    if (!run) return open+`<section class="panel town-stop"><h2 id="town-focus" tabindex="-1">接收 ${errand.host} 的委托</h2>
      <p>可以去镇上的任意地点。每处取一件物品，带齐三件再交货。</p>
      <div class="controls">${button('开始跑腿','begin','','primary')}</div></section></div>`;
    if (run.done) return open+`<section class="panel town-stop town-result">
      <div class="spread"><h2 id="town-focus" tabindex="-1">交货成功，印章入册</h2>${stars(run)}</div>
      <p class="town-en" lang="en">${escape(errand.finish[0])}</p><p>${escape(errand.finish[1])}</p>
      <div class="controls">${sound(errand.id+'-finish','听居民回话',errand.finish[0])}</div>
      <h3>这次带对的三样</h3>
      <ul class="town-recap">${errand.stops.map(stop => {
        const [name,translation,,cue] = goods[stop.need];
        return `<li>${goodArt(stop.need)}<div><b lang="en">${name}</b><span>${translation} · ${cue}</span></div>
          ${sound('item-'+stop.need,'听 '+name,name)}</li>`;
      }).join('')}</ul>
      <p class="sub">最高 ${recordPoints(run.best || run)} 星。独立听懂和一次交对分别多得一星。</p>
      <div class="controls">${link('stamps','查看图鉴','primary')}${button('再跑一次','begin')}
        <button type="button" class="link" data-action="start" data-id="${errand.course}">练一课《${escape(lessons[errand.course].title)}》</button></div>
      </section></div>`;
    const intro = message({id:errand.id+'-intro',title:errand.host+' 的留言',en,zh},panel.hints?.has(errand.id+'-intro') || false);
    return open+`${intro}${mapView(errand,run)}
      <p class="town-feedback${panel.error ? ' town-warn' : ''}" id="town-status" role="status" tabindex="-1">${escape(panel.feedback || '')}</p>
      <div class="town-work">${pickupView(errand,run)}${bagView(errand,run)}</div></div>`;
  }

  function dateForm(date) {
    const today = localDay();
    return `<details class="town-date-picker"><summary><time datetime="${date}">${date}</time> · 换日期或好友同题</summary>
      <form class="town-date" id="town-date"><label>选择题目日期
        <input type="date" class="field" name="day" value="${date}" min="${firstDay}" max="${today}" required></label>
        <button type="submit" class="secondary">打开这一天</button>${date !== today ? link('sort','回到今天','link') : ''}</form></details>`;
  }

  function recentDays() {
    const current = dateValue(localDay());
    return Array.from({length:7},(_,offset) => new Date(current-offset*millisPerDay).toISOString().slice(0,10))
      .filter(date => date >= firstDay);
  }

  function reviewRound(work) {
    return `<details class="town-review"><summary>回听这组词</summary><div class="town-review-grid">
      ${work.booths.map(shelf => `<section><h3>${escape(shelf.label)} <small lang="en">${escape(shelf.en)}</small></h3><ul>
        ${shelf.items.map(word => `<li>${art(word.emoji)}<span><b lang="en">${escape(word.en)}</b><small>${word.zh}</small></span>
          ${sound(word.id,'听 '+word.en,word.en)}</li>`).join('')}</ul></section>`).join('')}
      </div></details>`;
  }

  function shareResult(date,run) {
    return `声芽小镇 · 听词分拣站\n同题码 ${date}\n${size} / ${size} 张归位 · ${recordPoints(run)} 星 · ${run.misses} 次误投\n在声芽小镇的听词分拣站打开这一天，一起挑战。`;
  }

  function sortView(date) {
    const work = board(date);
    const run = sortState(date,work);
    const today = date === localDay();
    const outer = `<div class="town town-flow">${heading('听词分拣站','先点一张卡听词，再把它分到对应柜台。可以慢慢听。')}${dateForm(date)}`;
    const score = run.placed.length;
    if (score === size) {
      return outer+`<section class="panel town-stop town-result">
        <div class="spread"><h2 id="town-focus" tabindex="-1">这一批词都归位啦</h2>${stars(run)}</div>
        <p>${date} · 这一轮 ${size} 张归位，${run.misses} 次误投。</p>
        <p class="sub">最高 ${recordPoints(run.best || run)} 星。不开提示和零误投分别多得一星。</p>
        <div class="controls">${button('复制无剧透战报','share','','primary')}${button('再练一轮','repeat')}${link('stamps','打开小镇图鉴','link')}</div>
        <p id="town-share-status" role="status" class="sub"></p>
        <details id="town-share-box"><summary>查看分享文字</summary>
          <label for="town-share-text">可以手动复制这段文字</label><textarea id="town-share-text" class="field" rows="4" readonly>${escape(shareResult(date,run))}</textarea></details>
        ${reviewRound(work)}</section></div>`;
    }
    const active = work.words.find(word => word.id === panel.selected && !run.placed.includes(word.id));
    const showHelp = !!panel.sortHint;
    const trays = `<div class="town-shelves">${work.booths.map(shelf => {
      const assigned = shelf.items.filter(word => run.placed.includes(word.id));
      return `<section class="town-shelf"><button type="button" data-town-action="sort-place" data-value="${shelf.id}"
        class="town-tray${active ? ' ready' : ''}" ${!active ? 'disabled' : ''}>
        ${art(shelf.emoji)}<span><b>${shelf.label}</b><small lang="en">${escape(shelf.en)}</small></span><small>${assigned.length} / ${perShelf}</small>
        </button>${assigned.length ? `<ul>${assigned.map(word => `<li lang="en">${escape(word.en)}</li>`).join('')}</ul>` : ''}</section>`;
    }).join('')}</div>`;
    const cards = `<div class="town-words">${work.words.map((word,index) => {
      if (run.placed.includes(word.id)) return '';
      const selected = word.id === active?.id;
      return `<button type="button" data-town-action="sort-select" data-value="${word.id}" class="town-word${selected ? ' selected' : ''}"
        aria-pressed="${selected}" aria-label="${showHelp ? escape(word.zh+' '+word.en) : '听第 '+(index+1)+' 张词卡'}">
        <span>${icon('volume-2')}${index+1}</span>${showHelp ? `<small lang="en">${escape(word.en)}</small><small>${word.zh}</small>` : ''}</button>`;
    }).join('')}</div>`;
    return outer+`<section class="panel town-stop">
      <div class="spread"><h2 id="town-focus" tabindex="-1">${today ? '今日题' : '往期题'} · 已归位 ${score} / ${size}</h2><span class="sub">${run.misses} 次误投</span></div>
      <progress max="${size}" value="${score}" aria-label="已归位词卡"></progress>
      <div class="controls">${button(showHelp ? '隐藏词卡文字' : '显示英文和中文提示','sort-hint','','secondary',`aria-pressed="${showHelp}"`)}
        ${active ? sound(active.id,'慢速重听',active.en,true) : ''}</div>
      <h3>待分拣的词卡</h3>${cards}
      <h3>${active ? '选一个柜台放下词卡' : '四个柜台'}</h3>${trays}
      <p id="town-status" class="town-feedback${panel.error ? ' town-warn' : ''}" role="status" tabindex="-1">${escape(panel.feedback || '')}</p>
      </section></div>`;
  }

  function stamps() {
    const earned = errands.filter(errand => routeState(errand)?.best).length;
    const total = Object.entries(data.daily).filter(([day,run]) => validDate(day) && bestResult(run?.best)).length;
    return `<div class="town town-flow">${heading('小镇图鉴','居民的印章和分拣成绩留在你当前使用的设备上。')}
      <section class="panel town-stop"><div class="sectionHead"><h2>居民印章</h2><span class="sub">${earned} / ${errands.length}</span></div>
        <div class="town-stamps">${errands.map(errand => {
          const best = routeState(errand)?.best;
          return `<a class="town-stamp${best ? ' earned' : ''}" href="#town/${errand.id}">${art(errand.emoji)}<b>${escape(errand.title)}</b>
            ${best ? stars(best) : '<small>完成委托后获得</small>'}</a>`;
        }).join('')}</div></section>
      <section class="panel town-stop"><div class="sectionHead"><h2>听词分拣记录</h2><span class="sub">已完成 ${total} 天</span></div>
        <div class="town-history">${recentDays().map(day => {
          const best = bestResult(data.daily[day]?.best);
          return `<a href="#town/sort/${day}"><span>${day}</span>${best ? stars(best) : '<small>去挑战</small>'}${icon('chevron-right')}</a>`;
        }).join('')}</div></section></div>`;
  }

  function resolveDate(date) {
    return validDate(date) ? date : (panel.boardDate ||= localDay());
  }

  function view(mode,date) {
    data = read(data);
    if (errandsById.has(mode)) return errandView(errandsById.get(mode));
    if (mode === 'sort') return sortView(resolveDate(date));
    if (mode === 'stamps') return stamps();
    return hub();
  }

  function feedback(text,error = false) {
    panel.feedback = text;
    panel.error = error;
  }

  function errandAction(errand,command,value) {
    let run = routeState(errand);
    if (command === 'begin') {
      run = {at:'',bag:{},misses:0,hinted:false,done:false,best:run?.best || null};
      panel = {};
    } else {
      if (!run || run.done) return;
      if (command === 'map') {
        const title = document.querySelector('#town-map-title');
        title?.focus({preventScroll:true});
        title?.scrollIntoView({block:'start'});
        return;
      }
      const stop = errand.stops.find(stop => stop.place === run.at);
      if (command === 'move' && Object.hasOwn(places,value)) {
        run.at = value;
        feedback('');
      } else if (command === 'hint' && [errand.id+'-intro',stop?.id].includes(value)) {
        panel.hints ||= new Set();
        if (panel.hints.has(value)) panel.hints.delete(value);
        else {
          panel.hints.add(value);
          run.hinted = true;
        }
      } else if (command === 'pack' && stop?.choices.includes(value)) {
        run.bag[run.at] = value;
        feedback('已装包 · '+goods[value][0]);
      } else if (command === 'unpack' && Object.hasOwn(run.bag,value)) {
        delete run.bag[value];
        feedback('物品已放回。');
      } else if (command === 'deliver' && run.at === errand.goal) {
        const short = errand.stops.filter(stop => !run.bag[stop.place]);
        const wrong = errand.stops.filter(stop => run.bag[stop.place] && run.bag[stop.place] !== stop.need);
        if (short.length) {
          feedback('还要去'+short.map(stop => places[stop.place][1]).join('、')+'取货。');
        } else if (wrong.length) {
          run.misses++;
          wrong.forEach(stop=>onMistake(stop.need));
          feedback('背包里的东西先留着。回'+wrong.map(stop => places[stop.place][1]).join('、')+'重新听线索，换对物品。相关表达已加入错词返场。',true);
        } else {
          run.done = true;
          saveBest(run);
          onComplete();
          feedback('');
        }
      } else {
        return;
      }
    }
    data.routes[errand.id] = run;
    save();
    if (command === 'begin') {
      changePage('.town-flow > .town-message h2');
    } else if (command === 'hint') {
      changePage(`[data-town-action="hint"][data-value="${value}"]`);
    } else {
      const status = !run.done && ['pack','unpack','deliver'].includes(command);
      changePage(status ? '#town-status' : '#town-focus',command === 'move');
    }
  }

  async function copyReport(date,run) {
    const status = document.querySelector('#town-share-status');
    const text = shareResult(date,run);
    try {
      await navigator.clipboard.writeText(text);
      if (status) status.textContent = '战报已复制。好友用日期就能打开同一题。';
    } catch {
      const box = document.querySelector('#town-share-box');
      const field = document.querySelector('#town-share-text');
      if (!box || !field || field.value !== text) return;
      box.open = true;
      field.focus();
      field.select();
      if (status) status.textContent = '已选好战报文字，可以手动复制。';
    }
  }

  function sortAction(date,command,value) {
    const work = board(date);
    const run = sortState(date,work);
    const done = run.placed.length === size;
    if (command === 'share' && done) {
      copyReport(date,run);
      return;
    }
    if (command === 'repeat' && done) {
      data.daily[date] = {placed:[],misses:0,hinted:false,best:run.best};
      panel = {boardDate:date};
      save();
      changePage();
      return;
    }
    if (done) return;
    if (command === 'sort-hint') {
      panel.sortHint = !panel.sortHint;
      if (panel.sortHint) run.hinted = true;
    } else if (command === 'sort-select') {
      const word = work.words.find(word => word.id === value && !run.placed.includes(value));
      if (!word) return;
      panel.selected = word.id;
      feedback('');
      const selector = `[data-town-action="sort-select"][data-value="${word.id}"]`;
      changePage(selector);
      play(`phrases/town/${word.id}.mp3`,document.querySelector(selector),word.en);
      return;
    } else if (command === 'sort-place' && work.booths.some(shelf => shelf.id === value)) {
      const word = work.words.find(word => word.id === panel.selected && !run.placed.includes(word.id));
      if (!word) return;
      if (word.shelf === value) {
        run.placed.push(word.id);
        panel.selected = '';
        feedback('归位成功 · '+word.en);
        if (run.placed.length === size) {
          saveBest(run);
          onComplete();
        }
      } else {
        run.misses++;
        feedback('这张卡先留着。再听一遍，试试另一个柜台。',true);
      }
    } else {
      return;
    }
    data.daily[date] = run;
    save();
    changePage(run.placed.length === size ? '#town-focus' : command === 'sort-hint' ? '[data-town-action="sort-hint"]' :
      panel.error ? '#town-status' : '.town-word');
  }

  function action(mode,date,control) {
    data = read(data);
    const {townAction:command,value} = control.dataset;
    const errand = errandsById.get(mode);
    if (errand) errandAction(errand,command,value);
    else if (mode === 'sort') sortAction(resolveDate(date),command,value);
  }

  function submit(form) {
    const date = new FormData(form).get('day');
    if (validDate(date)) navigate('town/sort/'+date);
    else notify('请选择 2026 年 1 月 1 日到今天之间的一天。');
  }

  function leave() {
    panel = {};
  }

  return {entry,view,action,submit,leave};
};
