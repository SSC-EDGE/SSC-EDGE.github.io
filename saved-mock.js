/* SSC EDGE — mock tests made from Saved Questions.
   Used by saved_questions.html, test.html, analysis.html and solutions.html.
   The mock and its results are kept on this device (like the saved questions);
   question text and options still come from the database. */
(function(){
"use strict";
var SECONDS=48;              /* mock time = number of questions x SECONDS */
var PREFIX="saved-";
var MOCKS="ssc-edge-saved-mocks",ATTEMPTS="ssc-edge-saved-attempts",ANSWERS="ssc-edge-saved-answers";
var KEEP=10;                 /* results kept for each mock */

function read(k,d){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v==null?d:v}catch(e){return d}}
function write(k,v){localStorage.setItem(k,JSON.stringify(v))}
function is(id){return String(id||"").indexOf(PREFIX)===0}
function get(id){return read(MOCKS,{})[id]||null}
function attempts(id){
  return read(ATTEMPTS,[]).filter(function(a){return a.mock_test_id===id})
    .sort(function(a,b){return String(b.completed_at).localeCompare(String(a.completed_at))});
}
function sameSet(a,b){
  return a.length===b.length&&a.map(String).sort().join()===b.map(String).sort().join();
}
/* the mock for the questions saved right now (the old one is reused if nothing changed) */
function prepare(slug,subject,ids){
  var all=read(MOCKS,{});
  var found=Object.keys(all).map(function(k){return all[k]})
    .filter(function(m){return m.slug===slug&&sameSet(m.questionIds,ids)})[0];
  if(found)return found;
  var m={id:PREFIX+slug+"-"+Date.now(),slug:slug,subject:subject,questionIds:ids,createdAt:Date.now()};
  /* forget older mocks of this subject that were never submitted */
  Object.keys(all).forEach(function(k){if(all[k].slug===slug&&!attempts(k).length)delete all[k]});
  all[m.id]=m;write(MOCKS,all);
  return m;
}
/* newest result of a subject */
function lastResult(slug){
  var all=read(MOCKS,{});
  var list=read(ATTEMPTS,[]).filter(function(a){return all[a.mock_test_id]&&all[a.mock_test_id].slug===slug})
    .sort(function(a,b){return String(b.completed_at).localeCompare(String(a.completed_at))});
  return list[0]||null;
}

window.SSCSaved={SECONDS:SECONDS,is:is,get:get,attempts:attempts,prepare:prepare,lastResult:lastResult};

/* ---------- on test / analysis / solutions: answer the mock's own tables ---------- */
var params=new URLSearchParams(location.search);
var testId=params.get("test_id")||params.get("id")||params.get("mock_test_id")||"";
if(!is(testId)||!window.supabase)return;

function rows(table){
  var m=get(testId);
  if(table==="test_attempts")return attempts(testId);
  if(table==="user_answers"){
    var box=read(ANSWERS,{});
    return Object.keys(box).reduce(function(all,k){return all.concat(box[k])},[]);
  }
  if(!m)return [];
  var n=m.questionIds.length,minutes=n*SECONDS/60,sid=m.id+"-s1";
  if(table==="mock_tests")return [{id:m.id,title:"Saved Questions - "+m.subject,test_type:"practice",
    duration_minutes:minutes,subject_wise_timing:false,is_live:false,live_start:null,live_end:null,
    marks_per_question:2,negative_marks_per_question:0.5,unattempted_marks_per_question:0}];
  if(table==="mock_test_sections")return [{id:sid,mock_test_id:m.id,subject_id:null,section_order:1,
    duration_minutes:minutes,section_name:m.subject,question_count:n,subjects:{id:null,name:m.subject}}];
  return m.questionIds.map(function(q,i){return {id:sid+"-"+(i+1),mock_test_id:m.id,section_id:sid,question_id:q,question_order:i+1}});
}

function insert(table,data){
  var list=[].concat(data);
  if(table==="test_attempts"){
    var all=read(ATTEMPTS,[]),box=read(ANSWERS,{});
    list.forEach(function(r){all.push(Object.assign({id:"sa-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),rank:null,percentile:null},r))});
    var mine=all.filter(function(a){return a.mock_test_id===testId});
    mine.slice(0,Math.max(0,mine.length-KEEP)).forEach(function(old){all.splice(all.indexOf(old),1);delete box[old.id]});
    write(ATTEMPTS,all);write(ANSWERS,box);
  }else if(table==="user_answers"){
    var answers=read(ANSWERS,{});
    list.forEach(function(r){(answers[r.attempt_id]=answers[r.attempt_id]||[]).push(r)});
    write(ANSWERS,answers);
  }
}

function query(table){
  var filters=[],sort=null,from=0,to=null,one=false,head=false,cols="",data=null;
  var q={
    select:function(c,o){cols=String(c||"");head=!!(o&&o.head);return q},
    eq:function(c,v){filters.push(function(r){return r[c]===undefined||String(r[c])===String(v)});return q},
    "in":function(c,v){var s=v.map(String);filters.push(function(r){return s.indexOf(String(r[c]))>-1});return q},
    not:function(c,op,v){if(op==="is"&&v===null)filters.push(function(r){return r[c]!=null});return q},
    order:function(c,o){sort={c:c,up:!o||o.ascending!==false};return q},
    limit:function(n){to=from+n-1;return q},
    range:function(a,b){from=a;to=b;return q},
    maybeSingle:function(){one=true;return q},
    single:function(){one=true;return q},
    insert:function(d){data=d;return q},
    then:function(ok,fail){return new Promise(function(done){done(run())}).then(ok,fail)}
  };
  function run(){
    if(data){
      try{insert(table,data)}catch(e){return {data:null,error:{message:"Could not save on this device."}}}
      return {data:null,error:null};
    }
    /* the page then loads the questions separately, from the real tables */
    if(table==="mock_test_questions"&&cols.indexOf("questions(")>-1)return {data:null,error:{message:"saved mock"}};
    /* no limit on retakes */
    if(head)return {data:null,count:0,error:null};
    var out=rows(table).filter(function(r){return filters.every(function(f){return f(r)})});
    if(sort)out.sort(function(a,b){var x=a[sort.c],y=b[sort.c];return (x>y?1:x<y?-1:0)*(sort.up?1:-1)});
    if(to!==null)out=out.slice(from,to+1);else if(from)out=out.slice(from);
    return {data:one?out[0]||null:out,error:null};
  }
  return q;
}

var VIRTUAL=["mock_tests","mock_test_sections","mock_test_questions","test_attempts","user_answers"];
var real=window.supabase;
window.supabase=Object.assign({},real,{createClient:function(){
  var client=real.createClient.apply(real,arguments),from=client.from.bind(client);
  client.from=function(table){return VIRTUAL.indexOf(table)>-1?query(table):from(table)};
  return client;
}});

/* these results are only your own: no rank or comparison with other students */
var style=document.createElement("style");
style.textContent=
".stat:has(#rank),.stat:has(#percentile),.stat:has(#topScore),.stat:has(#avgScore),.sw-item .rank{display:none!important}"+
".solution-meta-box:nth-child(n+2){display:none!important}";
(document.head||document.documentElement).appendChild(style);

/* links meant for the Practice page lead back to Saved Questions */
document.addEventListener("click",function(e){
  var a=e.target.closest&&e.target.closest('a[href="practice.html"]');
  if(a){e.preventDefault();location.href="saved_questions.html"}
},true);
})();
