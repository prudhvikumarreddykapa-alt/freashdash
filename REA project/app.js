const products = [
  ["Amul Taaza Toned Milk","Dairy","1 L","68","🥛","#edf4ef"],["Farm Fresh Eggs","Dairy","6 pcs","72","🥚","#f5edd9"],["Amul Salted Butter","Dairy","100 g","58","🧈","#fff1c7"],["Greek Yogurt","Dairy","400 g","140","🥣","#eef4ec"],["Cheddar Cheese","Dairy","200 g","165","🧀","#f6e6af"],
  ["Brown Bread","Bakery","400 g","55","🍞","#eadcc5"],["Whole Wheat Atta","Pantry","5 kg","260","🌾","#efe3c9"],["Basmati Rice","Pantry","1 kg","145","🍚","#eeeade"],["Masoor Dal","Pantry","500 g","78","🫘","#ead3bd"],["Chickpeas","Pantry","500 g","82","🫛","#ecdfc3"],
  ["Tomatoes","Vegetables","500 g","42","🍅","#f3ddd6"],["Onions","Vegetables","1 kg","38","🧅","#eadfca"],["Potatoes","Vegetables","1 kg","36","🥔","#eadbca"],["Fresh Paneer","Dairy","200 g","95","🧊","#edf1e8"],["Button Mushrooms","Vegetables","200 g","64","🍄","#eee4da"],
  ["Fresh Spinach","Vegetables","250 g","32","🥬","#ddebd6"],["Broccoli","Vegetables","1 pc","79","🥦","#dde8d1"],["Green Capsicum","Vegetables","500 g","58","🫑","#e1ebcf"],["Fresh Ginger","Vegetables","100 g","18","🫚","#eee2c8"],["Garlic","Vegetables","200 g","28","🧄","#eee9dd"],
  ["Red Apples","Fruits","4 pcs","180","🍎","#f3ddd7"],["Sweet Bananas","Fruits","6 pcs","48","🍌","#f5edc9"],["Alphonso Mango","Fruits","2 pcs","210","🥭","#f5e5ae"],["Fresh Orange","Fruits","4 pcs","120","🍊","#f4e3c6"],["Seedless Grapes","Fruits","500 g","95","🍇","#e6dded"],
  ["Orange Juice","Beverages","1 L","110","🧃","#f5e1b7"],["Cold Coffee","Beverages","250 ml","65","🥤","#e8ddd2"],["Green Tea","Beverages","25 bags","149","🍵","#dde9df"],["Coconut Water","Beverages","200 ml","45","🥥","#edf0df"],["Sparkling Water","Beverages","750 ml","79","💧","#dceaf0"],
  ["Instant Noodles","Snacks","70 g","25","🍜","#f1dfd1"],["Salted Chips","Snacks","120 g","40","🥨","#f1e5c6"],["Dark Chocolate","Snacks","80 g","99","🍫","#dfd2c7"],["Classic Cookies","Snacks","300 g","75","🍪","#efe1cd"],["Mixed Nuts","Snacks","200 g","220","🥜","#eee2cd"],
  ["Tomato Ketchup","Sauces","500 g","135","🍅","#f4ddd6"],["Red Pasta Sauce","Sauces","300 g","145","🥫","#edddd2"],["Mayonnaise","Sauces","250 g","110","🥫","#efece2"],["Garam Masala","Pantry","100 g","85","🧂","#eadac5"],["Fresh Cream","Dairy","250 ml","72","🥛","#eeeade"]
].map((p,i)=>({
  id:i+1,
  name:p[0],
  category:p[1],
  unit:p[2],
  price:Number(p[3]),
  oldPrice:i%4===0?Number(p[3])+20:null,
  emoji:p[4],
  bg:p[5],
  shelfLifeDays:({
    Dairy:[3,5,20,7,25,6,45][i%7],
    Bakery:5,
    Pantry:365,
    Vegetables:[5,14,10,3,30,4,7,6,30,45][i%10],
    Fruits:[8,4,6,10,7][i%5],
    Beverages:[180,90,365,7,365][i%5],
    Snacks:[45,60,180,120,365][i%5],
    Sauces:[180,300,180,365,365][i%5]
  })[p[1]] || 30
}));

function getExpiryDate(product){
  const date=new Date();
  date.setHours(12,0,0,0);
  date.setDate(date.getDate()+product.shelfLifeDays);
  return date;
}

function formatExpiry(product){
  const date=getExpiryDate(product);
  return date.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
}

function expiryClass(product){
  return product.shelfLifeDays<=5?"expiry-soon":"";
}

let activeCategory = "All";
let cart = JSON.parse(localStorage.getItem("freshdash-cart") || "{}");
const categories = [["All","✦"],["Vegetables","🥬"],["Fruits","🍎"],["Dairy","🥛"],["Bakery","🍞"],["Pantry","🌾"],["Snacks","🍿"],["Beverages","🥤"],["Sauces","🥫"]];

const grid = document.querySelector("#productGrid");
const categoryWrap = document.querySelector("#categories");
const searchInput = document.querySelector("#searchInput");

function renderCategories() {
  categoryWrap.innerHTML = categories.map(([name,icon]) =>
    `<button class="category-chip ${name===activeCategory?"active":""}" data-category="${name}" type="button"><span>${icon}</span>${name}</button>`
  ).join("");
  categoryWrap.querySelectorAll("button").forEach(button => button.addEventListener("click",()=>{
    activeCategory=button.dataset.category;
    document.querySelector("#clearFilter").hidden=activeCategory==="All";
    renderCategories(); renderProducts();
  }));
}

function quantityFor(id){ return cart[id] || 0; }
function priceFor(id){ return products.find(p=>p.id===id)?.price || 0; }
function cartCount(){ return Object.values(cart).reduce((a,b)=>a+b,0); }

function renderProducts() {
  const term = searchInput.value.trim().toLowerCase();
  let filtered = activeCategory==="All"?products:products.filter(p=>p.category===activeCategory);
  if(term) filtered=filtered.filter(p=>`${p.name} ${p.category}`.toLowerCase().includes(term));
  document.querySelector("#sectionTitle").textContent=term?"Search results":activeCategory==="All"?"Fresh essentials":activeCategory;
  document.querySelector("#sectionLabel").textContent=term?`${filtered.length} matching items`:"Handpicked for you";
  grid.innerHTML=filtered.map(p=>{
    const qty=quantityFor(p.id);
    return `<article class="product-card">
      <div class="product-image" style="--product-bg:${p.bg}">
        <span class="time-pill">⚡ 12 min</span><span class="emoji">${p.emoji}</span>
      </div>
      <div class="product-info">
        <h3>${p.name}</h3><small>${p.unit}</small>
        <div class="expiry-label ${expiryClass(p)}"><span>◷</span> Exp. ${formatExpiry(p)}</div>
        <div class="product-bottom">
          <div class="price">₹${p.price}${p.oldPrice?`<del>₹${p.oldPrice}</del>`:""}</div>
          ${qty ? `<div class="quantity"><button data-action="minus" data-id="${p.id}">−</button><span>${qty}</span><button data-action="plus" data-id="${p.id}">+</button></div>` : `<button class="add-button" data-action="plus" data-id="${p.id}">ADD</button>`}
        </div>
      </div>
    </article>`;
  }).join("") || `<div style="grid-column:1/-1;padding:40px;text-align:center;color:#71817d">No groceries found. Try another search.</div>`;
}

function saveCart(){ localStorage.setItem("freshdash-cart",JSON.stringify(cart)); renderCart(); renderProducts(); }
function changeQty(id,delta){ id=Number(id); cart[id]=(cart[id]||0)+delta; if(cart[id]<=0) delete cart[id]; saveCart(); }

grid.addEventListener("click",e=>{
  const button=e.target.closest("[data-action]");
  if(!button)return;
  changeQty(button.dataset.id,button.dataset.action==="plus"?1:-1);
  if(button.dataset.action==="plus")showToast("Added to your cart");
});

function renderCart(){
  const ids=Object.keys(cart).map(Number).filter(id=>cart[id]>0);
  const count=cartCount();
  const subtotal=ids.reduce((sum,id)=>sum+priceFor(id)*cart[id],0);
  document.querySelector("#cartCount").textContent=count;
  document.querySelector("#cartTotal").textContent=`₹${subtotal}`;
  document.querySelector("#cartPill").classList.toggle("visible",count>0);
  document.querySelector("#drawerCount").textContent=`${count} ${count===1?"item":"items"}`;
  document.querySelector("#subtotal").textContent=`₹${subtotal}`;
  document.querySelector("#deliveryFee").textContent=count?"₹25":"₹0";
  document.querySelector("#grandTotal").textContent=`₹${subtotal+(count?25:0)}`;
  document.querySelector("#cartItems").innerHTML=ids.length?ids.map(id=>{
    const p=products.find(x=>x.id===id);
    return `<div class="cart-item">
      <div class="cart-item-image">${p.emoji}</div>
      <div class="cart-item-info"><strong>${p.name}</strong><small>${p.unit}</small><span class="cart-expiry ${expiryClass(p)}">Exp. ${formatExpiry(p)}</span><span class="price">₹${p.price*cart[id]}</span></div>
      <div class="quantity"><button data-cart-minus="${id}">−</button><span>${cart[id]}</span><button data-cart-plus="${id}">+</button></div>
    </div>`;
  }).join(""):`<div class="empty-cart"><div><span>🛒</span>Your cart is waiting for something fresh.</div></div>`;
  document.querySelector("#drawerFooter").style.opacity=ids.length?"1":".55";
}

document.querySelector("#cartItems").addEventListener("click",e=>{
  const plus=e.target.closest("[data-cart-plus]");
  const minus=e.target.closest("[data-cart-minus]");
  if(plus)changeQty(plus.dataset.cartPlus,1);
  if(minus)changeQty(minus.dataset.cartMinus,-1);
});

const drawer=document.querySelector("#cartDrawer");
const overlay=document.querySelector("#overlay");
function openCart(){ drawer.classList.add("open"); drawer.setAttribute("aria-hidden","false"); overlay.hidden=false; }
function closeCart(){ drawer.classList.remove("open"); drawer.setAttribute("aria-hidden","true"); overlay.hidden=true; }
document.querySelector("#cartPill").addEventListener("click",openCart);
document.querySelector("#closeCart").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);

searchInput.addEventListener("input",()=>{
  if(searchInput.value.trim()){activeCategory="All";renderCategories();}
  renderProducts();
});
document.addEventListener("keydown",e=>{if(e.key==="/"&&document.activeElement!==searchInput){e.preventDefault();searchInput.focus();}});
document.querySelector("#shopNow").addEventListener("click",()=>document.querySelector(".products-section").scrollIntoView());
document.querySelector("#clearFilter").addEventListener("click",()=>{activeCategory="All";document.querySelector("#clearFilter").hidden=true;searchInput.value="";renderCategories();renderProducts();});

function showToast(message){
  const toast=document.querySelector("#toast");toast.textContent=message;toast.classList.add("show");
  clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),1800);
}

const recipeRules=[
  {keys:["paneer","butter masala","shahi"],ids:[14,11,12,4,6,39,40,3],label:"for paneer butter masala"},
  {keys:["pasta","spaghetti"],ids:[36,3,11,12,19,1,40],label:"for pasta"},
  {keys:["maggi","noodle"],ids:[31,12,18,19,20,11],label:"for instant noodles"},
  {keys:["salad","healthy"],ids:[16,11,18,25,21,13,20],label:"for a fresh salad"},
  {keys:["breakfast","toast","eggs"],ids:[2,6,3,21,8,28],label:"for breakfast"},
  {keys:["dal","lentil"],ids:[9,11,12,19,20,39,1],label:"for dal"},
  {keys:["soup","vegetable"],ids:[16,12,18,15,19,20],label:"for vegetable soup"},
  {keys:["fruit","juice","smoothie"],ids:[21,22,23,24,25,29],label:"for a fruity blend"}
];
document.querySelector("#aiForm").addEventListener("submit",e=>{
  e.preventDefault();
  const dish=document.querySelector("#dishInput").value.trim();
  if(!dish){ showToast("Tell us what you want to cook"); return; }
  const lower=dish.toLowerCase();
  const rule=recipeRules.find(r=>r.keys.some(k=>lower.includes(k))) || recipeRules[3];
  let people=4;
  const peopleMatch=dish.match(/(\d+)\s*(people|person|serving|serves)/i);
  if(peopleMatch)people=Math.max(1,Math.min(12,Number(peopleMatch[1])));
  rule.ids.forEach((id,index)=>{
    cart[id]=(cart[id]||0)+(index===0||index===1||index===2?Math.ceil(people/4):1);
  });
  saveCart();
  showToast(`Added ${rule.ids.length} items ${rule.label}`);
  openCart();
});

const modal=document.querySelector("#modalBackdrop");
document.querySelector("#checkoutButton").addEventListener("click",()=>{
  if(!cartCount())return;
  closeCart();
  modal.hidden=false;
});
document.querySelector("#modalClose").addEventListener("click",()=>modal.hidden=true);
document.querySelector("#continueShopping").addEventListener("click",()=>modal.hidden=true);
modal.addEventListener("click",e=>{if(e.target===modal)modal.hidden=true;});
document.querySelector("#locationButton").addEventListener("click",()=>showToast("Delivering to Koramangala"));

const accountModal=document.querySelector("#accountModal");
const accountForm=document.querySelector("#accountForm");
const accountEmail=document.querySelector("#accountEmail");
const accountSubmit=document.querySelector("#accountSubmit");
const accountModalTitle=document.querySelector("#accountModalTitle");
const accountModalMessage=document.querySelector("#accountModalMessage");
const signOutButton=document.querySelector("#signOutButton");
let supabaseClient=null;

function closeAccountModal(){ accountModal.hidden=true; }
function openAccountModal(){ accountModal.hidden=false; }
document.querySelector("#accountModalClose").addEventListener("click",closeAccountModal);
accountModal.addEventListener("click",e=>{if(e.target===accountModal)closeAccountModal();});

if(window.supabase && window.FRESHDASH_SUPABASE_URL && window.FRESHDASH_SUPABASE_PUBLISHABLE_KEY){
  supabaseClient=window.supabase.createClient(
    window.FRESHDASH_SUPABASE_URL,
    window.FRESHDASH_SUPABASE_PUBLISHABLE_KEY
  );
}

async function refreshAccount(){
  if(!supabaseClient)return;
  const {data}=await supabaseClient.auth.getSession();
  const user=data.session?.user;
  if(user){
    accountModalTitle.textContent="Welcome to FreshDash";
    accountModalMessage.textContent=user.email || "You are signed in.";
    accountForm.hidden=true;
    signOutButton.hidden=false;
  }else{
    accountModalTitle.textContent="Sign in to FreshDash";
    accountModalMessage.textContent="Receive a secure sign-in link by email.";
    accountForm.hidden=false;
    signOutButton.hidden=true;
  }
}

document.querySelector("#accountButton").addEventListener("click",async()=>{
  if(!supabaseClient){
    showToast("Supabase could not load");
    openAccountModal();
    return;
  }
  await refreshAccount();
  openAccountModal();
});

accountForm.addEventListener("submit",async e=>{
  e.preventDefault();
  if(!supabaseClient)return;
  const email=accountEmail.value.trim();
  accountSubmit.disabled=true;
  accountSubmit.textContent="Sending...";
  const {error}=await supabaseClient.auth.signInWithOtp({
    email,
    options:{emailRedirectTo:window.location.href}
  });
  accountSubmit.disabled=false;
  accountSubmit.textContent="Send sign-in link";
  if(error){
    accountModalMessage.textContent=error.message;
  }else{
    accountModalMessage.textContent="Check your email for the secure sign-in link.";
  }
});

signOutButton.addEventListener("click",async()=>{
  if(!supabaseClient)return;
  await supabaseClient.auth.signOut();
  await refreshAccount();
  showToast("Signed out");
});

if(supabaseClient){
  refreshAccount();
  supabaseClient.auth.onAuthStateChange(()=>refreshAccount());
}

renderCategories();
renderProducts();
renderCart();
