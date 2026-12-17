(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const names={en:'General English',ta:'பொதுத்தமிழ்',gs:'General Studies'};
  const query=new URLSearchParams(location.search).get('set');
  const set=Object.keys(names).includes(query)?query:'en';
  const size=100, letters='ABCD';
  const store='clearexams-g2-2017-review-v1-'+set;
  const fresh=()=>({answers:Array(size).fill(null),flags:Array(size).fill(false),index:0,done:false});
  let state=fresh(), rows;
  document.querySelector('nav a[href$="='+set+'"]').setAttribute('aria-current','page');
  function restore(){
    try{
      const s=JSON.parse(localStorage.getItem(store));
      if(s && Number.isInteger(s.index)&&s.index>=0&&s.index<size&&typeof s.done==='boolean'&&
        Array.isArray(s.answers)&&s.answers.length===size&&s.answers.every(x=>x===null||/^[A-D]$/.test(x)&&typeof x==='string')&&
        Array.isArray(s.flags)&&s.flags.length===size&&s.flags.every(x=>typeof x==='boolean')) state=s;
    }catch{}
  }
  function update(move=false){
    try{localStorage.setItem(store,JSON.stringify(state))}catch{$('status').textContent='Storage unavailable. Keep this tab open to retain progress.'}
    render();
    if(move)$('stem').focus();
  }
  function go(i){
    if(i>=0&&i<size){state.index=i;update(true)}
  }
  function answer(a){
    if(!state.done){state.answers[state.index]=a;update()}
  }
  function render(){
    const {index:i,answers,flags,done}=state,q=rows[i],a=answers[i];
    const n=answers.filter(Boolean).length, score=rows.filter((v,j)=>answers[j]===v.key).length;
    $('count').textContent=names[set]+' · '+n+' / '+size+' answered';
    $('progress').max=size;$('progress').value=n;
    $('position').textContent='Item '+(i+1)+' of '+size+' · Booklet Q'+q.number+' · PDF p. '+q.page;
    $('stem').lang=set==='ta'?'ta':'en';$('stem').textContent=q.text;
    $('options').lang=$('stem').lang;$('options').replaceChildren();
    q.options.forEach((opt,j)=>{
      const b=document.createElement('button'),l=letters[j];
      b.textContent=l+'. '+opt;b.disabled=done;
      b.className='option'+(a===l?' chosen':'')+(done?(q.key===l?' correct':a===l?' incorrect':''):'');
      b.setAttribute('aria-pressed',String(a===l));b.onclick=()=>answer(l);$('options').append(b);
    });
    $('basis').hidden=!done;
    $('basis').textContent=done?({editorial:'Editorial solution for this adaptation',tentative:'Based on the recorded tentative booklet mark',secondary:'Based on a secondary practice key'}[q.basis]):'';
    $('feedback').textContent=done?('Your answer: '+(a||'Unanswered')+' · Practice answer: '+q.key+'\n'+q.why):'';
    $('result').textContent=done?score+' / '+size+' points · '+(n-score)+' incorrect · '+(size-n)+' unanswered':'';
    $('missed').hidden=!done||score===size;
    $('clear').disabled=done||!a;$('flag').disabled=done;$('flag').textContent=flags[i]?'Unflag':'Flag';
    $('prev').disabled=i===0;$('next').disabled=i===size-1;$('submit').disabled=done;
    $('palette').replaceChildren();
    rows.forEach((v,j)=>{
      const b=document.createElement('button');
      const mark=!answers[j]?'':done?(answers[j]===v.key?'right':'wrong'):'answered';
      b.textContent=v.number;b.className=mark+(flags[j]?' flagged':'')+(i===j?' current':'');
      b.setAttribute('aria-label','Q'+v.number+' '+(mark||'unanswered')+(flags[j]?' flagged':''));
      b.onclick=()=>go(j);$('palette').append(b);
    });
  }
  $('prev').onclick=()=>go(state.index-1);$('next').onclick=()=>go(state.index+1);
  $('clear').onclick=()=>answer(null);
  $('flag').onclick=()=>{if(!state.done){state.flags[state.index]=!state.flags[state.index];update()}};
  $('missed').onclick=()=>{
    if(!state.done)return;
    for(let step=1;step<=size;step++){
      const j=(state.index+step)%size;
      if(state.answers[j]!==rows[j].key)return go(j);
    }
  };
  $('submit').onclick=()=>{
    if(!state.done&&confirm('Submit with '+state.answers.filter(x=>!x).length+' unanswered and review explanations?')){
      state.done=true;update();$('result').scrollIntoView({block:'center'});
    }
  };
  $('reset').onclick=()=>{if(confirm('Clear only this review set and restart?')){state=fresh();update(true)}};
  fetch('data/quizzes/group2-2017-review.json',{cache:'no-store'}).then(r=>{
    if(!r.ok)throw Error();return r.json();
  }).then(data=>{
    rows=data[set];
    if(!Array.isArray(rows)||rows.length!==size||!rows.every((q,i)=>Number.isInteger(q.number)&&
      q.number===i+(set==='gs'?101:1)&&
      ['tentative','secondary','editorial'].includes(q.basis)&&q.text.trim()&&q.why.trim()&&Number.isInteger(q.page)&&q.page>0&&/^[A-D]$/.test(q.key)&&
      Array.isArray(q.options)&&q.options.length===4&&new Set(q.options).size===4&&q.options.every(t=>t.trim())))throw Error();
    restore();$('status').textContent='';render();$('quiz').hidden=false;
  }).catch(()=>{$('status').textContent='Review set unavailable. Reload to try again.'});
})();
