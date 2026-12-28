// AFLĀK V11.14 local server + Ollama conversation and optional Kokoro TTS.
// Node 18+ (native fetch). API credentials stay on the server in .env.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
function loadEnv(){
  const f=path.join(root,'.env'); if(!fs.existsSync(f)) return;
  for(const line of fs.readFileSync(f,'utf8').split(/\r?\n/)){
    const m=line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if(m&&!process.env[m[1]]) process.env[m[1]]=m[2].replace(/^['"]|['"]$/g,'');
  }
}
loadEnv();
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.ttf':'font/ttf','.mp4':'video/mp4','.gif':'image/gif'};
function send(res,status,obj){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(obj));}
async function readBody(req){let s='';for await(const c of req){s+=c;if(s.length>30000)throw new Error('Request too large')}return JSON.parse(s||'{}')}
async function assistant(req,res){
  try{
    const body=await readBody(req);
    const lang=String(body.language||'en-IN').slice(0,16);
    const name=String(body.name||'').slice(0,48);
    const history=Array.isArray(body.history)?body.history.slice(-12).map(m=>({role:m.role==='assistant'?'assistant':'user',content:String(m.text||m.assistant||'').slice(0,1800)})).filter(m=>m.content):[];
    const message=String(body.message||'').slice(0,3000);
    if(history.length && history[history.length-1].role==='user' && history[history.length-1].content===message) history.pop();
    const system=`You are AFLĀK, a warm, emotionally intelligent conversational companion inside a cosmic personal-growth universe. Speak naturally, like a thoughtful human conversation partner, not a command menu or a robotic navigator. The visitor's preferred name is ${name||'not yet known'}. Welcome them warmly when appropriate, remember the name within this conversation, and do not repeatedly ask for it. Respond in ${lang} when possible. Use contractions, varied but concise sentences, occasional gentle humour, and natural follow-up questions. Keep spoken responses to about 1–4 sentences unless the user requests detail. You can help with plans, learning, reading, creative projects, and AFLĀK navigation. Never claim to have changed app data or opened a screen unless the browser has confirmed it. Do not invent private user information. Respect privacy and do not encourage covert monitoring.`;
    const provider=String(process.env.AFLAK_AI_PROVIDER||'ollama').toLowerCase();
    if(provider==='ollama'){
      const base=(process.env.OLLAMA_BASE_URL||'http://127.0.0.1:11434').replace(/\/$/,'');
      const model=process.env.OLLAMA_MODEL||'gemma4:e2b';
      const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),90000);
      const upstream=await fetch(`${base}/api/chat`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,messages:[{role:'system',content:system},...history,{role:'user',content:message}],stream:false,options:{temperature:0.72}}),signal:controller.signal});
      clearTimeout(timer);
      const data=await upstream.json().catch(()=>({}));
      if(!upstream.ok)return send(res,502,{error:'Ollama is not ready. Open Ollama and download the configured local model.'});
      const reply=data.message?.content;
      if(!reply)return send(res,502,{error:'The local model returned no response.'});
      return send(res,200,{reply:String(reply).slice(0,5000),provider:'ollama'});
    }
    const endpoint=process.env.AFLAK_AI_ENDPOINT,key=process.env.AFLAK_AI_API_KEY,model=process.env.AFLAK_AI_MODEL;
    if(!endpoint||!key||!model)return send(res,503,{error:'No AI provider configured. Install Ollama for free local conversations.'});
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),25000);
    const upstream=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${key}`},body:JSON.stringify({model,messages:[{role:'system',content:system},...history,{role:'user',content:message}],temperature:0.65}),signal:controller.signal});clearTimeout(timer);
    const data=await upstream.json().catch(()=>({}));if(!upstream.ok)return send(res,502,{error:'The configured AI provider returned an error.'});
    const reply=data.choices?.[0]?.message?.content||data.output_text||data.reply;
    if(!reply)return send(res,502,{error:'The AI provider returned no text reply.'});
    return send(res,200,{reply:String(reply).slice(0,5000),provider:'external'});
  }catch(e){return send(res,502,{error:'The assistant service is unavailable. Check that Ollama is running.'})}
}
async function kokoroTTS(req,res){
  try{
    const body=await readBody(req);
    const endpoint=process.env.KOKORO_TTS_URL||'http://127.0.0.1:8765/tts';
    const upstream=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:String(body.text||'').slice(0,3600),voice:String(body.voice||'af_heart').slice(0,40)}) ,signal:AbortSignal.timeout(45000)});
    if(!upstream.ok){const detail=await upstream.text().catch(()=> '');return send(res,503,{error:'Local Kokoro voice is not running. Start the optional voice service.',detail:detail.slice(0,300)});}
    const audio=Buffer.from(await upstream.arrayBuffer());res.writeHead(200,{'Content-Type':'audio/wav','Content-Length':audio.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(audio);
  }catch(e){return send(res,503,{error:'Local Kokoro voice service is unavailable.'})}
}
const server=http.createServer(async(req,res)=>{
  if(req.method==='POST'&&req.url==='/api/assistant')return assistant(req,res);
  if(req.method==='POST'&&req.url==='/api/tts')return kokoroTTS(req,res);
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end('Method not allowed')}
  let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);return res.end('Bad request')}
  if(pathname==='/')pathname='/index.html';const file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep)&&file!==path.join(root,'index.html')){res.writeHead(403);return res.end('Forbidden')}
  fs.readFile(file,(err,buf)=>{if(err){res.writeHead(404);return res.end('Not found')};res.writeHead(200,{'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')return res.end();res.end(buf)})
});
const port=Number(process.env.PORT||4173);const host=process.env.HOST||'127.0.0.1';server.listen(port,host,()=>console.log(`AFLĀK V11.14 running at http://localhost:${port} (${host})`));
