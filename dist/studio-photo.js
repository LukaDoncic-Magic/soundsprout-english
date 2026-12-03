'use strict';

window.createStudioPhoto = function createStudioPhoto(api) {
  const {escape,button,resource,focus,render,clearMedia,speak,recorder,notify} = api;
  const storage = 'soundsprout.zh.studio.photos.v1';
  const model = window.STUDIO_DATA.photoWords;
  const sample = {
    id:'harbor',title:'小羊坐渡船',image:'art/harbor.jpg',
    points:[[60,34],[70,73],[34,91]].map(([x,y],index)=>{
      const [en,zh,line] = model[index+6];
      return {x,y,en,zh,line};
    }),
  };
  let boards = load();
  let draft = null, entry = null, editing = -1, run = null, message = '', ticket = 0;
  const empty = () => ({x:50,y:50,en:'',zh:'',line:''});

  function load() {
    try {
      const value = JSON.parse(localStorage.getItem(storage));
      if (Array.isArray(value)) return value.filter(board=>typeof board?.id==='string' && typeof board.title==='string' &&
        /^data:image\/jpeg;base64,[A-Za-z\d+/=]+$/.test(board.image || '') && Array.isArray(board.points) &&
        board.points.length>=2 && board.points.every(point=>[point.en,point.zh,point.line].every(item=>typeof item==='string') &&
          [point.x,point.y].every(n=>Number.isFinite(n)&&n>=0&&n<=100)));
    } catch {}
    return [];
  }

  function store(next) {
    try {
      localStorage.setItem(storage,JSON.stringify(next));
      boards = next;
      return true;
    } catch {
      message = '设备空间不足，关卡仍在编辑页。可以换一张小一点的照片，或继续试玩。';
      return false;
    }
  }

  function boardById(id) {
    return id === sample.id ? sample : boards.find(board=>board.id===id);
  }

  function gameImage(board,interactive,active) {
    return `<div class="studio-photo-map">
      <img src="${escape(resource(board.image))}" alt="${escape(board.title || '正在标记物品的照片')}" ${interactive ? 'data-studio-photo-image' : ''}>
      ${board.points.map((point,index)=>{
        const position = `style="--x:${point.x}%;--y:${point.y}%"`;
        const name = interactive ? `编辑 ${point.zh}` : `第 ${index+1} 个物品位置`;
        const attrs = `${position} aria-label="${escape(name)}" ${index===active ? 'aria-current="true"' : ''}`;
        if (!interactive && run?.phase !== 'listen') {
          return index===active ? `<span class="studio-pin active" ${position} aria-hidden="true">${index+1}</span>` : '';
        }
        return button(index+1,interactive ? 'photo-edit-point' : 'photo-guess',index,'studio-pin'+(index===active?' active':''),attrs);
      }).join('')}
      ${interactive && entry ? `<span class="studio-pin draft" style="--x:${entry.x}%;--y:${entry.y}%" aria-hidden="true">＋</span>` : ''}
    </div>`;
  }

  function editor() {
    return `<section class="panel studio-panel">
      <div class="sectionHead"><h2 id="studio-focus" tabindex="-1">${escape(draft.title || '制作照片关卡')}</h2>${button('返回关卡','photo-close','','link')}</div>
      <label class="studio-file">选择一张照片<input type="file" data-studio-file="photo" accept="image/jpeg,image/png,image/webp"></label>
      <p class="sub">${draft.image ? '点照片上的物品，也可以调整横向和纵向位置。至少加两个物品。' : '用一张你熟悉的照片，找出想学的物品。支持 JPG、PNG 和 WebP。'}</p>
      ${draft.image ? gameImage(draft,true,-1) : ''}
      <p id="photo-status" class="studio-msg" role="status">${escape(message)}</p>
      ${draft.image ? `<form id="studio-photo-point">
        <div class="studio-field-grid">
          <label>横向位置（%）<input class="field" name="x" type="number" min="2" max="98" required value="${entry.x}"></label>
          <label>纵向位置（%）<input class="field" name="y" type="number" min="2" max="98" required value="${entry.y}"></label>
          <label>英文单词<input class="field" name="en" maxlength="45" lang="en" required value="${escape(entry.en)}" placeholder="keys" list="studio-known-objects"></label>
          <label>中文联想<input class="field" name="zh" maxlength="45" required value="${escape(entry.zh)}" placeholder="钥匙"></label>
        </div>
        <datalist id="studio-known-objects">${model.map(([en,zh])=>`<option value="${en}">${zh}</option>`).join('')}</datalist>
        <label>开口示范句<input class="field" name="line" maxlength="140" lang="en" value="${escape(entry.line)}" placeholder="My keys are on the desk."></label>
        <div class="controls"><button type="submit" class="primary">${editing<0 ? '添加物品' : '更新物品'}</button>
          ${editing>=0 ? button('移除物品','photo-remove-point',editing,'secondary')+button('标下一个','photo-new-point','','link') : ''}</div>
      </form>
      <ul class="studio-tags" aria-label="已标记物品">${draft.points.map((point,index)=>
        `<li>${button(`${index+1} · ${point.zh}`,'photo-edit-point',index,'pill')}</li>`).join('')}</ul>
      <div class="studio-save-row"><label>关卡名称<input class="field" id="studio-photo-title" maxlength="40" value="${escape(draft.title)}" placeholder="我的书桌"></label>
        ${button('保存关卡','photo-save','','secondary',draft.points.length<2 ? 'disabled' : '')}
        ${button('先试玩','photo-preview','','secondary',draft.points.length<2 ? 'disabled' : '')}</div>` : ''}
      </section>`;
  }

  function game() {
    const {board,phase,index,order} = run;
    if (phase === 'done') return `<section class="panel studio-panel">
      <h2 id="studio-focus" tabindex="-1">这张照片练完了</h2><p>听音点了 ${order.length} 个物品，也用它们说了 ${order.length} 个整句。</p>
      <div class="controls">${button('再玩一次','photo-restart','','primary')}${button(draft ? '回到编辑' : '返回关卡','photo-end')}</div></section>`;
    const selected=order[index], point=board.points[selected], listening=phase==='listen';
    const correct = run.correct;
    return `<section class="panel studio-panel">
      <div class="sectionHead"><h2 id="studio-focus" tabindex="-1">${listening ? '听词点物' : '指物说整句'}</h2>
        <span class="sub">${index+1} / ${order.length} · ${listening ? '第一轮' : '第二轮'}</span></div>
      <div class="controls">${listening ? button('听目标词','photo-audio','','primary') : ''}
        ${listening && !correct ? button(run.reveal ? '收起文字' : '看文字提示','photo-reveal','','link') : ''}</div>
      ${listening && (correct || run.reveal) ? `<p class="studio-phrase"><b lang="en">${escape(point.en)}</b> · ${escape(point.zh)}</p>` : ''}
      ${gameImage(board,false,listening ? (correct ? selected : -1) : selected)}
      ${!listening ? `<p>看看标记的位置，试着用「${escape(point.zh)}」说一句英文。</p>
        ${recorder('录下我的整句',20)}${run.reveal ? `<p class="studio-phrase" lang="en">${escape(point.line)}</p><div class="controls">
          ${button('听示范句','photo-audio','','soft')}</div>` : `<div class="controls">${button('我说完了，看示范','photo-reveal','','secondary')}</div>`}` : ''}
      <p id="photo-status" class="studio-msg" role="status" tabindex="-1">${escape(message)}</p>
      <div class="controls">${(listening ? correct : run.reveal) ? button('继续','photo-next','','primary','data-disable-during-take') : ''}
        ${button(draft ? '回到编辑' : '返回关卡','photo-end','','link','data-disable-during-take')}</div>
      </section>`;
  }

  function view() {
    if (run) return game();
    if (draft) return editor();
    return `<section class="studio-board-list">${[sample,...boards].map(board=>`<article class="panel studio-photo-card">
        <img src="${escape(resource(board.image))}" alt=""><div><h2>${escape(board.title)}</h2>
        <p class="sub">${board.points.length} 个物品${board.id===sample.id ? ' · 示例' : ''}</p>
        <div class="controls">${button('开始挑战','photo-start',board.id,'primary')}
          ${board.id!==sample.id ? button('编辑','photo-edit',board.id,'secondary')+button('删除','photo-delete',board.id,'link') : ''}</div></div>
        </article>`).join('')}</section>
      <div class="controls">${button('用我的照片做一关','photo-new','','primary')}</div>`;
  }

  function retainEntry() {
    const form = document.querySelector('#studio-photo-point');
    if (!form) return;
    const data = new FormData(form);
    for (const field of ['en','zh','line']) entry[field] = String(data.get(field)||'').trim();
    for (const field of ['x','y']) {
      const value = Number(data.get(field));
      if (Number.isFinite(value)) entry[field] = Math.min(98,Math.max(2,value));
    }
    draft.title = document.querySelector('#studio-photo-title')?.value.trim() || draft.title;
  }

  function pointAt(image,event) {
    if (!draft || run) return;
    retainEntry();
    const rect = image.getBoundingClientRect();
    entry.x = Math.round(Math.min(98,Math.max(2,100*(event.clientX-rect.x)/rect.width)));
    entry.y = Math.round(Math.min(98,Math.max(2,100*(event.clientY-rect.y)/rect.height)));
    focus('#studio-photo-point input[name=en]');
  }

  async function importPhoto(file) {
    if (!draft || !file) return;
    const current = ++ticket;
    retainEntry();
    const url = URL.createObjectURL(file);
    try {
      const photo = new Image();
      photo.src = url;
      await photo.decode();
      if (current!==ticket || !draft) return;
      const scale = Math.min(1,1000/Math.max(photo.naturalWidth,photo.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1,Math.round(photo.naturalWidth*scale));
      canvas.height = Math.max(1,Math.round(photo.naturalHeight*scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#fff';
      context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(photo,0,0,canvas.width,canvas.height);
      draft.image = canvas.toDataURL('image/jpeg',.8);
      draft.points = [];
      draft.title ||= file.name.replace(/\.[^.]*$/,'').slice(0,40);
      entry = empty(); editing = -1;
      message = '照片已加载，可以点图标记物品。';
    } catch {
      if (current===ticket) message = '照片无法打开，请试试 JPG、PNG 或 WebP 文件。';
    } finally {
      URL.revokeObjectURL(url);
    }
    if (current===ticket) focus('#photo-status');
  }

  function submit() {
    retainEntry();
    if (!/[a-z]/i.test(entry.en) || !entry.zh) {
      message = '写一个英文物品名和对应的中文提示。';
      focus('#photo-status');
      return;
    }
    if (draft.points.some((point,index)=>index!==editing && point.en.toLowerCase()===entry.en.toLowerCase())) {
      message = '每关只能有一个同名物品。可以用 blue cup 和 red cup 区分。';
      focus('#photo-status');
      return;
    }
    if (draft.points.length>=12 && editing<0) {
      message = '这张照片已经有 12 个物品。可以另做一张关卡。';
      focus('#photo-status');
      return;
    }
    const known = model.find(item=>item[0].toLowerCase()===entry.en.toLowerCase());
    const item = {...entry,line:entry.line || known?.[2] || `Look at ${/^(a |an |the |my )/i.test(entry.en) ? entry.en : 'the '+entry.en}.`};
    if (editing<0) draft.points.push(item);
    else draft.points[editing] = item;
    message = `已标记 ${item.zh}。`;
    entry = empty();editing = -1;
    focus('#photo-status');
  }

  function start(board) {
    const order = board.points.map((_,index)=>index);
    for (let i=order.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    run = {board,order,phase:'listen',index:0,reveal:false,correct:false};
  }

  function action(command,value,control) {
    const board = boardById(value);
    if (command === 'photo-new' || command === 'photo-edit') {
      draft = board ? structuredClone(board) : {id:'photo-'+Date.now(),title:'',image:'',points:[]};
      entry = empty();editing = -1;message = '';
    } else if (command === 'photo-close') {
      draft = null;++ticket;
    } else if (command === 'photo-delete' && board && board!==sample) {
      if (!window.confirm(`删除「${board.title}」？`)) return;
      if (!store(boards.filter(item=>item!==board))) notify(message);
    } else if (command === 'photo-edit-point' && draft?.points[Number(value)]) {
      retainEntry();
      editing = Number(value);entry = {...draft.points[editing]};message = '';
      focus('#studio-photo-point input[name=en]');
      return;
    } else if (command === 'photo-remove-point' && editing>=0) {
      retainEntry();
      draft.points.splice(editing,1);
      entry = empty();editing = -1;message = '已移除该标记。';
    } else if (command === 'photo-new-point' && draft) {
      retainEntry();entry = empty();editing = -1;
    } else if (command === 'photo-save' && draft?.points.length>=2) {
      retainEntry();
      draft.title ||= '我的照片';
      if (store([...boards.filter(item=>item.id!==draft.id),draft])) {
        draft = null;notify('照片关卡已保存在这台设备。');
      }
    } else if (command === 'photo-start' && board) {
      message = '';start(board);
    } else if (command === 'photo-preview' && draft?.points.length>=2) {
      retainEntry();message = '';start(draft);
    } else if (command === 'photo-end') {
      run = null;message = '';
    } else if (command === 'photo-restart' && run) {
      message = '';start(run.board);
    } else if (run) {
      const index = run.order[run.index];
      const target = run.board.points[index];
      if (command === 'photo-audio' && target) {
        speak(run.phase==='listen' ? target.en : target.line,control);
        return;
      }
      if (command === 'photo-guess' && run.phase==='listen' && !run.correct) {
        run.correct = Number(value)===index;
        message = run.correct ? '找对了。' : '还没对上，重听一次，再点图片。';
        focus('#photo-status',false);
        return;
      }
      if (command === 'photo-reveal' && run.phase!=='done') {
        run.reveal = !run.reveal;
        focus('[data-studio-action="photo-reveal"],[data-studio-action="photo-next"]',false);
        return;
      }
      if (command !== 'photo-next' || !(run.phase==='listen' ? run.correct : run.reveal)) return;
      message = '';
      run.reveal = false;
      run.correct = false;
      if (++run.index === run.order.length) {
        run.index = 0;
        run.phase = run.phase==='listen' ? 'speak' : 'done';
      }
    } else {
      return;
    }
    focus(message && draft && !run ? '#photo-status' : '#studio-focus');
  }

  function leave() {
    ++ticket;
    draft = null;entry = null;editing = -1;run = null;message = '';
  }

  return {view,action,submit,importPhoto,pointAt,leave};
};
