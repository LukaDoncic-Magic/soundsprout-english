'use strict';

window.createStudioVideo = function createStudioVideo(api) {
  const {escape,button,recorder,focus,render,clearMedia,notify,isRecording} = api;
  let database, library = null, loading = false, active = false, generation = 0;
  let source = null, media = null, url = '', cues = [], cueIndex = 0;
  let segment = null, frame = 0, hidden = false, repeat = false, message = '';

  function subtitleTime(value) {
    const chunks = value.replace(',','.').split(':').map(Number);
    const seconds = chunks.at(-1), minutes = chunks.at(-2);
    return minutes<60 && seconds<60 ? (chunks.length===3 ? chunks[0]*3600 : 0)+minutes*60+seconds : NaN;
  }

  function parse(text) {
    const stamp = '(?:\\d{2,}:)?\\d{2}:\\d{2}[.,]\\d{3}';
    const timing = new RegExp('^\\s*('+stamp+')\\s*-->\\s*('+stamp+')(?:\\s|$)');
    const entities = {'&amp;':'&','&lt;':'<','&gt;':'>','&nbsp;':' ','&quot;':'"','&#39;':"'"};
    const blocks = text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split(/\n[ \t]*\n/);
    return blocks.flatMap(block=>{
      if (/^\s*(?:NOTE|STYLE|REGION)(?:\s|$)/.test(block)) return [];
      const lines = block.split('\n');
      const index = lines.findIndex(line=>timing.test(line));
      if (index<0) return [];
      const [,from,to] = lines[index].match(timing);
      const start = subtitleTime(from), end = subtitleTime(to);
      const text = lines.slice(index+1).join(' ').replace(/<[^>]*>/g,'')
        .replace(/&(?:amp|lt|gt|nbsp|quot|#39);/g,entity=>entities[entity]).replace(/\s+/g,' ').trim();
      return Number.isFinite(start) && Number.isFinite(end) && end>start && text ? [{start,end,text}] : [];
    }).sort((a,b)=>a.start-b.start);
  }

  function openDatabase() {
    if (!database) {
      database = new Promise((resolve,reject)=>{
        const request = indexedDB.open('soundsprout-studio-media',1);
        request.onupgradeneeded = ()=>{
          const db = request.result;
          db.createObjectStore('sources');
          db.createObjectStore('clips',{keyPath:'id'});
        };
        request.onsuccess = ()=>{
          const db = request.result;
          db.onversionchange = ()=>{db.close();database=null;};
          resolve(db);
        };
        request.onerror = ()=>reject(request.error);
        request.onblocked = ()=>reject(new Error('storage blocked'));
      }).catch(error=>{database=null;throw error;});
    }
    return database;
  }

  async function transaction(stores,mode,work) {
    const db = await openDatabase();
    return new Promise((resolve,reject)=>{
      const tx = db.transaction(stores,mode);
      const request = work(tx);
      tx.oncomplete = ()=>resolve(request?.result);
      tx.onabort = ()=>reject(tx.error || new Error('storage stopped'));
    });
  }

  function time(value) {
    return `${Math.floor(value/60)}:${String(Math.floor(value%60)).padStart(2,'0')}`;
  }

  function view() {
    const cue = cues[cueIndex];
    const saved = cue && source && library?.some(item=>item.source===source.id && item.start===cue.start && item.end===cue.end && item.text===cue.text);
    return `<section class="panel studio-panel">
      <div class="studio-field-grid studio-files">
        <label>打开本地短片或音频<input type="file" data-studio-file="video" accept="video/*,audio/*,.mp4,.webm,.m4a,.mp3,.mov"></label>
        <label>打开字幕<input type="file" data-studio-file="captions" accept=".srt,.vtt,text/plain,text/vtt"></label></div>
      <p class="sub">${source ? escape(source.title) : '选择本地视频或音频，再导入同一段的 SRT 或 VTT 字幕。'}${cues.length ? ` · ${cues.length} 句` : ''}</p>
      <div id="studio-video-player" ${!source?'hidden':''}></div>
      <p id="studio-video-status" class="studio-msg" role="status" tabindex="-1">${escape(message)}</p>
      ${cue ? `<div class="studio-line">
        <div class="sectionHead"><h2 id="studio-focus" tabindex="-1">第 ${cueIndex+1} / ${cues.length} 句</h2><span class="sub">${time(cue.start)} – ${time(cue.end)}</span></div>
        <p class="studio-phrase" lang="${hidden ? 'zh-CN' : 'en'}">${hidden ? '字幕已遮住，试着用自己的声音复述。' : escape(cue.text)}</p>
        <div class="controls">
          ${button('播放这句','video-play','1','primary','data-disable-during-take')}
          ${button('慢速听','video-play','.75','soft','data-disable-during-take')}
          ${button(repeat?'循环已开启':'循环这句','video-loop','','secondary',`aria-pressed="${repeat}"`)}
          ${button(hidden?'显示字幕':'遮住字幕','video-hide','','secondary',`aria-pressed="${hidden}"`)}
          ${button(saved?'已收藏':'收藏原声台词','video-save','','secondary',saved || !source ? 'disabled' : '')}
        </div>${recorder('录下我的复述',30)}
        <div class="controls">
          ${button('上一句','video-step','-1','secondary',cueIndex ? 'data-disable-during-take' : 'disabled')}
          ${button('下一句','video-step','1','secondary',cueIndex+1<cues.length ? 'data-disable-during-take' : 'disabled')}
        </div></div>` : ''}
      </section>
      <section class="panel studio-panel"><h2>我的原声台词</h2>
      ${library?.length ? `<ul class="studio-library">${library.map(item=>`<li><div><b lang="en">${escape(item.text)}</b>
        <small>${escape(item.title)} · ${time(item.start)}</small></div><div class="controls">
          ${button('打开这句','video-open',item.id,'secondary')}${button('移除','video-remove',item.id,'link')}</div></li>`).join('')}</ul>` :
        '<p class="sub">收藏后，原片和句子时间点会保存在这台设备。</p>'}</section>`;
  }

  function status(text) {
    message = text;
    const note = document.querySelector('#studio-video-status');
    if (note) note.textContent = text;
  }

  function pause() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;segment = null;
    media?.pause();
  }

  function release() {
    pause();
    if (media) {
      media.removeAttribute('src');
      media.load();
      media.remove();
      media = null;
    }
    if (url) URL.revokeObjectURL(url);
    url = '';
  }

  function checkBoundary() {
    if (!segment || !media || media.paused) return false;
    if (media.currentTime >= segment.end-.018) {
      if (repeat) media.currentTime = segment.start;
      else {
        pause();
        status('这句已停住。可以复述或听下一句。');
        return false;
      }
    }
    return true;
  }

  function watch() {
    frame = 0;
    if (checkBoundary()) frame = requestAnimationFrame(watch);
  }

  function makeMedia() {
    const file = source.file;
    url = URL.createObjectURL(file);
    media = document.createElement(file.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg)$/i.test(source.title) ? 'audio' : 'video');
    media.controls = true;
    media.preload = 'metadata';
    media.setAttribute('playsinline','');
    media.setAttribute('aria-label','本地原声素材');
    media.src = url;
    media.addEventListener('play',()=>{
      if (isRecording()) {pause();status('先结束录音，再播放原声。');}
    });
    media.addEventListener('timeupdate',()=>{
      if (checkBoundary() && !frame) frame = requestAnimationFrame(watch);
    });
    media.addEventListener('ended',()=>{pause();status('已经到素材末尾。');});
    media.addEventListener('error',()=>{
      if (media?.error) status('此设备无法解码这个文件。可试用 MP4、WebM 或 MP3。');
    });
  }

  function mount() {
    active = true;
    if (source) {
      if (!media) makeMedia();
      const slot = document.querySelector('#studio-video-player');
      if (slot && media.parentElement!==slot) slot.append(media);
    }
    if (library || loading) return;
    loading = true;
    transaction(['clips'],'readonly',tx=>tx.objectStore('clips').getAll()).then(items=>{
      library = items;
      if (active) render();
    }).catch(()=>{
      library = [];
      if (active) status('当前环境无法读取本地台词收藏。你仍可逐句播放。');
    }).finally(()=>{loading=false;});
  }

  function cuePlay(rate) {
    const cue = cues[cueIndex];
    if (!media || !cue) {status('请先打开本地素材和字幕。');return;}
    if (isRecording()) {status('先结束录音，再播放原声。');return;}
    if (Number.isFinite(media.duration) && cue.start>=media.duration) {
      status('这句的时间超出素材长度，请核对字幕。');
      return;
    }
    clearMedia();pause();
    media.playbackRate = rate;
    media.currentTime = cue.start;
    segment = cue;
    const current = media;
    media.play().then(()=>{
      if (media!==current || segment!==cue) return;
      if (!frame) frame = requestAnimationFrame(watch);
      status('正在播放这一句。');
    }).catch(()=>{
      if (media===current && segment===cue) {pause();status('原声暂时无法播放。');}
    });
  }

  async function importFile(kind,file) {
    if (!file) return;
    const request = ++generation;
    if (kind === 'video') {
      const replaced = !!source;
      clearMedia();release();
      source = {id:globalThis.crypto?.randomUUID?.() || `media-${Date.now()}-${Math.random()}`,title:file.name,file};
      if (replaced) {cues=[];cueIndex=0;}
      hidden = false;repeat = false;
      message = cues.length ? '原声和字幕已就绪。' : '原声已加载，再打开对应的字幕。';
      focus('#studio-video-status',false);
      return;
    }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const encoding = bytes[0]===255&&bytes[1]===254 ? 'utf-16le' : bytes[0]===254&&bytes[1]===255 ? 'utf-16be' : 'utf-8';
      const loaded = parse(new TextDecoder(encoding).decode(bytes));
      if (request!==generation || !active) return;
      if (!loaded.length) throw new Error('No captions');
      clearMedia();pause();
      cues = loaded;cueIndex = 0;hidden = false;
      message = source ? `已导入 ${cues.length} 句。可以从第一句开始。` : '字幕已加载，再打开对应的本地素材。';
      focus('#studio-video-status',false);
    } catch {
      if (active && request===generation) status('没有读到有效字幕，请检查 SRT 或 VTT 的时间轴。');
    }
  }

  async function saveCue() {
    const cue = cues[cueIndex], file = source;
    if (!file || !cue) return;
    const item = {...cue,id:`${file.id}:${cue.start}:${cue.end}:${cue.text}`,source:file.id,title:file.title};
    try {
      await transaction(['clips','sources'],'readwrite',tx=>{
        tx.objectStore('sources').put(file.file,file.id);
        tx.objectStore('clips').put(item);
      });
      library = [...(library || []).filter(clip=>clip.id!==item.id),item];
      if (active) {
        message = '原声台词已收藏。';
        focus('#studio-video-status',false);
      }
    } catch {
      if (active) status('无法保存原片。设备空间可能不足。');
    }
  }

  async function openClip(item) {
    const request = ++generation;
    try {
      const file = await transaction(['sources'],'readonly',tx=>tx.objectStore('sources').get(item.source));
      if (!active || request!==generation) return;
      if (!file) {status('找不到原片，请重新导入素材。');return;}
      clearMedia();release();
      source = {id:item.source,title:item.title,file};
      cues = [item];cueIndex = 0;hidden = false;repeat = false;message = '已打开收藏的原声台词。';
      focus('#studio-focus',false);
    } catch {
      if (active && request===generation) status('无法读取收藏的原声台词。');
    }
  }

  async function removeClip(item) {
    try {
      await transaction(['clips','sources'],'readwrite',tx=>{
        const store = tx.objectStore('clips');
        store.delete(item.id);
        const others = store.getAll();
        others.onsuccess = ()=>{
          if (!others.result.some(clip=>clip.source===item.source)) tx.objectStore('sources').delete(item.source);
        };
      });
      library = library.filter(clip=>clip.id!==item.id);
      if (active) {message='已移除这句收藏。';focus('#studio-video-status',false);}
    } catch {
      if (active) status('无法移除这句收藏。');
    }
  }

  function action(command,value,control) {
    if (command === 'video-play') cuePlay(Number(value)||1);
    else if (command === 'video-step') {
      pause();clearMedia();
      cueIndex = Math.max(0,Math.min(cues.length-1,cueIndex+Number(value)));
      message = '';
      focus('#studio-focus',false);
    } else if (command === 'video-hide') {
      hidden = !hidden;
      focus('[data-studio-action="video-hide"]',false);
    } else if (command === 'video-loop') {
      repeat = !repeat;
      control.textContent = repeat ? '循环已开启' : '循环这句';
      control.setAttribute('aria-pressed',String(repeat));
    } else if (command === 'video-save') {
      control.disabled = true;
      void saveCue().finally(()=>{if (control.isConnected) control.disabled=false;});
    } else if (command === 'video-open' || command === 'video-remove') {
      const item = library?.find(clip=>clip.id===value);
      if (!item) return;
      if (command === 'video-open') void openClip(item);
      else void removeClip(item);
    }
  }

  function leave() {
    active = false;++generation;
    release();
    source = null;cues = [];cueIndex = 0;hidden = false;repeat = false;message = '';
  }

  return {view,mount,action,importFile,pause,leave};
};
