// usage: node tools/iconize.js <html files...>  — replaces emoji in .tool-icon-wrap with unified line SVGs
const fs=require('fs');
const P={
calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M16 15h0"/>',
money:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',
cal:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
doc:'<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>',
chart:'<path d="M4 20V4M4 20h16"/><path d="M8 15l4-4 3 3 5-6"/>',
text:'<path d="M5 6h14M12 6v13M9 19h6"/>',
chat:'<path d="M4 5h16v11H9l-5 4z"/>',
game:'<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01"/>',
trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6"/>',
puzzle:'<path d="M9 4h3a2 2 0 1 1 4 0h3v5a2 2 0 1 0 0 4v5H5v-5a2 2 0 1 1 0-4V4z" transform="translate(0 0) scale(.95) translate(.6 .6)"/>',
search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
flask:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/>',
leaf:'<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l7-7"/>',
cap:'<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
bolt:'<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
car:'<path d="M4 16v-4l2-5h12l2 5v4M4 16h16M4 16v2h3v-2M17 16v2h3v-2M7 12h10"/>',
scale:'<path d="M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
swap:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
image:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
code:'<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',
star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
check:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
music:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
face:'<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.5 14.5c2 2 5 2 7 0"/>',
scissors:'<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 18M8 15.5L20 6"/>',
building:'<path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3"/>',
heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
tool:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'
};
const M={calc:'🧮 🔢 ➕ ✖ ➗ 💯 📐',money:'💰 💵 💸 🏦 💱 🧾 🏛 💼 🪙 🛒',cal:'📅 📆 🗓',clock:'🕐 🕒 ⏱ ⏳ 🍅 😴',doc:'📋 📄 📝 📘 📖 📚 📂',chart:'📈 📊',text:'🔤 ⌨ 🗣 ✍ 🔣',chat:'💬 📣',game:'🎮 🎲 🃏 🟩 🎡',trophy:'🏆 🏅 👑 🎯',puzzle:'🧩 🔮 🕵 🤔 ❌ 🎭',search:'🔎 🔍',globe:'🌐 🌍 🌙 ☪ 🌤',lock:'🔑 🔐 🆔',link:'🔗 📶 📱',flask:'🧪 🔬 💧',leaf:'🥗 🍲 🍳 💄 🍽',cap:'🎓 🧒 🎒',bolt:'⚡ ✨ 💡 🚨 🔥',car:'🚗 ⛽',scale:'⚖',swap:'🔄 🤝',image:'🖼 🎬 🎨 🧱',code:'🧹',star:'🦸 🐧 🦁 🐝 ⚽ ⭐ 💍',check:'✅',music:'🎵 🎙',scissors:'✂',building:'🏢 🏠 🕌',heart:'❤ 🤰 👶 👴',};
const map={};for(const [k,v] of Object.entries(M))v.split(' ').forEach(e=>map[e]=k);
const CC={'🇯🇴':'JO','🇴🇲':'OM','🇸🇦':'SA','🇦🇪':'AE','🇪🇬':'EG','🇮🇳':'IN','🇵🇰':'PK','🇧🇩':'BD','🇵🇭':'PH'};
const svg=k=>'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P[k]+'</svg>';
let miss={};
for(const f of process.argv.slice(2)){
  let s=fs.readFileSync(f,'utf8'),n=0;
  s=s.replace(/<div class="tool-icon-wrap"([^>]*)>([^<]*)<\/div>/g,(m,attr,e)=>{
    const t=e.trim();let inner;if(/['+]/.test(t)){return m;}
    if(CC[t])inner='<span class="ti-code">'+CC[t]+'</span>';
    else{const k=map[t.replace(/️/g,'')]||null;if(!k){miss[t]=1;inner=svg('tool');}else inner=svg(k);}
    attr=attr.replace(/\s*style="[^"]*"/,'');
    n++;return '<div class="tool-icon-wrap"'+attr+'>'+inner+'</div>';
  });
  fs.writeFileSync(f,s);console.log(f,n);
}
console.log('unmapped',Object.keys(miss).join(' '));
