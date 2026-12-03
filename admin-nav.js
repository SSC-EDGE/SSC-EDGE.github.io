/* SSC EDGE Admin — shared menu + admin check. Add to every admin page: <script src="admin-nav.js"></script> */
(function(){
"use strict";
var TOOLS=[
 {g:"Home Screen",i:"🏡",items:[
  ["admin-updates.html","🔔","Updates","Announcements for students"],
  ["admin-daily-task.html","🎯","Daily Tasks","Daily tasks, links and mocks"],
  ["admin-live.html","🔴","Live Tests","Schedule live mocks (locked analysis until end)"]]},
 {g:"Study Material",i:"📚",items:[
  ["admin-ebook.html","📖","E-Books","Upload / link e-books"],
  ["admin-pdf.html","📄","PDFs","Subject-wise PDFs"]]},
 {g:"Questions",i:"❓",items:[
  ["bulk-import.html","📥","Bulk Import","Excel/CSV import: shift-wise or chapter-wise"],
  ["admin-bulk-solutions.html","📝","Bulk Solutions","Add solutions to existing questions from Excel"],
  ["admin-mock.html","✏️","Question Editor","Assign questions to mock sections"]]},
 {g:"Practice",i:"📝",items:[
  ["admin-practice.html","🏗️","Practice Admin","Exams, folders, full & sectional mocks"],
  ["admin-practice-drill.html","📁","Practice Drill","Folders and tests in Practice Drill"],
  ["chapter-mock-generator.html","⚡","Chapter Mock Generator","Auto-make sets of 25 from chapter questions"]]},
 {g:"Typing",i:"⌨️",items:[
  ["admin-typing.html","⌨️","Typing Tests","Typing exams, mocks and passages"]]},
 {g:"Insights",i:"📊",items:[
  ["admin-stats.html","📊","Users & Activity","Registered, active and mock-attempt numbers"]]}
];
window.ADMIN_TOOLS=TOOLS;
var script=document.currentScript;
if(script&&script.hasAttribute("data-home"))return;

var URL_="https://dvvyoygahzzbnpqrfhen.supabase.co",KEY="sb_publishable_2uiQtIIUylApCJSCpnaDkg_Ihh09v8s";
var page=(location.pathname.split("/").pop()||"").toLowerCase();

var st=document.createElement("style");
st.id="adm-style";
st.textContent="body{visibility:hidden}"+
".tool-top{display:none!important}"+
"#adm-bar{visibility:visible;position:relative;z-index:900;display:flex;align-items:center;gap:10px;padding:9px 14px;background:#120b1f;border-bottom:1px solid #302044;font:13px Arial,sans-serif;color:#fff}"+
