'use strict';

window.createShopOrders = function createShopOrders({escape, resource, photo, audioButton, recorder, play, render, clearMedia, notify, onMiss}) {
  const shifts = window.SHOP_SHIFTS;
  const storageKey = 'soundsprout.zh.shop-orders.v1';
  const drinks = {coffee:['咖啡','Coffee'], tea:['茶','Tea'], milk:['牛奶','Milk'], water:['水','Water']};
  const temperatures = {hot:['热','hot'], iced:['冰','iced']};
  const sugars = {regular:['常规糖','regular'], less:['少糖','less sugar'], none:['不加糖','no sugar']};
  const cover = 'art/cafe-reply.webp';
  const maxCups = 4;
  const reviewOrders = new Map(shifts.flatMap(shift=>shift.orders.flatMap(order=>[
    [order.id,{shift,order,changed:false}],
    ...(order.change ? [[order.id+'-change',{shift,order,changed:true}]] : []),
  ])));
  let best = load() || shifts.map(()=>null);
  let run = null;

  function load() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey));
      if (!Array.isArray(stored)) return null;
      let unlocked = true;
      return shifts.map((shift,index)=>{
        const score = stored[index];
        unlocked = unlocked && Number.isInteger(score) && score>=0 && score<=shift.orders.length;
        return unlocked ? score : null;
      });
    } catch {
      return null;
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey,JSON.stringify(best));
    } catch {
      notify('浏览器暂时无法保存小店进度，本次仍可继续。');
    }
  }

  function control(label, action, {value='', kind='secondary', disabled=false, attributes=''}={}) {
    return `<button type="button" class="${kind}" data-shop-action="${action}" data-shop-value="${escape(value)}"
      ${disabled ? 'disabled' : ''} ${attributes}>${label}</button>`;
  }

  function entry() {
    return `<a class="picture-entry shop-entry" href="#shop-orders">${photo('coffee',true)}
      <span><strong>小店接单</strong><small>听顾客的英语订单，配好饮品再用英语确认。</small></span>
      <span class="picture-entry-action">去接单</span></a>`;
  }

  function isUnlocked(index) {
    return index===0 || best[index-1]!==null;
  }

  function startButton(shift, index, kind='secondary') {
    const label = isUnlocked(index) ? best[index]===null ? '开始接单' : '再练一班' : '完成上一班解锁';
    return control(label,'start',{kind,value:index,disabled:!isUnlocked(index),
      attributes:`aria-label="${label} · ${escape(shift.title)}"`});
  }

  function mapView() {
    const next = best.indexOf(null);
    const index = next<0 ? 0 : next;
    return `<section class="shop-cover"><div class="shop-cover-copy">
      <h2 id="shop-focus" tabindex="-1">今天你来当店员</h2><p>听清顾客要什么，从柜台配好饮品，再开口确认。</p>
      ${control(next<0 ? '重练早班' : '接第一单','start',{kind:'primary',value:index})}
      </div><img src="${resource(cover)}" width="1110" height="740" alt="咖啡馆的窗边座位和柜台上的外带饮品"></section>
      <div class="shop-shifts">${shifts.map((shift,index)=>`<article class="panel shop-shift" data-shop-shift="${shift.id}">
        <p class="shop-shift-meta"><span>第 ${index+1} 班</span><span>${best[index]!==null ? '已完成' : isUnlocked(index) ? '可接单' : '待解锁'}</span></p>
        <h3>${escape(shift.title)}</h3><p>${escape(shift.summary)}</p>${startButton(shift,index)}
      </article>`).join('')}</div>`;
  }

  function clip(order, part) {
    return `phrases/shop/${order.id}-${part}.mp3`;
  }

  function line(order, part) {
    if (part==='confirm') return order.confirm;
    return part==='change' ? order.change.en : order.en;
  }

  function speech(order, part, label, slow=false) {
    const src = clip(order,part);
    const words = line(order,part);
    return slow ? `<button type="button" class="secondary" data-action="audio" data-rate="0.78" data-src="${src}"
      data-word="${escape(words)}">${label}</button>` : audioButton(src,label,'soft',words);
  }

  function cupName([drink, temperature]) {
    return (temperatures[temperature]?.[0] || '')+drinks[drink][0];
  }

  function cupLabel(cup) {
    return cupName(cup)+(sugars[cup[2]] ? ' · '+sugars[cup[2]][0] : '');
  }

  function summarize(cups) {
    const counts = new Map();
    for (const cup of cups) {
      const label = cupLabel(cup);
      counts.set(label,(counts.get(label)||0)+1);
    }
    return [...counts].map(([label,count])=>`${label} × ${count}`).join('、');
  }

  function ticket(order) {
    const changing = run.phase==='change';
    const part = changing ? 'change' : 'order';
    const request = changing ? order.change : order;
    return `<section class="panel shop-ticket${changing ? ' shop-ticket-changing' : ''}">
      <h2 id="shop-focus" tabindex="-1">${changing ? '顾客临时改单' : '顾客点单'}</h2>
      <p>${changing ? '顾客改了订单。对照初单，只调整需要改的杯子。' : '先听顾客，再把对应的饮品放到托盘上。'}</p>
      <div class="controls shop-listen">
        ${speech(order,part,changing ? '听改单' : '听顾客点单')}${speech(order,part,'慢速听',true)}
        ${changing ? speech(order,'order','重听初单') : ''}
      </div>
      ${control(run.hint ? '收起字幕和联想' : '看字幕和联想','hint',{kind:'link',attributes:`aria-expanded="${run.hint}" aria-controls="shop-transcript"`})}
      <div id="shop-transcript" class="shop-transcript"${run.hint ? '' : ' hidden'}>
        ${changing ? `<p class="shop-original"><strong>初单</strong> <span lang="en">${escape(order.en)}</span><br>${escape(order.zh)}</p>` : ''}
        <p class="shop-line" lang="en">${escape(request.en)}</p><p>${escape(request.zh)}</p><p class="shop-cue">${escape(request.cue)}</p>
      </div>
    </section>`;
  }

  function selector(label, action, choices) {
    return `<fieldset class="shop-options"><legend>${label}</legend><div>${Object.entries(choices).map(([id,[zh,en]])=>
      control(`<strong>${zh}</strong><small lang="en">${en}</small>`,action,{value:id,
        kind:'secondary shop-option',attributes:`aria-pressed="${run[action]===id}"`})
    ).join('')}</div></fieldset>`;
  }

  function canPlace(shift) {
    return Boolean(run.drink && (!shift.temperature || run.temperature) && (run.editing!==null || run.tray.length<maxCups));
  }

  function prep(shift) {
    return `<section class="panel shop-prep"><h2>${run.editing===null ? '配饮品' : `修改第 ${run.editing+1} 杯`}</h2>
      <div class="shop-menu" role="group" aria-label="选择饮品">${shift.menu.map(id=>control(
        `${photo(id,true)}<strong>${drinks[id][0]}</strong><small lang="en">${drinks[id][1]}</small>`, 'drink',
        {value:id,kind:'shop-drink',attributes:`aria-pressed="${run.drink===id}"`}
      )).join('')}</div>
      ${shift.temperature ? selector('冷热','temperature',temperatures) : ''}
      ${shift.sugar && run.drink!=='water' ? selector('糖量','sugar',sugars) : ''}
      <div class="controls shop-place">${control(run.editing===null ? '放到托盘' : '保存修改','place',{kind:'primary',disabled:!canPlace(shift)})}
        ${run.editing===null ? '' : control('取消修改','cancel',{kind:'link'})}</div>
      ${run.tray.length===maxCups && run.editing===null ? '<p class="shop-help">托盘已满，移除一杯后可继续放入。</p>' : ''}
    </section>`;
  }

  function trayView() {
    return run.tray.length ? `<ol class="shop-cups">${run.tray.map((cup,index)=>`<li>
      ${photo(cup[0],true)}<div><strong>${cupName(cup)}</strong>${cup[2] ? `<small>${sugars[cup[2]][0]}</small>` : ''}</div>
      <div class="shop-cup-actions">
        ${control('改这杯','edit',{value:index,kind:'link',disabled:run.editing!==null,attributes:`aria-label="修改第 ${index+1} 杯${cupName(cup)}"`})}
        ${control('移除','remove',{value:index,kind:'link',disabled:run.editing!==null,attributes:`aria-label="移除第 ${index+1} 杯${cupName(cup)}"`})}
      </div></li>`).join('')}</ol>` : '<p class="shop-empty">托盘还是空的</p>';
  }

  function tray(order) {
    return `<section class="panel shop-tray"><div class="shop-tray-head"><h2>你的托盘</h2><span>${run.tray.length} 杯</span></div>
      ${trayView()}
      <p id="shop-feedback" class="shop-feedback${run.error ? ' shop-error' : ''}" role="status" tabindex="-1">${escape(run.feedback)}</p>
      ${control(order.change && run.phase==='order' ? '核对初单' : '核对订单','check',{kind:'primary',disabled:!run.tray.length || run.editing!==null})}
    </section>`;
  }

  function recap(order) {
    return `<section class="panel shop-recap"><h2 id="shop-focus" tabindex="-1">配对了，用英语确认一遍</h2>
      <p class="shop-ready">${escape(summarize(run.tray))}</p>
      <p class="shop-line" lang="en">${escape(order.confirm)}</p><p>${escape(order.confirmZh)}</p>
      <div class="controls" data-disable-during-take>${speech(order,'confirm','听店员确认')}${speech(order,'confirm','慢速跟读',true)}</div>
      ${recorder('录下我的确认',20)}
      ${control(run.index+1===shifts[run.shift].orders.length ? '读完了，看本班结果' : '读完了，接下一单','next',
        {kind:'primary',attributes:'data-disable-during-take'})}</section>`;
  }

  function orderView(shift) {
    const order = shift.orders[run.index];
    return `<div class="shop-round-head"><div>${control('返回班次','map',{kind:'link'})}<h2>${escape(shift.title)}</h2></div>
      <p>第 ${run.index+1} / ${shift.orders.length} 单</p></div>
      ${run.phase==='confirm' ? recap(order) : `<div class="shop-station">${ticket(order)}${prep(shift)}${tray(order)}</div>`}`;
  }

  function result(shift) {
    const next = shifts[run.shift+1];
    return `<section class="panel shop-recap"><h2 id="shop-focus" tabindex="-1">${escape(shift.title)}已完成</h2>
      <p>配对 ${shift.orders.length} 单，其中 ${run.firstPass} 单一次配对。${next ? `已解锁「${escape(next.title)}」。` : '三个班次都完成了。'}</p>
      <ul class="shop-recap-list">${shift.orders.map(order=>`<li><div><strong lang="en">${escape(order.confirm)}</strong>
        <span>${escape(order.confirmZh)}</span></div>${speech(order,'confirm','听示范 · '+order.confirmZh)}</li>`).join('')}</ul>
      <div class="controls">${next ? control('开始下一班','start',{kind:'primary',value:run.shift+1}) : ''}
        ${control('返回班次','map',{kind:next ? 'secondary' : 'primary'})}<a class="secondary" href="#daily">打开今日复练</a></div>
    </section>`;
  }

  function view() {
    const content = !run ? mapView() : run.phase==='finished' ? result(shifts[run.shift]) : orderView(shifts[run.shift]);
    return `<div class="shop-page"><div class="shop-heading"><h1>小店接单</h1>
      <p>已完成 ${best.filter(score=>score!==null).length} / ${shifts.length} 班</p></div>${content}</div>`;
  }

  function refresh(focus, clear=false) {
    if (clear) clearMedia();
    render();
    if (focus) document.querySelector(focus)?.focus();
  }

  function resetOrder(index) {
    Object.assign(run,{index,phase:'order',tray:[],editing:null,drink:'',temperature:'',sugar:'regular',
      hint:false,feedback:'',error:false,missed:new Set()});
    refresh('#shop-focus',true);
  }

  function start(index) {
    if (!shifts[index] || !isUnlocked(index)) return;
    run = {shift:index,firstPass:0};
    resetOrder(0);
  }

  function edit(index) {
    if (run.editing!==null || !run.tray[index]) return;
    const [drink,temperature='',sugar='regular'] = run.tray[index];
    Object.assign(run,{editing:index,drink,temperature,sugar});
    refresh(`[data-shop-action="drink"][data-shop-value="${drink}"]`);
  }

  function place(shift) {
    if (!canPlace(shift)) return;
    const cup = [run.drink];
    if (shift.temperature) cup.push(run.temperature);
    if (shift.sugar && run.drink!=='water') cup.push(run.sugar);
    if (run.editing===null) run.tray.push(cup);
    else run.tray[run.editing] = cup;
    run.editing = null;
    run.feedback = `托盘上有 ${run.tray.length} 杯。`;
    run.error = false;
    refresh(run.tray.length===maxCups ? '[data-shop-action="check"]' : '[data-shop-action="place"]');
  }

  function sameCups(a,b,parts=3) {
    const keys = cups=>cups.map(cup=>cup.slice(0,parts).join('|')).sort();
    const wanted = keys(b);
    return a.length===b.length && keys(a).every((key,index)=>key===wanted[index]);
  }

  function mismatch(expected) {
    if (run.tray.length!==expected.length) return '杯数对不上。再听一次，数一数顾客一共要几杯。';
    if (!sameCups(run.tray,expected,1)) return '饮品有一杯选错了。重听饮品名，再和托盘上的图对照。';
    if (!sameCups(run.tray,expected,2)) return '冷热对不上。重听 hot 和 iced，看看它们分别说的是哪一杯。';
    return '糖量对不上。重听 less sugar 和 no sugar，确认要改哪一杯。';
  }

  function check(order) {
    if (!run.tray.length || run.editing!==null) return;
    const changing = run.phase==='change';
    const expected = changing ? order.change.cups : order.cups;
    if (!sameCups(run.tray,expected)) {
      run.feedback = mismatch(expected);
      run.error = true;
      if (!run.missed.has(run.phase)) {
        run.missed.add(run.phase);
        onMiss(order.id+(changing ? '-change' : ''));
      }
      refresh('#shop-feedback');
      return;
    }
    if (!changing && order.change) {
      Object.assign(run,{phase:'change',hint:false,error:false,feedback:''});
      refresh('#shop-focus',true);
      play(clip(order,'change'),document.querySelector('[aria-label="听改单"]'),order.change.en);
      return;
    }
    if (!run.missed.size) run.firstPass++;
    run.phase = 'confirm';
    refresh('#shop-focus',true);
  }

  function advance(shift) {
    if (run.index+1<shift.orders.length) {
      resetOrder(run.index+1);
      return;
    }
    best = load() || best;
    best[run.shift] = Math.max(best[run.shift] ?? 0,run.firstPass);
    save();
    run.phase = 'finished';
    refresh('#shop-focus',true);
  }

  function action(button) {
    const {shopAction:action,shopValue:value} = button.dataset;
    if (action==='start') { start(Number(value)); return; }
    if (action==='map') { leave(); refresh('#shop-focus',true); return; }
    if (!run) return;
    const shift = shifts[run.shift];
    if (run.phase==='confirm') {
      if (action==='next') advance(shift);
      return;
    }
    if (run.phase==='finished') return;
    switch (action) {
      case 'hint':
        run.hint = !run.hint;
        refresh('[data-shop-action="hint"]');
        break;
      case 'drink':
        if (!shift.menu.includes(value)) break;
        if (value!==run.drink) run.sugar = 'regular';
        run.drink = value;
        refresh(`[data-shop-action="drink"][data-shop-value="${value}"]`);
        break;
      case 'temperature': case 'sugar':
        run[action] = value;
        refresh(`[data-shop-action="${action}"][data-shop-value="${value}"]`);
        break;
      case 'place': place(shift); break;
      case 'edit': edit(Number(value)); break;
      case 'cancel':
        run.editing = null;
        refresh('[data-shop-action="edit"]');
        break;
      case 'remove':
        run.tray.splice(Number(value),1);
        run.feedback = `托盘上有 ${run.tray.length} 杯。`;
        run.error = false;
        refresh('[data-shop-action="remove"]');
        break;
      case 'check': check(shift.orders[run.index]); break;
    }
  }

  function reviewExercise(id, shuffle) {
    const {shift,order,changed} = reviewOrders.get(id);
    const request = changed ? order.change : order;
    const [first,...rest] = request.cups;
    const alternatives = shift.menu.filter(drink=>drink!==first[0]);
    const differentDrink = [alternatives[0], ...first.slice(1,alternatives[0]==='water' ? 2 : 3)];
    const differentSetting = shift.sugar && first.length===3 ? [first[0],first[1],first[2]==='none' ? 'regular' : 'none'] :
      shift.temperature ? [first[0],first[1]==='hot' ? 'iced' : 'hot',...first.slice(2)] : [alternatives[1]];
    return {
      title:'重听订单，选对托盘', prompt:changed ? '先听初单，再听顾客临时改了什么。' : '听顾客要什么，再选出配好的饮品。',
      questionAudio:speech(order,'order','听顾客点单')+(changed ? speech(order,'change','听改单') : ''),
      options:shuffle([first,differentDrink,differentSetting].map((cup,index)=>({id:String(index),label:escape(summarize([cup,...rest]))}))),
      correct:'0', answer:summarize(request.cups), explanation:(changed ? `${order.zh} ` : '')+request.zh+' '+request.cue,
      solutionAudio:order.change&&!changed ? speech(order,'order','重听初单') : speech(order,'confirm','听店员确认'),
    };
  }

  function leave() {
    run = null;
    best = load() || best;
  }

  return {entry,view,action,leave,reviewExercise,hasOrder:id=>reviewOrders.has(id)};
};
