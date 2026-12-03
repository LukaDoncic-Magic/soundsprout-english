'use strict';

window.createPracticeLabStore = function createPracticeLabStore(wordIds, modes, notify) {
  const key = 'soundsprout.zh.practice-lab.v1';
  const millisecondsPerDay = 86400000;
  const modeIds = new Set(modes);
  const words = new Set(wordIds);
  let cache = {saved:{}, days:{}, goal:3};

  function dayNumber(date=new Date()) {
    return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/millisecondsPerDay;
  }

  function state() {
    try {
      const raw = JSON.parse(localStorage.getItem(key));
      if (!raw || typeof raw!=='object') return cache;
      const saved = Object.fromEntries(Object.entries(raw.saved||{}).filter(([id,value])=>words.has(id)&&(value===0||value===1)));
      const days = {};
      for (const [day,items] of Object.entries(raw.days||{})) {
        if (!/^\d{1,8}$/.test(day) || !items || typeof items!=='object') continue;
        const valid = Object.entries(items).filter(([id,n])=>modeIds.has(id)&&Number.isSafeInteger(n)&&n>0&&n<=10000);
        if (valid.length) days[day]=Object.fromEntries(valid);
      }
      return {saved,days,goal:[3,5,7].includes(raw.goal)?raw.goal:3};
    } catch { return cache; }
  }

  function update(change) {
    cache = state();
    change(cache);
    try { localStorage.setItem(key,JSON.stringify(cache)); }
    catch { notify('当前浏览器无法保存专项训练记录。'); }
  }

  function finish(mode) {
    if (!modeIds.has(mode)) return;
    update(data=>{
      const items = data.days[dayNumber()] ||= {};
      items[mode] = Math.min((items[mode]||0)+1,10000);
    });
  }

  function saveWord(id, operation) {
    if (!words.has(id)) return;
    update(({saved})=>{
      if (operation==='remove') delete saved[id];
      else if (operation==='known' && Object.hasOwn(saved,id)) saved[id]=1-saved[id];
      else if (operation==='add' && !Object.hasOwn(saved,id)) saved[id]=0;
    });
  }

  function goal(days) {
    if ([3,5,7].includes(days)) update(data=>{ data.goal=days; });
  }

  function week() {
    const data = state();
    const today = dayNumber();
    const formatter = new Intl.DateTimeFormat('zh-CN',{month:'numeric',day:'numeric',timeZone:'UTC'});
    const totals = {};
    const days = Array.from({length:7},(_,index)=>{
      const date = today-6+index;
      const items = Object.entries(data.days[date]||{});
      let count = 0;
      for (const [mode,n] of items) { count+=n; totals[mode]=(totals[mode]||0)+n; }
      return {label:formatter.format(date*millisecondsPerDay), count, today:date===today};
    });
    return {goal:data.goal, days, totals, active:days.filter(day=>day.count>0).length};
  }

  return {state,finish,saveWord,goal,week};
};
