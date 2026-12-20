import {readFileSync} from "node:fs";
import {strict as assert} from "node:assert";
const file=relative=>readFileSync(new URL("../"+relative,import.meta.url),"utf8").trim();
const read=(relative,prefix)=>{
  const src=file(relative);
  assert(src.startsWith(prefix)&&src.endsWith(";"));
  return JSON.parse(src.slice(prefix.length,-1));
};
const parse=read("episodes/school-syntax.js","globalThis.dailyKoreanSchoolSyntax=");
const roles=new Set(["subject","predicate","object","complement","modifier","adverb","independent","neutral"]);
function count(nodes){
  assert(Array.isArray(nodes)&&nodes.length);
  return nodes.reduce((n,node)=>{
    assert(Array.isArray(node)&&node.length>=2&&node.length<=5);
    const [role,body,note,label,clause]=node;
    assert(roles.has(role));
    assert(note===undefined||typeof note==="string");
    assert(label===undefined||typeof label==="string");
    assert(clause===undefined||typeof clause==="boolean");
    if(Array.isArray(body))return n+count(body);
    assert(Number.isInteger(body)&&body>0);
    return n+body;
  },0);
}
for(const [ep,rows] of Object.entries(parse)){
  assert(/^\d{3}$/.test(ep));
  const {sentences}=read("episodes/"+ep+"/cues.js","globalThis.dailyKoreanLesson=");
  let reviewed=0;
  for(const [i,s] of Object.entries(rows)){
    if(s===null)continue;
    assert(/^(0|[1-9]\d*)$/.test(i));
    const original=sentences[i];
    assert(original,"Missing original row "+ep+"/"+i);
    assert.equal(s.start,original.start);
    assert.equal(s.ko,original.ko);
    assert.deepEqual(s.tokens,original.groups.flatMap(g=>g[1].map(w=>w[0])));
    assert.equal(count(s.nodes),s.tokens.length,"Wrong token coverage "+ep+"/"+i);
    reviewed++;
  }
  console.log(ep+": "+reviewed+"/"+sentences.length+" reviewed rows");
}
