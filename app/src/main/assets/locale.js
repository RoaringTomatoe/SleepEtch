const languages=[
 ['zh-Hans','简体中文'],['zh-Hant','繁體中文'],['en','English'],['ja','日本語'],['ko','한국어'],
 ['fr','Français'],['de','Deutsch'],['it','Italiano'],['es-ES','Español'],['pt-BR','Português (Brasil)'],['pl','Polski'],['ru','Русский']
];
function resolveSystem(input){
 const tags=input||(typeof Night!=='undefined'&&typeof Night.locales==='function'?Night.locales().split(','):navigator.languages||[navigator.language]);
 for(let locale of tags){
    locale=locale.toLowerCase().replace(/_/g,'-');
    const code=locale.split('-')[0];
    if(code==='zh')return /-hans/.test(locale)?0:/-(hant|hk|mo|tw)(-|$)/.test(locale)?1:0;
    const i=languages.findIndex(l=>l[0].split('-')[0]===code);
    if(i!==-1)return i;
 }
 return 2;
}
const darkMedia=window.matchMedia('(prefers-color-scheme: dark)');
function systemLight(){
 return typeof Night!=='undefined' && typeof Night.systemLight==='function'?Night.systemLight():!darkMedia.matches;
}
let autoLanguage=true,language=resolveSystem(),theme='auto',light=systemLight(),languageConfirmed=false;
try{
 const style=JSON.parse((typeof Night!=='undefined'?Night.appearance():localStorage.getItem('yeji-look'))||'{}');
 const id=languages.findIndex(pair=>pair[0]===style.lang);
 if(id>=0){language=id;autoLanguage=false;}
 // Older builds persisted a resolved color even on language changes.
 if(style.theme==='day'||style.theme==='night')theme=style.theme;
 light=theme==='auto'?systemLight():theme==='day';
 languageConfirmed=style.languageConfirmed===true;
}catch(e){}
function tr(key,n){
 const s=messages[key][language];
 return n==null?s:s.replace('#',String(n))
}
let monthFormat,weekFormat,shortFormat;
function applyLook(persist){
 const loc=languages[language][0];
 document.documentElement.lang=loc;
 document.documentElement.classList.toggle('light',light);
 document.documentElement.classList.toggle('wide',language!==0&&language!==1);
 document.title=tr('fullTitle');
 monthFormat=new Intl.DateTimeFormat(loc,{month:'short',day:'numeric'});
 weekFormat=new Intl.DateTimeFormat(loc,{weekday:'short'});
 shortFormat=new Intl.DateTimeFormat(loc,{weekday:'narrow'});
 document.getElementById('sky').style.backgroundImage='url('+(light?daylight():landscape())+')';
 const data=JSON.stringify({lang:autoLanguage?"auto":loc,theme,light,languageConfirmed});
 if(typeof Night!=='undefined'){
   if(typeof Night.look==='function') Night.look(light,persist?data:'');
 }else if(persist){try{localStorage.setItem('yeji-look',data)}catch(e){}}
}
function pickLanguage(){
 show(sheetHead(tr('language'))+'<div class="languages">'+btn('lang:auto',tr('system')+(autoLanguage?icon('check'):''),'systemrow '+(autoLanguage?'chosen':''))+languages.map(([code,name],i)=>
   btn('lang:'+i,'<span lang="'+code+'">'+name+'</span>'+(!autoLanguage&&language===i?icon('check'):''),!autoLanguage&&language===i?'chosen':'')).join('')+'</div>','language');
}
function appearance(){
 return '<div class="appearance"><div role="group" aria-label="'+tr('theme')+'" class="chips scheme">'+
   ['auto','day','night'].map(mode=>'<button data-act="look:'+mode+'" aria-pressed="'+(mode===theme)+'" class="'+(mode===theme?'active':'')+'">'+
     (mode==='auto'?tr('themeAuto'):icon(mode==='day'?'sun':'moon')+tr(mode))+'</button>').join('')+'</div>'+
   menu('globe',tr('language'),'language',autoLanguage?tr('system'):languages[language][1])+'</div>';
}
function preserveInput(){
 if(stage===1 && $('from') && $('to'))Object.assign(draft,{from:$('from').value,to:$('to').value})
 if(stage===2)readWork(draft)
}
applyLook(false);
