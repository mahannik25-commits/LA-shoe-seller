function safeGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function safeSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
const meta = { game: "LA Fashion Life", minPlayers: 1, maxPlayers: 1 };

const ITEMS = [
  { id:"tee_white", name:"Classic white tee", category:"tops", slot:"top", price:45, wholesale:22, color:"#e9e7df", shape:"tee" },
  { id:"tee_black", name:"Black graphic tee", category:"tops", slot:"top", price:55, wholesale:27, color:"#22252b", shape:"tee" },
  { id:"tee_coral", name:"LA sunset tee", category:"tops", slot:"top", price:60, wholesale:30, color:"#ed8069", shape:"tee" },
  { id:"hoodie_blue", name:"Ocean blue hoodie", category:"tops", slot:"top", price:95, wholesale:48, color:"#3b7396", shape:"hoodie" },
  { id:"hoodie_cream", name:"Cream hoodie", category:"tops", slot:"top", price:100, wholesale:50, color:"#d6c8a8", shape:"hoodie" },
  { id:"tank_gray", name:"Ribbed tank top", category:"tops", slot:"top", price:35, wholesale:17, color:"#777d83", shape:"tank" },
  { id:"undershirt", name:"Basic undershirt", category:"tops", slot:"top", price:25, wholesale:12, color:"#f3f1e9", shape:"tank" },
  { id:"jeans_blue", name:"Straight blue jeans", category:"bottoms", slot:"bottom", price:85, wholesale:42, color:"#42678a", shape:"pants" },
  { id:"jeans_black", name:"Black denim jeans", category:"bottoms", slot:"bottom", price:90, wholesale:45, color:"#272b32", shape:"pants" },
  { id:"cargo_olive", name:"Olive cargo pants", category:"bottoms", slot:"bottom", price:105, wholesale:52, color:"#737c55", shape:"pants" },
  { id:"shorts_sand", name:"Sand chino shorts", category:"bottoms", slot:"bottom", price:58, wholesale:29, color:"#c4ad84", shape:"shorts" },
  { id:"shorts_black", name:"Black street shorts", category:"bottoms", slot:"bottom", price:55, wholesale:27, color:"#292d33", shape:"shorts" },
  { id:"underwear_navy", name:"Navy boxer shorts", category:"underwear", slot:"underwear", price:22, wholesale:10, color:"#33465f", shape:"underwear" },
  { id:"cap_black", name:"LA black cap", category:"hats", slot:"hat", price:38, wholesale:18, color:"#20242a", shape:"cap" },
  { id:"cap_red", name:"Red baseball cap", category:"hats", slot:"hat", price:40, wholesale:19, color:"#bd5149", shape:"cap" },
  { id:"beanie", name:"Charcoal beanie", category:"hats", slot:"hat", price:32, wholesale:15, color:"#444950", shape:"beanie" },
  { id:"glasses_black", name:"Black sunglasses", category:"glasses", slot:"glasses", price:48, wholesale:23, color:"#20252b", shape:"glasses" },
  { id:"glasses_gold", name:"Gold frame shades", category:"glasses", slot:"glasses", price:65, wholesale:32, color:"#c49b50", shape:"glasses" },
  { id:"sneakers_white", name:"White street sneakers", category:"shoes", slot:"shoes", price:110, wholesale:55, color:"#e8e6dc", shape:"sneakers" },
  { id:"sneakers_red", name:"Red court sneakers", category:"shoes", slot:"shoes", price:125, wholesale:62, color:"#bd5149", shape:"sneakers" },
  { id:"boots_brown", name:"Brown city boots", category:"shoes", slot:"shoes", price:145, wholesale:72, color:"#76543c", shape:"boots" },
  { id:"watch_silver", name:"Silver wristwatch", category:"watches", slot:"watch", price:135, wholesale:67, color:"#b9c0c5", shape:"watch" },
  { id:"watch_black", name:"Black sport watch", category:"watches", slot:"watch", price:90, wholesale:44, color:"#282c31", shape:"watch" },
  { id:"bag_canvas", name:"Canvas shoulder bag", category:"bags", slot:"bag", price:75, wholesale:36, color:"#b49b73", shape:"bag" },
  { id:"bag_black", name:"Black crossbody bag", category:"bags", slot:"bag", price:88, wholesale:43, color:"#252a30", shape:"bag" },
];
const STARTER = ["tee_white","jeans_blue","sneakers_white"];
const slots = ["top","bottom","underwear","hat","glasses","shoes","watch","bag"];
const itemById = (id) => ITEMS.find((item) => item.id === id);

function setup(players) {
  const owner = players[0];
  return {
    owner,
    cash: 500,
    lifetimeSales: 0,
    itemsSold: 0,
    inventory: ITEMS.map((item) => ({ id: item.id, qty: 5 })),
    wardrobe: [...STARTER],
    outfit: { top:"tee_white", bottom:"jeans_blue", shoes:"sneakers_white", underwear:null, hat:null, glasses:null, watch:null, bag:null },
    lastMessage: "Welcome to Los Angeles! Your streetwear shop is ready.",
    lastAction: "welcome",
  };
}

function validateAction(state, playerId, action) {
  if (!state || playerId !== state.owner) return { ok:false, error:"This shop belongs to another player." };
  if (!action || typeof action.type !== "string") return { ok:false, error:"Invalid action." };
  const item = itemById(action.itemId);
  const stock = state.inventory.find((entry) => entry.id === action.itemId);
  if (action.type === "buy") {
    if (!item || !stock) return { ok:false, error:"That item is not in the catalogue." };
    if (stock.qty < 1) return { ok:false, error:"Out of stock. Restock it first." };
    if (state.cash < item.price) return { ok:false, error:"Not enough cash." };
    if (state.wardrobe.includes(item.id)) return { ok:false, error:"You already own this item." };
    return { ok:true };
  }
  if (action.type === "equip") {
    if (!item || !state.wardrobe.includes(item.id)) return { ok:false, error:"Buy this item before wearing it." };
    return { ok:true };
  }
  if (action.type === "sell") {
    if (!item || !stock || stock.qty < 1) return { ok:false, error:"No stock available for this sale." };
    return { ok:true };
  }
  if (action.type === "restock") {
    if (!item || !stock) return { ok:false, error:"Unknown product." };
    if (state.cash < item.wholesale * 3) return { ok:false, error:"Not enough cash to restock three pieces." };
    return { ok:true };
  }
  if (action.type === "unequip") {
    if (!slots.includes(action.slot)) return { ok:false, error:"Unknown outfit slot." };
    return { ok:true };
  }
  return { ok:false, error:"Unknown shop action." };
}

function applyAction(state, playerId, action) {
  const item = itemById(action.itemId);
  if (action.type === "buy") {
    const inventory = state.inventory.map((entry) => entry.id === item.id ? {...entry,qty:entry.qty-1} : entry);
    return { ...state, inventory, cash:state.cash-item.price, wardrobe:[...state.wardrobe,item.id], lastMessage:`Added ${item.name} to your wardrobe.`, lastAction:"buy" };
  }
  if (action.type === "equip") {
    return { ...state, outfit:{...state.outfit,[item.slot]:item.id}, lastMessage:`You're wearing ${item.name}.`, lastAction:"equip" };
  }
  if (action.type === "unequip") {
    return { ...state, outfit:{...state.outfit,[action.slot]:null}, lastMessage:`Removed ${action.slot}.`, lastAction:"equip" };
  }
  if (action.type === "sell") {
    const inventory = state.inventory.map((entry) => entry.id === item.id ? {...entry,qty:entry.qty-1} : entry);
    return { ...state, inventory, cash:state.cash+item.price, lifetimeSales:state.lifetimeSales+item.price, itemsSold:state.itemsSold+1, lastMessage:`Customer bought ${item.name} for $${item.price}!`, lastAction:"sale" };
  }
  if (action.type === "restock") {
    const inventory = state.inventory.map((entry) => entry.id === item.id ? {...entry,qty:entry.qty+3} : entry);
    return { ...state, inventory, cash:state.cash-item.wholesale*3, lastMessage:`Restocked 3 × ${item.name}.`, lastAction:"restock" };
  }
  return state;
}

function isGameOver() { return { over:false }; }
function viewFor(state) {
  return { cash:state.cash, lifetimeSales:state.lifetimeSales, itemsSold:state.itemsSold, inventory:state.inventory, wardrobe:state.wardrobe, outfit:state.outfit, lastMessage:state.lastMessage, lastAction:state.lastAction, catalogue:ITEMS };
}

function playerId(){const k="la-fashion-player";let v=safeGet(k);if(!v){v="shop-"+Math.random().toString(36).slice(2,11);safeSet(k,v)}return v}
const ownerId=playerId();
let gameState=null;
try{gameState=JSON.parse(safeGet("la-fashion-state")||"null")}catch(e){}
if(!gameState||gameState.owner!==ownerId)gameState=setup([ownerId]);
let view=viewFor(gameState,ownerId);
function send(action){const check=validateAction(gameState,ownerId,action);if(!check.ok){setStatus(check.error,true);return}gameState=applyAction(gameState,ownerId,action);safeSet("la-fashion-state",JSON.stringify(gameState));view=viewFor(gameState,ownerId);renderUI()}
const $=s=>document.querySelector(s), statusEl=$("#status");
function setStatus(t,error=false){statusEl.textContent=t;statusEl.style.color=error?"#ff9b91":"#fff"}
function hideLoading(){const l=$("#loading");if(l.style.opacity!=="0"){l.style.opacity="0";setTimeout(()=>l.remove(),550)}}
const tabs=[...document.querySelectorAll(".tab")];let activeTab="shop";
function money(n){return "$"+Number(n||0).toLocaleString("en-US")}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]))}
function renderUI(){if(!view)return;setStatus(view.lastMessage||"Your shop is open.");$("#cash").textContent=money(view.cash);$("#sales").textContent=money(view.lifetimeSales);$("#sold").textContent=view.itemsSold;$("#panelTitle").textContent=activeTab==="shop"?"The shop floor":"Your wardrobe";$("#panelSubtitle").textContent=activeTab==="shop"?"Sell stock to customers, buy pieces for yourself, and restock.":"Mix and match every piece you own.";tabs.forEach(t=>t.classList.toggle("active",t.dataset.tab===activeTab));const list=$("#itemList");list.innerHTML="";const items=view.catalogue||[];const owned=new Set(view.wardrobe||[]);const stocks=new Map((view.inventory||[]).map(x=>[x.id,x.qty]));const outfit=view.outfit||{};const filtered=items.filter(it=>activeTab==="shop"||owned.has(it.id));if(!filtered.length){list.innerHTML='<div style="padding:25px;text-align:center;color:#aab4bd">Your wardrobe is empty. Buy your first look in Shop stock.</div>';return}for(const it of filtered){const qty=stocks.get(it.id)||0;const isOwned=owned.has(it.id);const equipped=Object.values(outfit).includes(it.id);const el=document.createElement("div");el.className="item";el.innerHTML=`<div class="swatch" style="background:${esc(it.color)}">${iconFor(it.category)}</div><div><strong>${esc(it.name)}</strong><small>${esc(it.category)} · ${activeTab==="shop"?`${qty} in stock · ${money(it.price)}`:equipped?"Currently wearing":"Owned"}</small></div><div class="item-actions">${activeTab==="shop"?`<button class="mini" data-act="sell" data-id="${it.id}" ${qty<1?"disabled":""}>Sell ${money(it.price)}</button><button class="mini alt" data-act="buy" data-id="${it.id}" ${isOwned||qty<1||view.cash<it.price?"disabled":""}>Buy ${money(it.price)}</button><button class="mini alt" data-act="restock" data-id="${it.id}" ${view.cash<it.wholesale*3?"disabled":""}>+3 stock</button>`:`<button class="mini ${equipped?"alt":""}" data-act="equip" data-id="${it.id}">${equipped?"Wearing":"Wear it"}</button>`}</div>`;list.append(el)} }
function iconFor(cat){return ({tops:"👕",bottoms:"👖",underwear:"🩳",hats:"🧢",glasses:"🕶️",shoes:"👟",watches:"⌚",bags:"👜"})[cat]||"✦"}
tabs.forEach(t=>t.addEventListener("click",()=>{activeTab=t.dataset.tab;renderUI()}));$("#itemList").addEventListener("click",e=>{const b=e.target.closest("button[data-act]");if(!b||b.disabled)return;send({type:b.dataset.act,itemId:b.dataset.id})});
$("#panelToggle").addEventListener("click",()=>togglePanel());function togglePanel(){const p=$("#panel");p.classList.toggle("hidden");$("#panelToggle").classList.toggle("active",!p.classList.contains("hidden"))}
function setCamera(first){camera.first=first;$("#camFirst").classList.toggle("active",first);$("#camThird").classList.toggle("active",!first);$("#mobileCamera").textContent=first?"1P":"3P"}
$("#camFirst").onclick=()=>setCamera(true);$("#camThird").onclick=()=>setCamera(false);$("#mobileCamera").onclick=()=>setCamera(!camera.first);$("#mobileInteract").onclick=interact;
function interact(){const d=Math.hypot(player.x,player.z+5.3);if(d<4.4){togglePanel();setStatus("Shop counter: sell stock, restock, or choose a new outfit.")}else{setStatus("Walk up to the clothing stall to manage your shop.")}}
window.addEventListener("keydown",e=>{if(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();if(e.code==="KeyC")setCamera(!camera.first);if(e.code==="KeyI")togglePanel();if(e.code==="KeyE")interact();keys.add(e.code)});window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",()=>keys.clear());
const keys=new Set();const player={x:0,z:2.5,yaw:0,pitch:-.06};const camera={first:false,yaw:0,pitch:-.08};
let drag=null;const canvas=$("#scene");canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId)});canvas.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;camera.yaw-=dx*.004;camera.pitch=Math.max(-.7,Math.min(.35,camera.pitch+dy*.003));player.yaw=camera.yaw});canvas.addEventListener("pointerup",()=>drag=null);canvas.addEventListener("pointercancel",()=>drag=null);
document.querySelectorAll(".mobile-pad button").forEach(b=>{const code={up:"KeyW",down:"KeyS",left:"KeyA",right:"KeyD"}[b.dataset.dir];const down=e=>{e.preventDefault();keys.add(code)},up=e=>{e.preventDefault();keys.delete(code)};b.addEventListener("pointerdown",down);b.addEventListener("pointerup",up);b.addEventListener("pointerleave",up);b.addEventListener("pointercancel",up)});

// Lightweight WebGL renderer: procedural 3D city and modular character, no external libraries.
const gl=canvas.getContext("webgl",{antialias:true,alpha:false});let program,loc={};
const vs=`attribute vec3 aPos;attribute vec3 aNormal;uniform mat4 uMVP;uniform mat4 uModel;varying vec3 vN;varying vec3 vP;void main(){vec4 w=uModel*vec4(aPos,1.0);vP=w.xyz;vN=mat3(uModel)*aNormal;gl_Position=uMVP*vec4(aPos,1.0);}`;
const fs=`precision mediump float;uniform vec3 uColor;varying vec3 vN;varying vec3 vP;void main(){vec3 n=normalize(vN);vec3 light=normalize(vec3(-.45,.85,.35));float d=max(dot(n,light),0.0);float hemi=.68+.20*max(n.y,0.0);vec3 c=uColor*(hemi+d*.28);float fog=smoothstep(32.0,72.0,length(vP.xz));vec3 sky=vec3(.68,.79,.80);gl_FragColor=vec4(mix(c,sky,fog*.55),1.0);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function initGL(){if(!gl){setStatus("This browser does not support WebGL.",true);return false}program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));gl.useProgram(program);loc={pos:gl.getAttribLocation(program,"aPos"),normal:gl.getAttribLocation(program,"aNormal"),mvp:gl.getUniformLocation(program,"uMVP"),model:gl.getUniformLocation(program,"uModel"),color:gl.getUniformLocation(program,"uColor")};return true}
function mesh(data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return {buffer:b,count:data.length/6}}
function face(out,a,b,c,n){for(const p of [a,b,c])out.push(p[0],p[1],p[2],n[0],n[1],n[2])}
function makeCube(){const o=[],v=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];const fs=[[0,1,2,3,[0,0,-1]],[5,4,7,6,[0,0,1]],[4,0,3,7,[-1,0,0]],[1,5,6,2,[1,0,0]],[3,2,6,7,[0,1,0]],[4,5,1,0,[0,-1,0]]];for(const f of fs){const n=f[4];face(o,v[f[0]],v[f[1]],v[f[2]],n);face(o,v[f[0]],v[f[2]],v[f[3]],n)}return mesh(o)}
function makeSphere(){const o=[],lat=12,lon=16;for(let y=0;y<lat;y++){const a=y*Math.PI/lat,b=(y+1)*Math.PI/lat;for(let x=0;x<lon;x++){const c=x*2*Math.PI/lon,d=(x+1)*2*Math.PI/lon;const p=(u,v)=>[Math.sin(v)*Math.cos(u),Math.cos(v),Math.sin(v)*Math.sin(u)];const p1=p(c,a),p2=p(c,b),p3=p(d,b),p4=p(d,a);face(o,p1,p2,p3,p1);face(o,p1,p3,p4,p1)}}return mesh(o)}
const cube=initGL()?makeCube():null,sphere=gl?makeSphere():null;
function I(){return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
function mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function tr(x,y,z){const m=I();m[12]=x;m[13]=y;m[14]=z;return m}
function sc(x,y,z){const m=I();m[0]=x;m[5]=y;m[10]=z;return m}
function ry(a){const m=I(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m}
function rx(a){const m=I(),c=Math.cos(a),s=Math.sin(a);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2),m=new Array(16).fill(0);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m}
function look(eye,center,up){const z=norm(sub(eye,center)),x=norm(cross(up,z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function draw(shape,model,color,vp){gl.bindBuffer(gl.ARRAY_BUFFER,shape.buffer);gl.enableVertexAttribArray(loc.pos);gl.vertexAttribPointer(loc.pos,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(loc.normal);gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,24,12);gl.uniformMatrix4fv(loc.model,false,new Float32Array(model));gl.uniformMatrix4fv(loc.mvp,false,new Float32Array(mul(vp,model)));gl.uniform3fv(loc.color,new Float32Array(color));gl.drawArrays(gl.TRIANGLES,0,shape.count)}
function hex(h){const n=parseInt(h.slice(1),16);return [((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255]}
function box(x,y,z,sx,sy,sz,color,rot=0){let m=mul(tr(x,y,z),mul(ry(rot),sc(sx,sy,sz)));draw(cube,m,Array.isArray(color)?color:hex(color),vp)}
function ball(x,y,z,sx,sy,sz,color){draw(sphere,mul(tr(x,y,z),sc(sx,sy,sz)),Array.isArray(color)?color:hex(color),vp)}
let vp=I();
function world(){box(0,-.18,0,90,.3,90,"#c5bca8");box(0,-.015,0,7,.04,90,"#555b5d");box(-5.6,.0,0,4,.08,90,"#d8d0bd");box(5.6,.0,0,4,.08,90,"#d8d0bd");for(let z=-40;z<=40;z+=5){box(0,.01,z,.12,.025,2.2,"#e9d9a5")}
  // Downtown blocks and storefronts
  const buildings=[[-13,-14,7,12,7,"#d6c4aa"],[-23,-22,9,17,8,"#aebec0"],[13,-17,8,14,7,"#d8bda7"],[24,-25,9,18,9,"#b5c2bd"],[-15,12,8,13,8,"#c4b6a3"],[17,13,10,16,9,"#d4c9b3"],[-25,23,8,12,7,"#b5c2c2"],[26,25,9,15,8,"#d9c4a9"],[-9,31,7,18,8,"#b9c6c6"],[10,34,8,20,8,"#d0bba5"]];
  for(const [x,z,w,h,d,c] of buildings){box(x,h/2,z,w,h,d,c);for(let yy=2;yy<h-1;yy+=2.8)for(let xx=-w/2+1;xx<w/2-0.6;xx+=2){box(x+xx,yy,z-d/2-.025,.85,1.15,.06,"#6b929b")};box(x,h+.15,z,w+.35,.3,d+.35,"#8c928d")}
  // Palm trees
  for(const [x,z] of [[-8,-10],[8,-10],[-9,8],[9,8],[-28,-4],[28,4],[-29,16],[29,-16],[-8,27],[8,27]]){box(x,2.2,z,.32,4.4,.32,"#8c6849");for(let i=0;i<7;i++){const a=i*Math.PI*2/7;box(x+Math.cos(a)*1.0,4.35+Math.sin(a)*.12,z+Math.sin(a)*1.0,2.2,.13,.42,"#4c8664",a)}ball(x,4.3,z,.35,.25,.35,"#4c8664")}
  // Shop stall at the central boulevard
  box(0,1.3,-5.5,6.4,2.6,.22,"#e8d7bd");box(0,2.75,-5.5,7,.28,1.25,"#e77f68");box(0,1.1,-5.28,5.5,.3,.28,"#916c50");box(-2.4,1.8,-5.28,.95,1.1,.2,"#3f6f88");box(-.8,1.8,-5.28,.95,1.1,.2,"#d0b17a");box(.8,1.8,-5.28,.95,1.1,.2,"#4d7760");box(2.4,1.8,-5.28,.95,1.1,.2,"#c66f61");box(0,3.25,-5.5,2.2,.55,.12,"#26343b");
  // Pavement, crosswalks and distant hills
  for(let i=-3;i<=3;i++)box(i*1.15,.035,-9,.62,.035,1.6,"#eee4d1");for(let i=0;i<8;i++)ball(-42+i*12,5+(i%3)*1.5,-43,9,7,12,"#79988d");
}
function character(){if(camera.first)return;const o=view?.outfit||{};const item=id=>(view?.catalogue||[]).find(i=>i.id===id);const top=item(o.top),bottom=item(o.bottom),shoe=item(o.shoes),hat=item(o.hat),glass=item(o.glasses),watch=item(o.watch),bag=item(o.bag),under=item(o.underwear);const skin="#c99070",shirt=top?.color||"#e9e7df",pants=bottom?.color||"#42678a",shoes=shoe?.color||"#e8e6dc";const x=player.x,z=player.z,rot=player.yaw;
  // torso, hips and head
  const base=mul(tr(x,0,z),ry(rot));const part=(px,py,pz,sx,sy,sz,col)=>draw(sphere,mul(base,mul(tr(px,py,pz),sc(sx,sy,sz))),hex(col));
  part(0,1.38,0,.36,.48,.22,shirt);part(0,.93,0,.29,.2,.2,pants);part(0,2.02,0,.22,.27,.21,skin);
  // neck and ears
  part(0,1.78,0,.09,.12,.1,skin);part(-.225,2.02,0,.05,.07,.05,skin);part(.225,2.02,0,.05,.07,.05,skin);
  // hair and face detail
  part(0,2.22,-.015,.225,.105,.22,"#332923");part(-.08,2.04,.195,.025,.018,.012,"#2c2723");part(.08,2.04,.195,.025,.018,.012,"#2c2723");
  // arms and hands
  for(const side of [-1,1]){part(side*.43,1.4,0,.12,.34,.13,shirt);part(side*.46,1.02,.015,.085,.1,.09,skin);}
  // legs and footwear
  for(const side of [-1,1]){const legH=bottom?.shape==="shorts"?.33:.53;part(side*.16,.57,0,.145,legH,.16,pants);part(side*.16,.13,.055,.17,.13,.27,shoes);}
  if(under&&!bottom)part(0,.83,0,.3,.12,.21,under.color);
  if(hat){if(hat.shape==="cap"){part(0,2.3,0,.25,.1,.25,hat.color);part(0,2.26,.16,.22,.035,.18,hat.color)}else part(0,2.29,0,.235,.12,.23,hat.color)}
  if(glass){box(x,2.04,z+.215,.38,.065,.055,glass.color,rot)}
  if(watch)box(x+.49,1.04,z+.02,.13,.1,.1,watch.color,rot);
  if(bag){box(x-.42,1.25,z-.12,.22,.32,.13,bag.color,rot)}
}
function render(){if(!gl||!program)return;const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,1.7);if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr)}gl.viewport(0,0,canvas.width,canvas.height);gl.enable(gl.DEPTH_TEST);gl.clearColor(.67,.79,.81,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const yaw=camera.yaw,pitch=camera.pitch;let eye,center;if(camera.first){eye=[player.x,1.68,player.z];center=[player.x+Math.sin(yaw)*Math.cos(pitch),1.68+Math.sin(pitch),player.z-Math.cos(yaw)*Math.cos(pitch)]}else{eye=[player.x-Math.sin(yaw)*6,3.1+Math.max(0,pitch)*2,player.z+Math.cos(yaw)*6];center=[player.x,1.25,player.z]};const proj=persp(Math.PI/3,canvas.width/canvas.height,.1,120);vp=mul(proj,look(eye,center,[0,1,0]));world();character();}
let last=0;function frame(t){const dt=Math.min((t-last)/1000||0,.04);last=t;const forward=(keys.has("KeyW")||keys.has("ArrowUp")?1:0)-(keys.has("KeyS")||keys.has("ArrowDown")?1:0);const side=(keys.has("KeyD")||keys.has("ArrowRight")?1:0)-(keys.has("KeyA")||keys.has("ArrowLeft")?1:0);if(forward||side){const a=camera.yaw;const speed=4.2*dt;player.x+=(Math.sin(a)*forward+Math.cos(a)*side)*speed;player.z+=(-Math.cos(a)*forward+Math.sin(a)*side)*speed;player.x=Math.max(-34,Math.min(34,player.x));player.z=Math.max(-34,Math.min(38,player.z));if(!camera.first)player.yaw=camera.yaw;}render();requestAnimationFrame(frame)}
if(gl){requestAnimationFrame(frame);setStatus("Explore the boulevard. Walk to the clothing stall and press E.")}renderUI();hideLoading();
