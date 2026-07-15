"use strict";

/* ---------- CONFIG ---------- */
const WA_NUMBER = "50250662495";          // +502 5066 2495
const ADMIN_PASSWORD = "Veggie_admin@2026";
const MIN_ORDER = 20;
const STORE_KEY = "veggiestore_catalog_v1";

const TYPES = [
  { id:"fruta",   label:"Frutas",   tab:"🍓 Frutas" },
  { id:"verdura", label:"Verduras", tab:"🥦 Verduras" },
  { id:"especia", label:"Especias", tab:"🌿 Especias" },
];
const UNITS = ["unidad","pack","manojo","libra","media libra"];

const DEFAULT_CATALOG = [
  // FRUTAS
  { id:"f1", name:"Banano",   emoji:"🍌", type:"fruta", unit:"libra",  price:4 },
  { id:"f2", name:"Manzana",  emoji:"🍎", type:"fruta", unit:"libra",  price:9 },
  { id:"f3", name:"Fresa",    emoji:"🍓", type:"fruta", unit:"libra",  price:15 },
  { id:"f4", name:"Piña",     emoji:"🍍", type:"fruta", unit:"unidad", price:12 },
  { id:"f5", name:"Sandía",   emoji:"🍉", type:"fruta", unit:"unidad", price:25 },
  { id:"f6", name:"Aguacate", emoji:"🥑", type:"fruta", unit:"unidad", price:5 },
  { id:"f7", name:"Limón",    emoji:"🍋", type:"fruta", unit:"libra",  price:6 },
  { id:"f8", name:"Mango",    emoji:"🥭", type:"fruta", unit:"unidad", price:4 },
  { id:"f9", name:"Naranja",  emoji:"🍊", type:"fruta", unit:"libra",  price:7 },
  { id:"f10",name:"Uvas",     emoji:"🍇", type:"fruta", unit:"libra",  price:18 },
  { id:"f11",name:"Melón",    emoji:"🍈", type:"fruta", unit:"unidad", price:10 },
  // VERDURAS
  { id:"v1", name:"Tomate",         emoji:"🍅", type:"verdura", unit:"libra",  price:5 },
  { id:"v2", name:"Zanahoria",      emoji:"🥕", type:"verdura", unit:"libra",  price:4 },
  { id:"v3", name:"Brócoli",        emoji:"🥦", type:"verdura", unit:"unidad", price:7 },
  { id:"v4", name:"Lechuga",        emoji:"🥬", type:"verdura", unit:"unidad", price:6 },
  { id:"v5", name:"Papa",           emoji:"🥔", type:"verdura", unit:"libra",  price:5 },
  { id:"v6", name:"Cebolla",        emoji:"🧅", type:"verdura", unit:"libra",  price:6 },
  { id:"v7", name:"Ajo",            emoji:"🧄", type:"verdura", unit:"pack",   price:8 },
  { id:"v8", name:"Pepino",         emoji:"🥒", type:"verdura", unit:"unidad", price:3 },
  { id:"v9", name:"Chile pimiento", emoji:"🫑", type:"verdura", unit:"unidad", price:3 },
  { id:"v10",name:"Elote",          emoji:"🌽", type:"verdura", unit:"unidad", price:3 },
  { id:"v11",name:"Chile picante",  emoji:"🌶️", type:"verdura", unit:"pack",   price:5 },
  { id:"v12",name:"Berenjena",      emoji:"🍆", type:"verdura", unit:"unidad", price:5 },
  // ESPECIAS
  { id:"e1", name:"Cilantro",    emoji:"🌿", type:"especia", unit:"manojo", price:3 },
  { id:"e2", name:"Perejil",     emoji:"🌿", type:"especia", unit:"manojo", price:3 },
  { id:"e3", name:"Hierbabuena", emoji:"🌿", type:"especia", unit:"manojo", price:3 },
  { id:"e4", name:"Jengibre",    emoji:"🫚", type:"especia", unit:"libra",  price:14 },
  { id:"e5", name:"Apio",        emoji:"🥬", type:"especia", unit:"manojo", price:4 },
];

/* ---------- STATE + PERSISTENCE ---------- */
let catalog = loadCatalog();
let cart = {};            // { itemId: qty } — session only
let adminUnlocked = false;

function loadCatalog(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw){ const parsed = JSON.parse(raw); if(Array.isArray(parsed) && parsed.length) return parsed; }
  }catch(e){ /* storage unavailable (e.g. preview) — use defaults */ }
  return DEFAULT_CATALOG.map(o => ({...o}));
}
function saveCatalog(){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(catalog)); return true; }
  catch(e){ return false; }
}
const money = n => "Q" + Number(n||0).toFixed(2);
const byId  = id => catalog.find(x => x.id === id);
function uid(){ return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2,6); }

/* ---------- CART TOTALS ---------- */
function cartEntries(){
  return Object.keys(cart)
    .map(id => ({ item: byId(id), qty: cart[id] }))
    .filter(e => e.item && e.qty > 0);
}
function cartCount(){ return cartEntries().reduce((s,e)=>s+e.qty,0); }
function cartTotal(){ return cartEntries().reduce((s,e)=>s+e.qty*e.item.price,0); }

function addToCart(id, delta){
  const cur = cart[id] || 0;
  const next = Math.max(0, cur + delta);
  if(next === 0) delete cart[id]; else cart[id] = next;
  renderCatalog();
  renderCartBar();
  if(document.getElementById("orderOverlay").classList.contains("show")) renderOrder();
}

/* ---------- TABS ---------- */
function activeTypes(){
  return TYPES.filter(t => catalog.some(i => i.type === t.id));
}
function renderTabs(){
  const el = document.getElementById("tabs");
  el.innerHTML = "";
  activeTypes().forEach((t,i) => {
    const b = document.createElement("button");
    b.className = "tab" + (i===0 ? " active" : "");
    b.textContent = t.tab;
    b.dataset.type = t.id;
    b.addEventListener("click", () => {
      const sec = document.getElementById("sec-"+t.id);
      if(sec) sec.scrollIntoView({ behavior:"smooth", block:"start" });
    });
    el.appendChild(b);
  });
}

/* ---------- CATALOG ---------- */
function renderCatalog(){
  const main = document.getElementById("catalog");
  const term = document.getElementById("search").value.trim().toLowerCase();
  main.innerHTML = "";

  const matches = catalog.filter(i =>
    !term ||
    i.name.toLowerCase().includes(term) ||
    i.type.toLowerCase().includes(term) ||
    i.unit.toLowerCase().includes(term)
  );

  if(matches.length === 0){
    main.innerHTML =
      '<div class="empty-state"><div class="big">🧺</div>'+
      '<h3>Sin resultados</h3><p>No encontramos "'+escapeHtml(term)+'". Prueba con otro nombre.</p></div>';
    return;
  }

  activeTypes().forEach(t => {
    const items = matches.filter(i => i.type === t.id);
    if(items.length === 0) return;

    const sec = document.createElement("section");
    sec.className = "cat-section";
    sec.id = "sec-" + t.id;
    sec.innerHTML =
      '<div class="cat-head"><h2>'+t.tab+'</h2>'+
      '<span class="count">'+items.length+' artículo'+(items.length!==1?"s":"")+'</span></div>';

    const grid = document.createElement("div");
    grid.className = "grid";
    items.forEach(item => grid.appendChild(cardEl(item)));
    sec.appendChild(grid);
    main.appendChild(sec);
  });
}

function cardEl(item){
  const qty = cart[item.id] || 0;
  const card = document.createElement("article");
  card.className = "card" + (qty>0 ? " in-cart" : "");

  card.innerHTML =
    '<div class="emoji">'+item.emoji+'</div>'+
    '<div class="name">'+escapeHtml(item.name)+'</div>'+
    '<div class="meta"><span class="badge '+item.type+'">'+item.type+'</span>'+
      '<span class="unit">por '+escapeHtml(item.unit)+'</span></div>'+
    '<div class="price">'+money(item.price)+' <small>/ '+escapeHtml(item.unit)+'</small></div>';

  if(qty > 0){
    const stepper = document.createElement("div");
    stepper.className = "stepper";
    stepper.innerHTML =
      '<button class="step-btn step-minus" aria-label="Quitar uno">−</button>'+
      '<span class="qty">'+qty+'</span>'+
      '<button class="step-btn step-plus" aria-label="Agregar uno">+</button>';
    stepper.querySelector(".step-minus").addEventListener("click", ()=>addToCart(item.id,-1));
    stepper.querySelector(".step-plus").addEventListener("click", ()=>addToCart(item.id,1));
    card.appendChild(stepper);
  } else {
    const add = document.createElement("button");
    add.className = "add-full";
    add.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg> Agregar';
    add.addEventListener("click", ()=>addToCart(item.id,1));
    card.appendChild(add);
  }
  return card;
}

/* ---------- CART BAR ---------- */
function renderCartBar(){
  const bar = document.getElementById("cartBar");
  const count = cartCount();
  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = money(cartTotal());
  document.getElementById("cartItemsLabel").textContent =
    count + " artículo" + (count!==1 ? "s" : "");
  bar.classList.toggle("show", count > 0);
}

/* ---------- ORDER DETAIL ---------- */
function renderOrder(){
  const body = document.getElementById("orderBody");
  const entries = cartEntries();

  if(entries.length === 0){
    body.innerHTML =
      '<div class="empty-state"><div class="big">🛒</div>'+
      '<h3>Tu pedido está vacío</h3><p>Agrega productos del catálogo para continuar.</p></div>';
    return;
  }

  const total = cartTotal();
  let lines = "";
  entries.forEach(e => {
    lines +=
      '<div class="r-line" data-id="'+e.item.id+'">'+
        '<span class="r-emoji">'+e.item.emoji+'</span>'+
        '<div class="r-info">'+
          '<div class="r-name">'+escapeHtml(e.item.name)+'</div>'+
          '<div class="r-calc">'+e.qty+' '+escapeHtml(e.item.unit)+' × '+money(e.item.price)+'</div>'+
          '<div class="r-qty-ctrl">'+
            '<button class="ro-minus" aria-label="Quitar uno">−</button>'+
            '<span class="rq">'+e.qty+'</span>'+
            '<button class="ro-plus" aria-label="Agregar uno">+</button>'+
            '<button class="r-remove">Quitar</button>'+
          '</div>'+
        '</div>'+
        '<div class="r-sub">'+money(e.qty*e.item.price)+'</div>'+
      '</div>';
  });

  const minWarn = total < MIN_ORDER
    ? '<div class="min-warn">🛵 El pedido mínimo para envío es Q20. Te faltan '+money(MIN_ORDER-total)+' para alcanzarlo.</div>'
    : '';

  body.innerHTML =
    '<div class="receipt">'+
      '<div class="receipt-title">🥬 Veggie Store</div>'+
      '<div class="receipt-sub">Resumen del pedido</div>'+
      lines +
      '<div class="r-total"><span class="lbl">Total</span><span class="amt">'+money(total)+'</span></div>'+
    '</div>'+
    minWarn +
    orderFormHtml();

  // line item controls
  body.querySelectorAll(".r-line").forEach(row => {
    const id = row.dataset.id;
    row.querySelector(".ro-minus").addEventListener("click", ()=>addToCart(id,-1));
    row.querySelector(".ro-plus").addEventListener("click", ()=>addToCart(id,1));
    row.querySelector(".r-remove").addEventListener("click", ()=>{ delete cart[id]; renderCatalog(); renderCartBar(); renderOrder(); });
  });

  document.getElementById("waSend").addEventListener("click", sendWhatsApp);
}

function orderFormHtml(){
  const days = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
  return (
  '<div class="form">'+
    '<h3>Datos de entrega</h3>'+
    '<p class="form-sub">Completa tus datos y envía el pedido por WhatsApp.</p>'+

    '<div class="field" id="fld-address">'+
      '<label for="in-address">Dirección o lote <span class="req">*</span></label>'+
      '<input type="text" id="in-address" placeholder="Ej. Lote 24, colonia Las Flores">'+
      '<div class="err-msg">Ingresa tu dirección o lote.</div>'+
    '</div>'+

    '<div class="field" id="fld-day">'+
      '<label for="in-day">Día de entrega <span class="req">*</span></label>'+
      '<select id="in-day"><option value="" selected disabled>Selecciona un día</option>'+
        days.map(d=>'<option value="'+d+'">'+d+'</option>').join("")+
      '</select>'+
      '<div class="err-msg">Selecciona el día de entrega.</div>'+
    '</div>'+

    '<div class="field" id="fld-slot">'+
      '<label>Franja horaria <span class="req">*</span></label>'+
      '<div class="radio-group two">'+
        '<label class="opt-box"><input type="radio" name="slot" value="Mañana (10:00 am a 1:30 pm)"><span>Mañana<small>10:00 am – 1:30 pm</small></span></label>'+
        '<label class="opt-box"><input type="radio" name="slot" value="Tarde (3:00 pm a 7:00 pm)"><span>Tarde<small>3:00 pm – 7:00 pm</small></span></label>'+
      '</div>'+
      '<div class="err-msg">Selecciona una franja horaria.</div>'+
    '</div>'+

    '<div class="field" id="fld-pay">'+
      '<label>Forma de pago <span class="req">*</span></label>'+
      '<div class="radio-group two">'+
        '<label class="opt-box"><input type="radio" name="pay" value="Efectivo"><span>💵 Efectivo</span></label>'+
        '<label class="opt-box"><input type="radio" name="pay" value="Transferencia"><span>🏦 Transferencia</span></label>'+
      '</div>'+
      '<div class="err-msg">Selecciona la forma de pago.</div>'+
    '</div>'+

    '<div class="field">'+
      '<label>Bolsas <span class="opt">(opcional)</span></label>'+
      '<label class="opt-box"><input type="checkbox" id="in-bags"><span>🛍️ Necesito bolsas para mi pedido</span></label>'+
    '</div>'+

    '<div class="field">'+
      '<label for="in-notes">Comentarios adicionales <span class="opt">(opcional)</span></label>'+
      '<textarea id="in-notes" placeholder="Ej. Tocar el timbre. Entregar a mi esposa. Casa verde en la esquina."></textarea>'+
    '</div>'+

    '<button class="wa-btn" id="waSend">'+
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.15-1.7-.85-2-.94-.26-.1-.45-.15-.65.15-.19.29-.74.94-.9 1.13-.17.19-.34.22-.63.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.04-.17-.29-.02-.45.13-.6.13-.13.3-.34.44-.51.15-.17.2-.29.3-.48.1-.19.05-.36-.02-.51-.07-.15-.65-1.57-.9-2.15-.24-.56-.48-.48-.65-.49h-.56c-.19 0-.51.07-.77.36-.26.29-1.01.99-1.01 2.41s1.04 2.8 1.18 2.99c.15.19 2.04 3.12 4.95 4.38.69.3 1.23.48 1.65.61.69.22 1.32.19 1.82.12.55-.08 1.7-.7 1.94-1.36.24-.67.24-1.24.17-1.36-.07-.12-.26-.19-.55-.34zM12 2a10 10 0 0 0-8.6 15.06L2 22l5.05-1.32A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3 .78.8-2.92-.2-.31A8.2 8.2 0 1 1 12 20.2z"/></svg>'+
      'Enviar mi pedido por WhatsApp'+
    '</button>'+
  '</div>');
}

/* ---------- VALIDATION + WHATSAPP ---------- */
function markInvalid(id, bad){ document.getElementById(id).classList.toggle("invalid", bad); }

function sendWhatsApp(){
  const entries = cartEntries();
  if(entries.length === 0) return;

  const address = document.getElementById("in-address").value.trim();
  const day     = document.getElementById("in-day").value;
  const slotEl  = document.querySelector('input[name="slot"]:checked');
  const payEl   = document.querySelector('input[name="pay"]:checked');
  const bags    = document.getElementById("in-bags").checked;
  const notes   = document.getElementById("in-notes").value.trim();

  const badAddr = !address, badDay = !day, badSlot = !slotEl, badPay = !payEl;
  markInvalid("fld-address", badAddr);
  markInvalid("fld-day", badDay);
  markInvalid("fld-slot", badSlot);
  markInvalid("fld-pay", badPay);

  if(badAddr || badDay || badSlot || badPay){
    const first = document.querySelector(".field.invalid");
    if(first) first.scrollIntoView({ behavior:"smooth", block:"center" });
    return;
  }

  const total = cartTotal();
  let msg = "🥬 *NUEVO PEDIDO — Veggie Store*\n\n";
  msg += "*Artículos:*\n";
  entries.forEach(e => {
    msg += "• " + e.qty + "x " + e.item.name + " (" + e.item.unit + ") — " + money(e.qty*e.item.price) + "\n";
  });
  msg += "\n*TOTAL: " + money(total) + "*\n";
  msg += "\n———————————\n";
  msg += "*Datos de entrega:*\n";
  msg += "📍 Dirección/Lote: " + address + "\n";
  msg += "📅 Día: " + day + "\n";
  msg += "🕐 Horario: " + slotEl.value + "\n";
  msg += "💵 Pago: " + payEl.value + "\n";
  msg += "🛍️ Bolsas: " + (bags ? "Sí, por favor" : "No") + "\n";
  if(notes) msg += "📝 Comentarios: " + notes + "\n";

  const url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  window.open(url, "_blank");
}

/* ---------- ADMIN ---------- */
function flashSaved(){
  const tag = document.getElementById("savedTag");
  tag.classList.add("show");
  clearTimeout(flashSaved._t);
  flashSaved._t = setTimeout(()=>tag.classList.remove("show"), 1400);
}
function commit(){ saveCatalog(); flashSaved(); }

function renderAdmin(){
  const list = document.getElementById("adminList");
  list.innerHTML = "";
  if(catalog.length === 0){
    list.innerHTML = '<div class="admin-empty">No hay artículos. Agrega el primero con el botón de arriba.</div>';
    return;
  }
  catalog.forEach(item => list.appendChild(adminRow(item)));
}

function adminRow(item){
  const row = document.createElement("div");
  row.className = "admin-row";

  const unitOpts = UNITS.map(u => '<option value="'+u+'"'+(u===item.unit?" selected":"")+'>'+u+'</option>').join("");
  const typeOpts = TYPES.map(t => '<option value="'+t.id+'"'+(t.id===item.type?" selected":"")+'>'+t.label+'</option>').join("");

  row.innerHTML =
    '<div class="row-top">'+
      '<input class="admin-emoji-in" data-f="emoji" value="'+escapeAttr(item.emoji)+'" maxlength="4" aria-label="Emoji">'+
      '<input class="admin-name-in" data-f="name" value="'+escapeAttr(item.name)+'" placeholder="Nombre del artículo" aria-label="Nombre">'+
      '<button class="admin-del" aria-label="Eliminar artículo">'+
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m2 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/></svg>'+
      '</button>'+
    '</div>'+
    '<div class="admin-fields">'+
      '<div><label>Tipo</label><select data-f="type">'+typeOpts+'</select></div>'+
      '<div><label>Unidad</label><select data-f="unit">'+unitOpts+'</select></div>'+
      '<div><label>Precio (Q)</label><input type="number" min="0" step="0.5" data-f="price" value="'+item.price+'"></div>'+
    '</div>';

  row.querySelectorAll("[data-f]").forEach(inp => {
    const f = inp.dataset.f;
    const evt = (inp.tagName === "SELECT") ? "change" : "input";
    inp.addEventListener(evt, () => {
      if(f === "price") item.price = Math.max(0, parseFloat(inp.value) || 0);
      else item[f] = inp.value;
      commit();
      renderTabs(); renderCatalog(); renderCartBar();
    });
  });

  row.querySelector(".admin-del").addEventListener("click", () => {
    if(!confirm("¿Eliminar \""+item.name+"\" del catálogo?")) return;
    catalog = catalog.filter(x => x.id !== item.id);
    delete cart[item.id];
    commit();
    renderAdmin(); renderTabs(); renderCatalog(); renderCartBar();
  });

  return row;
}

function addAdminItem(){
  const item = { id:uid(), name:"Nuevo artículo", emoji:"🥕", type:"verdura", unit:"unidad", price:0 };
  catalog.unshift(item);
  commit();
  renderAdmin(); renderTabs(); renderCatalog();
  const list = document.getElementById("adminList");
  list.scrollIntoView({ behavior:"smooth", block:"start" });
  const firstName = list.querySelector(".admin-name-in");
  if(firstName){ firstName.focus(); firstName.select(); }
}

/* ---------- HELPERS ---------- */
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function escapeAttr(s){ return escapeHtml(s); }

/* ---------- OVERLAY HELPERS ---------- */
function openOverlay(id){ document.getElementById(id).classList.add("show"); document.body.style.overflow="hidden"; }
function closeOverlay(id){ document.getElementById(id).classList.remove("show"); document.body.style.overflow=""; }

/* ---------- EVENTS ---------- */
// search
const searchInput = document.getElementById("search");
searchInput.addEventListener("input", () => {
  document.getElementById("searchClear").classList.toggle("show", searchInput.value.length>0);
  renderCatalog();
});
document.getElementById("searchClear").addEventListener("click", () => {
  searchInput.value = ""; searchInput.dispatchEvent(new Event("input")); searchInput.focus();
});

// tabs active state on scroll
const tabObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if(e.isIntersecting){
      const type = e.target.id.replace("sec-","");
      document.querySelectorAll(".tab").forEach(t =>
        t.classList.toggle("active", t.dataset.type === type));
    }
  });
}, { rootMargin:"-140px 0px -60% 0px", threshold:0 });
function observeSections(){
  tabObserver.disconnect();
  document.querySelectorAll(".cat-section").forEach(s => tabObserver.observe(s));
}

// cart bar -> order
function openOrder(){ renderOrder(); openOverlay("orderOverlay"); }
document.getElementById("cartBarBtn").addEventListener("click", openOrder);
document.getElementById("cartBarBtn").addEventListener("keydown", e => {
  if(e.key==="Enter"||e.key===" "){ e.preventDefault(); openOrder(); }
});
document.getElementById("orderBack").addEventListener("click", () => closeOverlay("orderOverlay"));

// gear -> password / admin
document.getElementById("gearBtn").addEventListener("click", () => {
  if(adminUnlocked){ renderAdmin(); openOverlay("adminOverlay"); return; }
  document.getElementById("pwInput").value = "";
  document.getElementById("pwErr").classList.remove("show");
  document.getElementById("pwModal").classList.add("show");
  document.body.style.overflow="hidden";
  setTimeout(()=>document.getElementById("pwInput").focus(), 60);
});
function closePw(){ document.getElementById("pwModal").classList.remove("show"); document.body.style.overflow=""; }
document.getElementById("pwCancel").addEventListener("click", closePw);
function tryPassword(){
  const val = document.getElementById("pwInput").value;
  if(val === ADMIN_PASSWORD){
    adminUnlocked = true;
    closePw();
    renderAdmin();
    openOverlay("adminOverlay");
  } else {
    document.getElementById("pwErr").classList.add("show");
    document.getElementById("pwInput").select();
  }
}
document.getElementById("pwSubmit").addEventListener("click", tryPassword);
document.getElementById("pwInput").addEventListener("keydown", e => { if(e.key==="Enter") tryPassword(); });

// admin
document.getElementById("adminClose").addEventListener("click", () => closeOverlay("adminOverlay"));
document.getElementById("adminAdd").addEventListener("click", addAdminItem);

// close overlays on backdrop click
["orderOverlay","adminOverlay"].forEach(id => {
  document.getElementById(id).addEventListener("click", e => { if(e.target.id===id) closeOverlay(id); });
});
document.getElementById("pwModal").addEventListener("click", e => { if(e.target.id==="pwModal") closePw(); });
document.addEventListener("keydown", e => {
  if(e.key==="Escape"){
    ["orderOverlay","adminOverlay"].forEach(id=>closeOverlay(id));
    closePw();
  }
});

/* ---------- INIT ---------- */
function init(){
  renderTabs();
  renderCatalog();
  renderCartBar();
  observeSections();
}
// re-observe sections whenever catalog re-renders
const _origRenderCatalog = renderCatalog;
renderCatalog = function(){ _origRenderCatalog(); observeSections(); };

init();
