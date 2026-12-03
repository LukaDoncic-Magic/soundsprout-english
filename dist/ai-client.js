'use strict';

window.createAiClient = function createAiClient(resource) {
  let providers;

  function list() {
    providers ||= fetch(resource('ai-services.json')).then(response=>{
      if (!response.ok) throw new Error('provider configuration');
      return response.json();
    }).catch(error=>{providers=null;throw error;});
    return providers;
  }

  function gatewayEndpoint(value) {
    const text = typeof value==='string' ? value.trim() : '';
    if (text.length>600 || !/^https:\/\//i.test(text) || /[\x00-\x20\x7f\\?#]/.test(text)) return '';
    try {
      const url = new URL(text);
      if (!url.hostname || url.username || url.password || url.port==='0') return '';
      const base = url.pathname.replace(/\/+$/,'') || '/v1';
      url.pathname = base.endsWith('/chat/completions') ? base : base+'/chat/completions';
      return url.href.length<=600 ? url.href : '';
    } catch {
      return '';
    }
  }

  function transport() {
    const invoke = window.__TAURI__?.core?.invoke;
    if (typeof invoke==='function') return (input)=>invoke('ai_request',{input});
    const android = window.Capacitor?.Plugins?.SproutAi;
    if (typeof android?.request==='function') return (input)=>android.request(input);
    if (location.protocol==='http:' && location.hostname==='127.0.0.1') {
      return async (input,signal)=>{
        const response = await fetch('/api/speaking-ai',{
          method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),
          credentials:'same-origin',redirect:'error',cache:'no-store',signal,
        });
        if ([404,405,501].includes(response.status)) throw new AiFailure(0);
        if (!response.ok) throw new AiFailure(response.status);
        return response.json().catch(()=>{throw new AiFailure(0);});
      };
    }
    return null;
  }

  class AiFailure extends Error {
    constructor(status) {
      super('AI request failed');
      this.status = status;
    }
  }

  async function execute(config, operation, fields, signal) {
    const request = transport();
    if (!request) throw new AiFailure(0);
    const abort = new AbortController();
    let timedOut = false;
    const onAbort = ()=>abort.abort();
    signal?.addEventListener('abort',onAbort,{once:true});
    if (signal?.aborted) abort.abort();
    const timer = setTimeout(()=>{timedOut=true;abort.abort();},40000);
    try {
      if (abort.signal.aborted) throw new AiFailure(-1);
      const cancelled = new Promise((_,reject)=>abort.signal.addEventListener('abort',()=>{
        reject(new AiFailure(timedOut ? 504 : -1));
      },{once:true}));
      const reply = await Promise.race([request({
        provider:config.provider.id,key:config.key,operation,...fields,
        ...(config.provider.id==='custom' ? {endpoint:config.endpoint,auth:config.auth} : {}),
      },abort.signal),cancelled]);
      if (!Number.isInteger(reply?.status)) throw new AiFailure(502);
      if (reply.status<200 || reply.status>=300) throw new AiFailure(reply.status);
      return JSON.parse(reply.body);
    } catch (error) {
      if (error instanceof AiFailure) throw error;
      throw new AiFailure(502);
    } finally {
      signal?.removeEventListener('abort',onAbort);
      clearTimeout(timer);
    }
  }

  async function complete(config, system, turns, signal, budget=650) {
    const {provider,model} = config;
    const anthropic = provider.protocol==='anthropic';
    const payload = {
      ...provider.options,model,stream:false,
      [provider.tokenField || 'max_tokens']:budget,
      messages:anthropic ? turns : [{role:'system',content:system},...turns],
    };
    if (anthropic) payload.system = system;
    const data = await execute(config,'chat',{payload},signal);
    const content = anthropic ? data.content : data.choices?.[0]?.message?.content;
    const text = Array.isArray(content) ? content.filter(part=>part.type==='text').map(part=>part.text).join('\n') : content;
    if (typeof text!=='string' || !text.trim()) throw new AiFailure(422);
    return text.trim();
  }

  async function transcribe(config,blob,signal) {
    if (!blob?.size) throw new AiFailure(422);
    if (blob.size>2*1024*1024) throw new AiFailure(413);
    const mime = blob.type.split(';')[0];
    if (!['audio/webm','audio/mp4','audio/ogg','audio/wav','audio/mpeg'].includes(mime)) throw new AiFailure(415);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';
    for (let index=0;index<bytes.length;index+=8192) {
      binary += String.fromCharCode(...bytes.subarray(index,index+8192));
    }
    const data = await execute(config,'transcribe',{mime,audio:btoa(binary)},signal);
    if (typeof data.text!=='string' || !data.text.trim()) throw new AiFailure(422);
    return data.text.trim();
  }

  return {list,transport,complete,transcribe,gatewayEndpoint};
};
