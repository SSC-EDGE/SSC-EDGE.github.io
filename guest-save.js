/* SSC EDGE — guest mock reminder + saving guest typing results to the account.
   Add to a page:  <script src="guest-save.js"></script>
   Guest : after 2 mock attempts asks to sign up. "Not now" hides it for 48 hours.
   Signed in : links this device's typing results to the account.
   (Guest test attempts are already saved at login by index.html.) */
(function(){
"use strict";
var URL_="https://dvvyoygahzzbnpqrfhen.supabase.co";
var KEY="sb_publishable_2uiQtIIUylApCJSCpnaDkg_Ihh09v8s";
var SESSION_KEY="sb-dvvyoygahzzbnpqrfhen-auth-token";
var ID_KEY="ssc_edge_typing_candidate_id";
var OWNER_KEY="ssc_edge_typing_candidate_owner";
var SNOOZE_KEY="ssc-edge-signup-later-at";
var GAP=48*60*60*1000;
var MIN_ATTEMPTS=2;

function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function newId(){return window.crypto&&crypto.randomUUID?crypto.randomUUID():"cand-"+Date.now()+"-"+Math.random().toString(36).slice(2)}
function session(){
  try{
    var s=JSON.parse(get(SESSION_KEY)||"null");
    return s&&s.user&&s.access_token?s:null;
  }catch(e){return null}
}

/* ---------- signed in: keep all typing ids of this account together ---------- */
var linking=null;
function link(){
  var s=session();
  var local=get(ID_KEY);
  /* signed out, or token still being renewed: try again on the next call */
  if(!s||(s.expires_at&&s.expires_at*1000<Date.now())){linking=null;return Promise.resolve(local?[local]:[])}
  var headers={apikey:KEY,Authorization:"Bearer "+s.access_token,"Content-Type":"application/json"};
  return fetch(URL_+"/auth/v1/user",{headers:headers})
    .then(function(r){if(!r.ok)throw new Error("user "+r.status);return r.json()})
    .then(function(user){
      var saved=(user.user_metadata&&user.user_metadata.typing_ids)||[];
      if(!Array.isArray(saved))saved=[];
      var id=get(ID_KEY),owner=get(OWNER_KEY);
      /* an id that belongs to another account is never shared */
      if(!id||(owner&&owner!==user.id))id=saved[0]||newId();
      set(ID_KEY,id);set(OWNER_KEY,user.id);
      var ids=saved.indexOf(id)>-1?saved:saved.concat(id).slice(-20);
      copyGoal(user.id);
      if(ids===saved)return ids;
      return fetch(URL_+"/auth/v1/user",{method:"PUT",headers:headers,body:JSON.stringify({data:{typing_ids:ids}})})
        .then(function(r){if(!r.ok)console.warn("Could not link typing results:",r.status);return ids});
    })
    .catch(function(e){console.warn("Could not link typing results:",e);linking=null;var id=get(ID_KEY);return id?[id]:[]});
}
/* target score / exam date set as guest */
function copyGoal(uid){
  var g=get("ssc-edge-goal-guest");
  if(g&&!get("ssc-edge-goal-"+uid))set("ssc-edge-goal-"+uid,g);
}

/* ---------- guest: sign-up reminder ---------- */
function snoozed(){var t=Number(get(SNOOZE_KEY))||0;return t>0&&Date.now()-t<GAP}

function guestAttempts(){
  var n=0;
  try{n=(JSON.parse(get("ssc-edge-guest-attempts")||"[]")||[]).length}catch(e){}
  var id=get(ID_KEY);
  if(n>=MIN_ATTEMPTS||!id)return Promise.resolve(n);
  return fetch(URL_+"/rest/v1/typing_attempts?select=id&limit="+MIN_ATTEMPTS+"&candidate_id=eq."+encodeURIComponent(id),{headers:{apikey:KEY}})
    .then(function(r){return r.ok?r.json():[]})
    .then(function(rows){return n+(Array.isArray(rows)?rows.length:0)})
    .catch(function(){return n});
}

function signUp(){
  var back=location.pathname.split("/").pop()+location.search;
  if(!back)back="home.html";
  set("ssc-edge-return-url",back);
  location.href="index.html?signup=1&redirect="+encodeURIComponent(back);
}

function show(){
  if(document.getElementById("sg-ov")||document.getElementById("sj-ov"))return;
  var css=document.createElement("style");
  css.textContent=
  "#sg-ov{position:fixed;inset:0;z-index:99990;display:flex;padding:18px;overflow:auto;background:rgba(8,5,14,.66)}"+
  "#sg-box{box-sizing:border-box;width:100%;max-width:360px;margin:auto;padding:24px 20px 12px;border-radius:20px;text-align:center;background:#fff;color:#17121e;border:1px solid #ddd4e9;box-shadow:0 20px 60px rgba(0,0,0,.35);font-family:Arial,Helvetica,sans-serif}"+
  ":root[data-theme=dark] #sg-box{background:#171025;color:#fff;border-color:#302044}"+
  "#sg-icon{font-size:38px;line-height:1}#sg-box h2{margin:12px 0 8px;padding:0;font-size:20px;line-height:1.3;font-weight:900}"+
  "#sg-box p{margin:0 0 18px;font-size:14px;line-height:1.5;color:#706879}:root[data-theme=dark] #sg-box p{color:#aaa2b9}"+
  "#sg-yes{display:block;width:100%;min-height:48px;border:0;border-radius:12px;background:#7c3aed;color:#fff;font:900 15px Arial,Helvetica,sans-serif;cursor:pointer}"+
  "#sg-no{margin-top:4px;padding:11px 26px;border:0;background:transparent;color:#8b45ee;font:800 14px Arial,Helvetica,sans-serif;cursor:pointer}"+
  "@media(min-width:960px){#sg-box{max-width:460px;padding:34px 36px 18px;border-radius:24px}#sg-icon{font-size:48px}#sg-box h2{font-size:26px}#sg-box p{font-size:16px;margin-bottom:24px}#sg-yes{min-height:54px;font-size:17px}#sg-no{font-size:15px}}";
  document.head.appendChild(css);
  var ov=document.createElement("div");ov.id="sg-ov";
  ov.innerHTML='<div id="sg-box" role="dialog" aria-modal="true" aria-labelledby="sg-title">'+
    '<div id="sg-icon">📊</div><h2 id="sg-title">Don\'t lose your performance</h2>'+
    '<p>You are attempting mocks as a guest. Sign up free to save your results and track your progress.</p>'+
    '<button id="sg-yes" type="button">Sign Up Free</button>'+
    '<button id="sg-no" type="button">Not now</button></div>';
  document.body.appendChild(ov);
  document.getElementById("sg-yes").onclick=signUp;
  document.getElementById("sg-no").onclick=function(){set(SNOOZE_KEY,String(Date.now()));ov.remove()};
}

var checking=false;
function check(){
  /* an id owned by an account means this person already signed up */
  if(checking||session()||get(OWNER_KEY)||snoozed())return;
  checking=true;
  guestAttempts().then(function(n){
    checking=false;
    if(n>=MIN_ATTEMPTS&&!session()&&!snoozed())show();
  });
}

window.SSCGuest={
  typingIds:function(){
    if(linking)return linking;
    var p=link();
    /* link() clears "linking" itself when it could not finish at once */
    if(!session()||session().expires_at*1000<Date.now())return p;
    return linking=p;
  }
};
function start(){
  if(session())window.SSCGuest.typingIds();
  else setTimeout(check,1200);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
/* coming back with the phone / browser back button */
window.addEventListener("pageshow",function(e){if(e.persisted){linking=null;setTimeout(check,800)}});
})();
