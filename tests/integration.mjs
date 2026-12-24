import assert from "node:assert/strict";
import http from "node:http";
import vm from "node:vm";
import {readFile} from "node:fs/promises";

// In-memory Upstash REST stand-in. This test never connects to production storage.
const store=new Map();
const server=http.createServer(async(req,res)=>{
  let raw=""; for await(const chunk of req) raw+=chunk;
  const [op,...args]=JSON.parse(raw);
  let result;
  if(op==="GET") result=store.get(args[0]) ?? null;
  else if(op==="MGET") result=args.map(k=>store.get(k) ?? null);
  else if(op==="SET") {
    if(args.includes("NX") && store.has(args[0])) result=null;
    else {store.set(args[0],args[1]);result="OK";}
  } else if(op==="EVAL") {
    const [, ,k,token]=args;
    result=store.get(k)===token ? Number(store.delete(k)) : 0;
  } else throw Error("Unexpected command "+op);
  res.setHeader("content-type","application/json");res.end(JSON.stringify({result}));
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
try {
  process.env.UPSTASH_REDIS_REST_URL="http://127.0.0.1:"+server.address().port;
  process.env.UPSTASH_REDIS_REST_TOKEN="test";
  process.env.ADMIN_PIN="test-admin-secret";
  const {default:api}=await import("../api/index.mjs");
  async function call(body,query="",pin="") {
    const response=await api(new Request("http://test/api"+query,{
      method:body?"POST":"GET",headers:{"content-type":"application/json","x-admin-pin":pin},
      ...(body?{body:JSON.stringify(body)}:{})
    }));
    return {status:response.status,data:await response.json()};
  }
  assert.equal((await call(null,"?admin=1")).status,401);
  assert.equal((await call({action:"join",classId:"7-5",name:"בדיקה"})).status,400);
  const joins=await Promise.all(Array.from({length:12},(_,i)=>
    call({action:"join",classId:"7-1",name:"תלמיד "+i})));
  assert(joins.every(x=>x.status===200));
  for(const c of ["7-2","8-1","9-4"]) {
    assert.equal((await call({action:"join",classId:c,name:"תלמיד נוסף"})).status,200);
  }
  const pid=joins[0].data.pid;
  const view=(await call(null,"?class=7-1&pid="+pid)).data;
  assert.equal(view.status,"playing");assert.equal(view.grade,7);
  assert.equal(view.me.rooms.length,5);assert.equal(view.players.length,12);
  const admin=(await call(null,"?admin=1","test-admin-secret")).data;
  assert.equal(admin.classes.length,12);
  assert.equal(admin.classes.find(c=>c.classId==="7-1").players.length,12);
  assert.equal(admin.classes.find(c=>c.classId==="8-1").players.length,1);
  assert.equal((await call({action:"reset",classId:"7-1"})).status,401);
  // Read test-only stored permutations to select a correct answer.
  const session=JSON.parse(store.get("escape-safety:v3:class:7-1"));
  const player=session.players[pid];
  const source=await readFile(new URL("../api/index.mjs",import.meta.url),"utf8");
  const firstAnswer=Number(source.match(/a: (\d+),/)[1]);
  const choice=player.perms["0-0"].indexOf(firstAnswer);
  assert.equal((await call({action:"answer",classId:"7-1",pid,room:0,q:0,choice})).data.correct,true);
  assert.equal((await call({action:"answer",classId:"7-1",pid,room:0,q:0,choice})).status,400);
  assert.equal((await call(null,"?class=7-1&pid="+pid)).data.me.answered,1);
  assert.equal((await call({action:"reset",classId:"7-1"},"","test-admin-secret")).status,200);
  assert.equal((await call(null,"?class=7-1&pid="+pid)).data.me,null);
  assert.equal((await call(null,"?admin=1","test-admin-secret")).data.classes.find(c=>c.classId==="8-1").players.length,1);
  const html=await readFile(new URL("../public/index.html",import.meta.url),"utf8");
  new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
  console.log("Passed: class isolation, concurrent joins, answers, admin authorization, reset and frontend syntax.");
} finally {server.close();}
