/* edge-nav.js : one shared bottom bar / top bar for every SSC EDGE page.
   Add   <script src="edge-nav.js"></script>   before </body> of a page.
   Mobile : floating bar with 5 tabs  Home, Study, Practice, Drill, Profile
   Desktop: top links  Home, Study, Practice, Drill, Typing, Profile  (Typing is desktop only) */
(function(){
  var ICONS = {
    home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
    book:'<path d="M4 5a2 2 0 0 1 2-2h14v17H6a2 2 0 0 0-2 2zM4 5v15M8 7h8"/>',
    mock:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
    drill:'<path d="M4 6h16M4 12h10M4 18h7M17 14l3 3-3 3"/>',
    keys:'<rect x="2" y="6" width="20" height="12" rx="3"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'
  };
  var ITEMS = [
    ["home","home.html","Home","home"],
    ["study","study.html","Study","book"],
    ["practice","practice.html","Practice","mock"],
    ["drill","practice-drill.html","Drill","drill"],
    ["typing","typing.html","Typing","keys"],
    ["profile","profile.html","Profile","user"]
  ];
  function current(){
    var p = location.pathname.toLowerCase();
    if(/practice[-_]?drill|\/practice\/drill/.test(p)) return "drill";
    if(/\/practice/.test(p)) return "practice";
    if(/study|ebook/.test(p)) return "study";
    if(/typing/.test(p)) return "typing";
    if(/profile|saved|history|progress|daily/.test(p)) return "profile";
    if(/home|^\/?$/.test(p)) return "home";
    return "";
  }
  var cur = current();
  function icon(n){ return '<svg class="en-ic" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>'; }

  var bars = document.querySelectorAll("nav.bottom-nav, nav.pd-bottom");
  [].forEach.call(bars, function(nav){
    var existing = nav.querySelector("a.active");
    nav.innerHTML = ITEMS.map(function(it){
      var on = it[0] === cur ? ' class="active"' : "";
      var typing = it[0] === "typing" ? ' data-typing="1"' : "";
      return '<a href="' + it[1] + '"' + on + typing + '><span class="nav-icon">' + icon(it[3]) + '</span><small>' + it[2] + '</small></a>';
    }).join("");
    if(!cur && existing){
      var h = existing.getAttribute("href");
      var a = nav.querySelector('a[href="' + h + '"]'); if(a) a.classList.add("active");
    }
  });
  var tops = document.querySelectorAll("nav.pd-nav, nav.d-nav");
  [].forEach.call(tops, function(nav){
    nav.innerHTML = ITEMS.map(function(it){
      return '<a href="' + it[1] + '"' + (it[0] === cur ? ' class="active"' : "") + '>' + it[2] + '</a>';
    }).join("");
  });

  var css = ''
  + '@media(max-width:959px){'
  + 'nav.bottom-nav,nav.pd-bottom{display:grid !important;grid-template-columns:repeat(5,1fr);position:fixed;left:12px !important;right:12px !important;bottom:12px !important;height:64px !important;padding:6px;gap:2px;background:#eee3ff;-webkit-backdrop-filter:none;backdrop-filter:none;border:1px solid #E6DDFB !important;border-radius:22px !important;box-shadow:0 12px 30px rgba(124,92,250,.22);z-index:999}'
  + 'nav.bottom-nav a,nav.pd-bottom a{display:flex !important;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;border-radius:16px;color:#6B628F !important;text-decoration:none}'
  + 'nav.bottom-nav a.active,nav.pd-bottom a.active{background:linear-gradient(135deg,#8062F0,#5B3FD1);color:#fff !important}'
  + 'nav.bottom-nav small,nav.pd-bottom small{font-size:10px;font-weight:600;color:inherit !important}'
  + 'nav.bottom-nav a[data-typing],nav.pd-bottom a[data-typing]{display:none !important}'
  + 'html[data-theme="dark"] nav.bottom-nav,html[data-theme="dark"] nav.pd-bottom{background:#21142f;border-color:#3a2850 !important;box-shadow:0 10px 28px rgba(0,0,0,.45)}'
  + 'html[data-theme="dark"] nav.bottom-nav a:not(.active),html[data-theme="dark"] nav.pd-bottom a:not(.active){color:#b5acc0 !important}'
  + '}'
  + '.en-ic{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
  + '@media(min-width:960px){.nav-icon{display:none !important}}';
  var st = document.createElement("style"); st.id = "edge-nav-style"; st.textContent = css;
  document.head.appendChild(st);
})();

/* speed: saved copies of images and shared libraries */
if("serviceWorker" in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){});});}
