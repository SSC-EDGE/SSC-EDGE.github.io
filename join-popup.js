/* SSC EDGE — "Join our Telegram channel" pop-up.
   Add to any page:  <script src="join-popup.js" defer></script>
   Once shown, it does not come again for 48 hours (any page, any number of visits). */
(function(){
"use strict";
var LINK="https://t.me/+aoW_8O6eMOc1NGU1";
var POINTS=[
  ["📚","FREE STUDY MATERIAL"],
  ["📄","FREE EXAM RELATED PDFs"],
  ["🚀","ALL EXAMS MOCKS"],
  ["🔔","EXAM UPDATES"],
  ["📊","ANSWER KEYS & ANALYSIS"],
  ["⌨️","TYPING & PRACTICE TESTS"]
];
var SHOWN_KEY="ssc-edge-join-shown-at";
var GAP=48*60*60*1000;

function shownRecently(){
  try{
    var t=Number(localStorage.getItem(SHOWN_KEY))||0;
    return t>0&&Date.now()-t<GAP;
  }catch(e){return false}
}
function markShown(){try{localStorage.setItem(SHOWN_KEY,String(Date.now()))}catch(e){}}
if(shownRecently())return;

var css=document.createElement("style");
css.textContent=
"#sj-ov{position:fixed;inset:0;z-index:99999;display:flex;padding:16px;overflow:auto;background:rgba(8,5,14,.72);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);animation:sjf .25s ease}"+
"@keyframes sjf{from{opacity:0}to{opacity:1}}@keyframes sjp{from{transform:translateY(14px) scale(.97);opacity:0}to{transform:none;opacity:1}}"+
"#sj-box,#sj-box *{box-sizing:border-box}"+
"#sj-box{width:100%;max-width:340px;margin:auto;border:2px solid #a66bff;border-radius:22px;padding:20px 16px 8px;text-align:center;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;background:linear-gradient(170deg,#1c0f33 0%,#2a1650 100%);box-shadow:0 22px 70px rgba(0,0,0,.6);animation:sjp .3s ease}"+
"#sj-logo{display:block;width:76px;height:76px;margin:0 auto;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 5px rgba(166,107,255,.28);object-fit:cover;background:#000}"+
"#sj-name{margin:11px 0 1px;font-size:22px;line-height:1.2;font-weight:900;letter-spacing:1.2px}#sj-name span{color:#c79bff}"+
"#sj-sub{margin:0 0 11px;font-size:13px;line-height:1.35;color:#cdbbea}"+
"#sj-list{display:grid;grid-template-columns:minmax(0,1fr);gap:6px}"+
".sj-pt{display:flex;align-items:center;gap:9px;text-align:left;min-height:37px;padding:7px 12px;border:1px solid rgba(166,107,255,.35);border-radius:11px;background:rgba(124,58,237,.16);font-size:12.5px;line-height:1.25;font-weight:900;letter-spacing:.3px}"+
"#sj-join{display:block;width:100%;margin:12px 0 0;padding:13px;border:0;border-radius:13px;background:linear-gradient(135deg,#a66bff,#7c3aed);color:#fff;font-size:15px;line-height:1.3;font-weight:900;cursor:pointer;text-decoration:none}"+
"#sj-skip{margin-top:4px;padding:9px 24px;border:0;background:transparent;color:#b9a5d9;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer}"+
/* short phones: tighter, so nothing needs scrolling */
"@media(max-height:620px){#sj-box{padding-top:14px}#sj-logo{width:54px;height:54px}#sj-name{margin-top:8px;font-size:19px}#sj-sub{margin-bottom:8px}#sj-list{gap:4px}.sj-pt{min-height:31px;padding:5px 11px;font-size:11.5px}#sj-join{margin-top:8px;padding:10px}#sj-skip{padding:7px 24px;margin-top:2px}}"+
/* desktop / tablet: wider box, points in two columns */
"@media(min-width:700px){#sj-box{max-width:580px;border-radius:26px;padding:28px 30px 14px}#sj-logo{width:96px;height:96px;border-width:4px;box-shadow:0 0 0 6px rgba(166,107,255,.28)}#sj-name{margin-top:15px;font-size:28px}#sj-sub{margin-bottom:18px;font-size:15px}#sj-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sj-pt{min-height:50px;padding:10px 14px;font-size:13px}#sj-join{margin-top:20px;padding:15px;font-size:17px}#sj-skip{margin-top:6px;font-size:15px}}"+
"@media(min-width:700px) and (max-height:620px){#sj-box{padding-top:16px}#sj-logo{width:60px;height:60px}#sj-name{margin-top:9px;font-size:22px}#sj-sub{margin-bottom:10px}#sj-list{gap:7px}.sj-pt{min-height:38px;padding:6px 12px}#sj-join{margin-top:12px;padding:11px}}";

function show(){
  if(shownRecently()||document.getElementById("sj-ov"))return;
  markShown();
  document.head.appendChild(css);
  var ov=document.createElement("div");ov.id="sj-ov";
  ov.innerHTML='<div id="sj-box" role="dialog" aria-modal="true" aria-label="Join our Telegram channel">'+
    '<img id="sj-logo" src="/ssc-edge-logo.jpg" alt="SSC EDGE logo">'+
    '<div id="sj-name">SSC <span>EDGE</span> ®</div>'+
    '<p id="sj-sub">Join our Telegram channel for</p>'+
    '<div id="sj-list">'+
    POINTS.map(function(p){return '<div class="sj-pt"><span>'+p[0]+'</span><span>'+p[1]+'</span></div>'}).join("")+
    '</div>'+
    '<a id="sj-join" href="'+LINK+'" target="_blank" rel="noopener">🔔 Join Telegram Channel</a>'+
    '<button id="sj-skip" type="button">Skip</button></div>';
  document.body.appendChild(ov);
  function close(){ov.remove()}
  /* only the buttons close it — tapping anywhere else does nothing */
  document.getElementById("sj-join").onclick=function(){setTimeout(close,300)};
  document.getElementById("sj-skip").onclick=close;
}
function start(){setTimeout(show,500)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
