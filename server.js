const http=require('http'),fs=require('fs'),{WebSocketServer}=require('ws');
const page=fs.readFileSync(__dirname+'/index.html','utf8').replace("const SERVER=''","const SERVER=location.origin.replace(/^http/,'ws')+'/'+location.search");
const web=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(page)});
const rooms=new Map();let n=0;
const send=(c,m)=>c&&c.readyState===1&&c.send(m);
new WebSocketServer({server:web,maxPayload:100000}).on('connection',(c,req)=>{
const key=new URL(req.url,'http://x').searchParams.get('room')||'main';
if(!rooms.has(key))rooms.set(key,{host:c,all:new Map()});
const room=rooms.get(key),id=++n;room.all.set(id,c);
send(c,JSON.stringify({t:'you',id,host:c===room.host}));
c.on('message',d=>{let m;try{m=JSON.parse(d)}catch{return}
if(c===room.host)room.all.forEach(o=>o!==c&&send(o,String(d)));else send(room.host,JSON.stringify({...m,from:id}))});
c.on('close',()=>{room.all.delete(id);if(c===room.host){rooms.delete(key);room.all.forEach(o=>o.close())}else send(room.host,JSON.stringify({t:'left',from:id}))})});
web.listen(process.env.PORT||8080);
