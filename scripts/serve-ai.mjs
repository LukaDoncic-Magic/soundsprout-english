import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile, stat} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const providers = new Map(JSON.parse(await readFile(new URL('../dist/ai-services.json', import.meta.url)))
  .map(provider => [provider.id,provider]));
const audioTypes = new Map([
  ['audio/webm','webm'], ['audio/mp4','m4a'], ['audio/ogg','ogg'], ['audio/wav','wav'], ['audio/mpeg','mp3'],
]);
const audioLimit = 2 * 1024 * 1024;
const requestLimit = 3 * 1024 * 1024;
const responseLimit = 256 * 1024;
const contentTypes = {
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml',
  '.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp',
  '.mp3':'audio/mpeg','.wav':'audio/wav','.flac':'audio/flac','.ico':'image/x-icon',
};

class RequestError extends Error {
  constructor(status) {
    super('AI request failed');
    this.status = status;
  }
}

async function readRequest(stream) {
  const chunks = [];
  let length = 0;
  for await (const chunk of stream) {
    length += chunk.length;
    if (length > requestLimit) throw new RequestError(413);
    chunks.push(chunk);
  }
  try {return JSON.parse(Buffer.concat(chunks).toString('utf8'));}
  catch {throw new RequestError(400);}
}

function customTarget(input) {
  if (input.operation !== 'chat' || typeof input.endpoint !== 'string' || input.endpoint.length > 600 ||
    !/^https:\/\//i.test(input.endpoint) || /[\x00-\x20\x7f\\?#]/.test(input.endpoint)) throw new RequestError(400);
  let url;
  try {url = new URL(input.endpoint);}
  catch {throw new RequestError(400);}
  if (!url.hostname || url.username || url.password || url.port === '0' ||
    !url.pathname.endsWith('/chat/completions')) throw new RequestError(400);
  if (!['bearer','x-api-key','api-key'].includes(input.auth)) throw new RequestError(400);
  return url.href;
}

function prepare(input) {
  const provider = providers.get(input?.provider);
  if (!provider || typeof input.key !== 'string' || !/^[!-~]{1,512}$/.test(input.key)) throw new RequestError(400);
  const custom = provider.id === 'custom';
  const url = custom ? customTarget(input) : provider.url;
  const headers = new Headers({Accept:'application/json'});
  if (provider.protocol === 'anthropic') {
    headers.set('x-api-key',input.key);
    headers.set('anthropic-version','2023-06-01');
  } else if (custom && input.auth !== 'bearer') {
    headers.set(input.auth,input.key);
  } else {
    headers.set('Authorization','Bearer '+input.key);
  }

  if (input.operation === 'transcribe' && provider.transcription) {
    const extension = audioTypes.get(input.mime);
    if (!extension || typeof input.audio !== 'string' || !/^[A-Za-z\d+/]+={0,2}$/.test(input.audio)) throw new RequestError(400);
    const bytes = Buffer.from(input.audio,'base64');
    if (!bytes.length || bytes.length > audioLimit) throw new RequestError(413);
    const data = new FormData();
    data.set('model','gpt-4o-mini-transcribe');
    data.set('language','en');
    data.set('file',new Blob([bytes],{type:input.mime}),'reply.'+extension);
    return {url:provider.transcription,headers,body:data};
  }

  if (input.operation !== 'chat' || !input.payload || typeof input.payload !== 'object' || Array.isArray(input.payload)) {
    throw new RequestError(400);
  }
  const body = JSON.stringify(input.payload);
  if (Buffer.byteLength(body) > 32 * 1024) throw new RequestError(413);
  headers.set('Content-Type','application/json');
  return {url,headers,body};
}

export async function upstream(input, fetchImpl=fetch) {
  const {url,headers,body} = prepare(input);
  const response = await fetchImpl(url,{method:'POST',headers,body,redirect:'error',signal:AbortSignal.timeout(35000)});
  if (!response.ok) {
    await response.body?.cancel().catch(()=>{});
    return {status:response.status,body:''};
  }
  const chunks = [];
  let length = 0;
  if (response.body) {
    for await (const chunk of response.body) {
      length += chunk.length;
      if (length > responseLimit) throw new RequestError(502);
      chunks.push(chunk);
    }
  }
  return {status:response.status,body:Buffer.concat(chunks).toString('utf8')};
}

function json(response,status,body) {
  response.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  response.end(JSON.stringify(body));
}

export function localServer(port, requestAi=upstream) {
  const host = `127.0.0.1:${port}`;
  const origin = 'http://'+host;
  return createServer(async (request,response) => {
    response.setHeader('X-Content-Type-Options','nosniff');
    if (request.headers.host !== host) {json(response,403,{error:'host'});return;}
    try {
      const url = new URL(request.url,origin);
      if (url.origin !== origin) {json(response,403,{error:'origin'});return;}
      if (url.pathname === '/api/speaking-ai') {
        if (request.method !== 'POST') {json(response,405,{error:'method'});return;}
        if (request.headers.origin !== origin) {json(response,403,{error:'origin'});return;}
        if (!request.headers['content-type']?.startsWith('application/json')) {json(response,415,{error:'content-type'});return;}
        const input = await readRequest(request);
        json(response,200,await requestAi(input));
        return;
      }
      if (request.method !== 'GET' && request.method !== 'HEAD') {json(response,405,{error:'method'});return;}
      const relative = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
      const path = resolve(root,'.'+relative);
      const mime = contentTypes[extname(path)];
      const asset = mime && path.startsWith(resolve(root)+sep) ? await stat(path).catch(()=>null) : null;
      if (!asset?.isFile()) {json(response,404,{error:'missing'});return;}
      response.writeHead(200,{
        'Content-Type':mime,'Content-Length':asset.size,
        'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' blob:; img-src 'self' data: blob:; media-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
      });
      if (request.method === 'HEAD') response.end();
      else createReadStream(path).pipe(response);
    } catch (error) {
      if (!response.headersSent) json(response,200,{status:error instanceof RequestError ? error.status : 502,body:''});
      else response.destroy();
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] || 8787);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Choose a port between 1024 and 65535.');
  localServer(port).listen(port,'127.0.0.1',()=>console.log(`声芽英语 · http://127.0.0.1:${port}`));
}
