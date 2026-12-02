import assert from 'node:assert/strict';
import { once } from 'node:events';

const endpoint = 'http://127.0.0.1:9561/json/list';
let page;
for (let attempt = 0; !page && attempt < 50; attempt++) {
  try {
    const pages = await fetch(endpoint).then(response => response.json());
    page = pages.find(target => target.type === 'page' && target.url.startsWith('https://tauri.localhost/'));
  } catch {
    // WebView2 may still be starting.
  }
  if (!page) await new Promise(resolve => setTimeout(resolve, 300));
}
assert(page, 'The Windows WebView2 app did not load');

const client = new WebSocket(page.webSocketDebuggerUrl);
try {
  await once(client, 'open');
  const measured = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('The Windows app did not complete the media check')), 12000);
    client.addEventListener('message', (event) => {
      const message = JSON.parse(event.data);
      if (message.id !== 1) return;
      clearTimeout(timer);
      if (message.error || message.result?.exceptionDetails) {
        reject(new Error(JSON.stringify(message.error || message.result.exceptionDetails)));
      } else {
        resolve(message.result.result.value);
      }
    });
    client.send(JSON.stringify({
      id: 1,
      method: 'Runtime.evaluate',
      params: {
        expression: `(async () => {
          if (document.readyState!=='complete') await new Promise(resolve=>window.addEventListener('load',resolve,{once:true}));
          const player = new Audio('phrases/seek-room/look-under-chair.flac');
          player.muted = true;
          await player.play();
          await new Promise(resolve=>setTimeout(resolve,180));
          const playback = player.currentTime>0;
          player.pause();
          const context = new AudioContext();
          const oscillator = context.createOscillator();
          const input = context.createMediaStreamDestination();
          oscillator.connect(input);
          oscillator.start();
          const media = new MediaRecorder(input.stream);
          const captured = await new Promise(resolve=>{
            media.ondataavailable=event=>resolve(event.data);
            media.start();
            setTimeout(()=>media.stop(),350);
          });
          oscillator.stop();
          await context.close();
          const recordedUrl = URL.createObjectURL(captured);
          const recording = new Audio(recordedUrl);
          recording.muted = true;
          await recording.play();
          recording.pause();
          URL.revokeObjectURL(recordedUrl);
          localStorage.setItem('soundsprout.windows-test','works');
          const storage = localStorage.getItem('soundsprout.windows-test')==='works';
          localStorage.removeItem('soundsprout.windows-test');
          return {playback, capture:captured.size>0, storage, secure:isSecureContext,
            mic:typeof navigator.mediaDevices?.getUserMedia==='function',
            lessons:window.PHONICS.length+window.COURSE_LESSONS.length};
        })()`,
        returnByValue: true,
        awaitPromise: true,
        userGesture: true,
      },
    }));
  });
  assert.deepEqual(await measured, {playback:true,capture:true,storage:true,secure:true,mic:true,lessons:23});
  console.log('Windows WebView2 verified courses, offline FLAC, recorded-audio replay, and progress storage.');
} finally {
  client.close();
}
