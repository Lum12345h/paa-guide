const $=s=>document.querySelector(s),app=$("#app");
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
let M=ld("paa_m",{}),tab="home",E=ld("paa_e",null),tmr=null,fi=0;
const tabs=[["home","🏠 Inicio"],["guide","📚 Guía"],["cards","🃏 Flashcards"],["exam","⏱️ Examen"]];
function nav(){$("#nav").innerHTML=tabs.map(t=>`<button class="${t[0]==tab?"on":""}" onclick="go('${t[0]}')">${t[1]}</button>`).join("")}
function go(t){tab=t;nav();scrollTo(0,0);({home,guide,cards,exam})[t]()}
const prog=g=>Math.round(g.t.filter((_,i)=>M[g.id+i]).length/g.t.length*100);
function home(){const all=Math.round(G.reduce((a,g)=>a+prog(g),0)/G.length);
app.innerHTML=`<div class="hero fade"><h1>Domina la PAA 🚀</h1><p>Guía completa de Lectura, Redacción, Matemáticas e Inglés, con flashcards y simulador de examen con calificación.</p><button class="btn" style="background:#fff;color:#111" onclick="go('guide')">Empezar</button></div>
<div class="card" style="margin-top:14px"><b>Progreso global: ${all}%</b><div class="bar"><i style="width:${all}%"></i></div></div>
<div class="grid">${G.map(g=>`<div class="card h" style="--c:${g.c}" onclick="go('guide');open_(${JSON.stringify(g.id)})"><div class="big">${g.ic}</div><b>${g.n}</b><div class="bar"><i style="width:${prog(g)}%"></i></div><small style="color:var(--mu)">${prog(g)}% dominado</small></div>`).join("")}</div>
<div class="card"><b>Formato real de la PAA</b><br>Parte 1 Lectura: 45 ej. / 50 min · Parte 2 Redacción: 25 / 30 min · Parte 3 Matemáticas: 55 / 60 min (los últimos 10 se escriben) · Parte 4 Inglés: 50 / 40 min.</div>`}
let cur="lec";function open_(id){cur=id;setTimeout(guide,0)}
function guide(){const g=G.find(x=>x.id==cur);
app.innerHTML=`<div class="row" style="justify-content:flex-start">${G.map(x=>`<button class="btn ${x.id==cur?"":"g"}" onclick="cur='${x.id}';guide()">${x.ic} ${x.n}</button>`).join("")}</div>
<h2 style="color:${g.c}">${g.ic} ${g.n} <span class="chip" style="--c:${g.c}">${prog(g)}%</span></h2>
${g.t.map((t,i)=>`<details style="--c:${g.c}"><summary>${t[0]}<span>${M[g.id+i]?"✅":"⬜"}</span></summary>${t[1]}<button class="btn g" onclick="mk('${g.id+i}')">${M[g.id+i]?"Desmarcar":"Marcar como dominado"}</button><p></p></details>`).join("")}
<button class="btn" onclick="go('exam')">Probar con el examen →</button>`}
function mk(k){M[k]=!M[k];sv("paa_m",M);const o=[...document.querySelectorAll("details")].map(d=>d.open);guide();document.querySelectorAll("details").forEach((d,i)=>d.open=o[i])}
function cards(){const c=FC[fi];app.innerHTML=`<h2>🃏 Flashcards (${fi+1}/${FC.length})</h2><div class="fc" style="--c:${c[2]}" onclick="this.classList.toggle('fl')"><div><p>${c[0]}</p><p>${c[1]}</p></div></div><p style="color:var(--mu)">Toca la tarjeta para voltearla.</p><div class="row" style="justify-content:center"><button class="btn g" onclick="fi=(fi+FC.length-1)%FC.length;cards()">← Anterior</button><button class="btn g" onclick="fi=Math.floor(Math.random()*FC.length);cards()">🎲</button><button class="btn" onclick="fi=(fi+1)%FC.length;cards()">Siguiente →</button></div>`}
const fmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
function exam(){clearInterval(tmr);if(E&&!E.done){return run()}if(E&&E.done)return res();
app.innerHTML=`<div class="hero fade"><h1>⏱️ Simulador PAA</h1><p>${Q.length} ejercicios de las 4 áreas, con explicación y calificación por sección.</p></div><div class="grid"><div class="card h" style="--c:#6366f1" onclick="st('exam')"><b>Modo examen</b><br>Cronómetro de 30 min, respuestas al final.</div><div class="card h" style="--c:#10b981" onclick="st('practice')"><b>Modo práctica</b><br>Sin límite, feedback inmediato.</div></div>`}
function st(m){E={m,i:0,a:{},f:{},t:m=="exam"?1800:0,done:false};sv("paa_e",E);run()}
function run(){clearInterval(tmr);tmr=setInterval(()=>{if(tab!="exam"||E.done)return;E.m=="exam"?E.t--:E.t++;sv("paa_e",E);const t=$("#tm");if(t)t.textContent=fmt(Math.max(E.t,0));if(E.m=="exam"&&E.t<=0)fin()},1000);draw()}
function draw(){const q=Q[E.i],a=E.a[E.i],p=E.m=="practice"&&a!==undefined;
app.innerHTML=`<div class="row"><span class="chip" style="--c:#6366f1">${q.s} · ${E.i+1}/${Q.length}</span><span class="tm" id="tm">${fmt(Math.max(E.t,0))}</span></div>
<div class="bar"><i style="width:${Object.keys(E.a).length/Q.length*100}%"></i></div>
<div class="card fade" style="margin-top:12px"><h3 style="margin-top:0">${q.q}</h3>
${q.g?`<input type="text" id="gi" inputmode="decimal" placeholder="Tu respuesta" value="${a??""}" oninput="E.a[E.i]=this.value.trim();if(!this.value.trim())delete E.a[E.i];sv('paa_e',E)">`:q.o.map((o,j)=>`<button class="opt ${a===j?"sel":""} ${p?(j==q.a?"ok":a===j?"no":""):""}" onclick="pk(${j})"><b>${"ABCD"[j]})</b> ${o}</button>`).join("")}
${p?`<p>💡 ${q.e}</p>`:""}</div>
<div class="qn">${Q.map((_,i)=>`<b class="${E.a[i]!==undefined?"a":""} ${E.f[i]?"fg":""} ${i==E.i?"cur":""}" onclick="E.i=${i};draw()">${i+1}</b>`).join("")}</div>
<div class="row"><button class="btn g" onclick="E.i=Math.max(0,E.i-1);draw()">←</button><button class="btn g" onclick="E.f[E.i]=!E.f[E.i];sv('paa_e',E);draw()">🚩 Marcar</button><button class="btn g" onclick="E.i=Math.min(Q.length-1,E.i+1);draw()">→</button><button class="btn" onclick="if(confirm('¿Terminar el examen?'))fin()">Terminar ✔</button></div>`}
function pk(j){E.a[E.i]=j;sv("paa_e",E);draw()}
function ok(i){const q=Q[i],a=E.a[i];return q.g?a===q.g:a===q.a}
function fin(){E.done=true;sv("paa_e",E);clearInterval(tmr);res()}
function res(){const S={};Q.forEach((q,i)=>{S[q.s]=S[q.s]||[0,0];S[q.s][1]++;if(ok(i))S[q.s][0]++});
const c=Q.filter((_,i)=>ok(i)).length,pc=Math.round(c/Q.length*100),col=pc>=70?"#10b981":pc>=50?"#f59e0b":"#ef4444",C=2*Math.PI*60;
app.innerHTML=`<div class="card fade" style="text-align:center"><svg class="ring" viewBox="0 0 150 150"><circle cx="75" cy="75" r="60" fill="none" stroke="var(--bd)" stroke-width="14"/><circle cx="75" cy="75" r="60" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C*pc/100} ${C}" transform="rotate(-90 75 75)"/><text x="75" y="83" text-anchor="middle" font-size="30" font-weight="800" fill="currentColor">${pc}%</text></svg>
<h2 style="margin:6px">${c} de ${Q.length} correctas</h2><p>${pc>=80?"🔥 Nivel excelente":pc>=60?"👍 Buen camino, afina los detalles":"💪 Repasa la guía y reintenta"}</p></div>
<h3>Por sección</h3>${Object.entries(S).map(([k,v])=>`<div class="card" style="margin:8px 0"><div class="row"><b>${k}</b><span>${v[0]}/${v[1]}</span></div><div class="bar"><i style="width:${v[0]/v[1]*100}%;background:${v[0]/v[1]>=.7?"#10b981":"#ef4444"}"></i></div></div>`).join("")}
<h3>Revisión</h3>${Q.map((q,i)=>`<details style="--c:${ok(i)?"#10b981":"#ef4444"}"><summary>${ok(i)?"✅":"❌"} ${i+1}. ${q.s}</summary><p>${q.q}</p><p><b>Correcta:</b> ${q.g??q.o[q.a]}<br><b>Tu respuesta:</b> ${E.a[i]===undefined?"—":q.g?E.a[i]:q.o[E.a[i]]}</p><p>💡 ${q.e}</p></details>`).join("")}
<button class="btn" onclick="E=null;sv('paa_e',null);exam()">🔄 Nuevo intento</button>`}
$("#th").onclick=()=>{const r=document.documentElement,d=r.dataset.theme=="dark"||(!r.dataset.theme&&matchMedia("(prefers-color-scheme:dark)").matches);r.dataset.theme=d?"light":"dark"};
nav();home();
