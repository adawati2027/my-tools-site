(function(){
var P=location.pathname.replace(/\/index\.html$/,'/').replace(/\/?$/,'/');
var MAP={
'/jo/students/absence-calculator/':['abResult'],
'/jo/students/final-exam-grade/':['fgResult'],
'/jo/students/credit-hours-planner/':['hpOut'],
'/jo/students/gpa-semester-vs-cumulative/':['svResult'],
'/jo/calculators/social-security-pension/':['pResult'],
'/ar/percentage-calculator/':['res1','res2','res3']
};
var ids=MAP[P];if(!ids||!window.MutationObserver)return;
var fired=false,touched=false;['input','change','click','keydown','touchstart'].forEach(function(t){document.addEventListener(t,function(){touched=true},{capture:true,passive:true,once:true})});
function shown(e){return !e.hidden&&getComputedStyle(e).display!=='none'}
function fire(){
if(fired||!touched)return;fired=true;
try{if(window.gtag)window.gtag('event','calc_result',{page_path:location.pathname,transport_type:'beacon'})}catch(x){}
}
function start(){
["input","change"].forEach(function(t){document.addEventListener(t,function(){setTimeout(function(){if(ids.some(function(id){var e=document.getElementById(id);return e&&shown(e)}))fire()},700)},true)});
ids.forEach(function(id){
var e=document.getElementById(id);if(!e)return;
var was=shown(e);
new MutationObserver(function(){var now=shown(e);if(now&&!was)fire();was=now}).observe(e,{attributes:true,attributeFilter:['style','hidden','class']});
});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
