// ============================================
// VAPORIX - Shared Application JavaScript
// ============================================

const products = [
  {
    id: 1, name: "Nebula X Pro", category: "Pod System", price: 49.99, originalPrice: 69.99,
    image: "img/product-pod.png",
    description: "Ultra-compact pod system with advanced mesh coil technology delivering exceptional flavor. 1000mAh battery, adjustable airflow, and sleek LED indicator. Perfect for MTL and restricted DTL vaping.",
    specs: ["1000mAh Battery", "2ml Pod Capacity", "Mesh Coil 0.8Ω", "Type-C Charging", "Adjustable Airflow"],
    badge: "Best Seller", rating: 4.8, reviews: 234
  },
  {
    id: 2, name: "Cyber Pulse 220W", category: "Box Mod", price: 129.99, originalPrice: 159.99,
    image: "img/product-boxmod.png",
    description: "Powered by dual 18650 batteries with an advanced chipset supporting VW/TC/Bypass modes. 1.3\" TFT color display, zinc alloy construction, and intelligent coil recognition.",
    specs: ["220W Max Output", "Dual 18650", "1.3\" TFT Screen", "TC/VW/Bypass", "Zinc Alloy Body"],
    badge: "New", rating: 4.9, reviews: 156
  },
  {
    id: 3, name: "Neon Drift 5000", category: "Disposable", price: 19.99, originalPrice: null,
    image: "img/product-disposable.png",
    description: "Pre-filled with 12ml of premium e-liquid, delivering up to 5000 puffs. 10 vibrant flavors with draw-activated firing. No charging, no refilling.",
    specs: ["5000 Puffs", "12ml E-liquid", "550mAh Battery", "Draw-Activated", "10 Flavors"],
    badge: null, rating: 4.5, reviews: 412
  },
  {
    id: 4, name: "Quantum Coil RDA", category: "RDA", price: 44.99, originalPrice: 54.99,
    image: "img/product-rda.png",
    description: "Postless build deck with deep juice well, honeycomb airflow system, and 810 resin drip tip. 304 stainless steel with gold-plated 510 pin.",
    specs: ["Postless Deck", "24mm Diameter", "Honeycomb Airflow", "810 Drip Tip", "Gold-Plated 510"],
    badge: "Hot", rating: 4.7, reviews: 189
  },
  {
    id: 5, name: "Eclipse Mini Pod", category: "Pod System", price: 34.99, originalPrice: null,
    image: "img/product-pod.png",
    description: "Ultra-portable and featherlight. 400mAh battery, auto-draw activation, and magnetic pod connection. The perfect companion for vapers on the go.",
    specs: ["400mAh Battery", "1.5ml Pod", "Auto-Draw", "Magnetic Pod", "LED Indicator"],
    badge: null, rating: 4.3, reviews: 98
  },
  {
    id: 6, name: "Storm Breaker Kit", category: "Sub-Ohm Kit", price: 74.99, originalPrice: 99.99,
    image: "img/product-boxmod.png",
    description: "Powerful 80W mod with top-fill sub-ohm tank. Supports regular and mesh coils. 3000mAh internal battery, 5-click safety lock, and OLED display.",
    specs: ["80W Output", "3000mAh Battery", "5ml Tank", "Top-Fill Design", "OLED Display"],
    badge: "Sale", rating: 4.6, reviews: 267
  },
  {
    id: 7, name: "Phantom Cloud X", category: "Box Mod", price: 89.99, originalPrice: null,
    image: "img/product-boxmod.png",
    description: "Single 21700 battery mod with 100W output, ergonomic grip, and advanced safety protections. Includes 4ml mesh coil tank.",
    specs: ["100W Output", "Single 21700", "4ml Tank", "Mesh Coil", "Ergonomic Design"],
    badge: null, rating: 4.4, reviews: 143
  },
  {
    id: 8, name: "Infinity Loop AIO", category: "AIO System", price: 59.99, originalPrice: 79.99,
    image: "img/product-disposable.png",
    description: "All-In-One system with replaceable coils, 1500mAh battery, and 3.5ml capacity. Compatible with freebase and nicotine salt e-liquids.",
    specs: ["1500mAh Battery", "3.5ml Capacity", "Replaceable Coils", "Type-C Fast Charge", "Dual Liquid Compatible"],
    badge: "Popular", rating: 4.6, reviews: 321
  }
];

// ============================================
// Cart Functions
// ============================================

function getCart() {
  const cart = localStorage.getItem('vaporix_cart');
  return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
  localStorage.setItem('vaporix_cart', JSON.stringify(cart));
  updateCartCount();
}

function addToCart(productId, quantity = 1) {
  const cart = getCart();
  const product = products.find(p => p.id === productId);
  if (!product) return;
  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) { existingItem.quantity += quantity; }
  else { cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, quantity }); }
  saveCart(cart);
  showNotification(`${product.name} added to cart`);
}

function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
  return cart;
}

function updateCartQuantity(productId, quantity) {
  const cart = getCart();
  const item = cart.find(item => item.id === productId);
  if (item) { item.quantity = Math.max(1, quantity); saveCart(cart); }
  return getCart();
}

function getCartTotal() { return getCart().reduce((t, i) => t + i.price * i.quantity, 0); }
function getCartItemCount() { return getCart().reduce((c, i) => c + i.quantity, 0); }

function updateCartCount() {
  const els = document.querySelectorAll('.cart-count');
  const count = getCartItemCount();
  els.forEach(el => { el.textContent = count; el.style.display = count > 0 ? 'flex' : 'none'; });
}

// ============================================
// Notification — clean, minimal toast
// ============================================

function showNotification(message) {
  const existing = document.getElementById('notification');
  if (existing) existing.remove();
  const n = document.createElement('div');
  n.id = 'notification';
  n.className = 'fixed top-24 right-6 z-50 bg-surface border border-border px-5 py-3.5 rounded-xl shadow-lg flex items-center gap-3 transform translate-x-full transition-transform duration-400 ease-out';
  n.innerHTML = `<svg class="w-5 h-5 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg><span class="text-text-primary text-sm">${message}</span>`;
  document.body.appendChild(n);
  requestAnimationFrame(() => { n.style.transform = 'translateX(0)'; });
  setTimeout(() => { n.style.transform = 'translateX(120%)'; setTimeout(() => n.remove(), 400); }, 2500);
}

// ============================================
// Mobile Menu
// ============================================

function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  if (menu) menu.classList.toggle('hidden');
}

// ============================================
// Product Card — clean, elegant design
// ============================================

function createProductCard(product) {
  const badge = product.badge
    ? `<span class="absolute top-3 left-3 bg-primary text-white text-xs font-medium px-2.5 py-1 rounded-lg z-10">${product.badge}</span>`
    : '';

  const price = product.originalPrice
    ? `<span class="text-text-primary font-semibold text-lg">$${product.price.toFixed(2)}</span><span class="text-text-secondary line-through text-sm ml-2">$${product.originalPrice.toFixed(2)}</span>`
    : `<span class="text-text-primary font-semibold text-lg">$${product.price.toFixed(2)}</span>`;

  return `
    <div class="group bg-surface border border-border rounded-2xl overflow-hidden hover:border-primary/40 transition-all duration-300">
      <div class="relative overflow-hidden bg-dark">
        ${badge}
        <img src="${product.image}" alt="${product.name}" class="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-500">
      </div>
      <div class="p-6">
        <span class="text-text-secondary text-xs uppercase tracking-widest">${product.category}</span>
        <h3 class="text-text-primary font-bold text-base mt-1.5 mb-3">${product.name}</h3>
        <div class="flex items-center gap-1 mb-4">
          ${generateStars(product.rating)}
          <span class="text-text-secondary text-xs ml-1.5">(${product.reviews})</span>
        </div>
        <div class="flex items-center justify-between">
          <div>${price}</div>
          <a href="product.html?id=${product.id}" class="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors duration-200">
            View
          </a>
        </div>
      </div>
    </div>
  `;
}

function generateStars(rating) {
  let s = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) s += '<svg class="w-3.5 h-3.5 text-amber-400 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>';
    else if (i === Math.ceil(rating) && rating % 1 !== 0) s += '<svg class="w-3.5 h-3.5 text-amber-400 fill-current opacity-50" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>';
    else s += '<svg class="w-3.5 h-3.5 text-border fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>';
  }
  return s;
}

// ============================================
// Compact Product Card — for slider/carousel
// ============================================

function createCompactCard(product) {
  const badge = product.badge
    ? `<span class="absolute top-2 left-2 bg-primary text-white text-[10px] font-medium px-2 py-0.5 rounded-md z-10">${product.badge}</span>`
    : '';

  return `
    <a href="product.html?id=${product.id}" class="group bg-surface border border-border rounded-xl overflow-hidden hover:border-primary/40 transition-all duration-300 w-48 min-w-[192px] sm:w-56 sm:min-w-[224px]">
      <div class="relative overflow-hidden bg-dark">
        ${badge}
        <img src="${product.image}" alt="${product.name}" class="w-full h-40 sm:h-48 object-cover group-hover:scale-105 transition-transform duration-500">
      </div>
      <div class="p-4">
        <span class="text-text-secondary text-[10px] uppercase tracking-widest">${product.category}</span>
        <h3 class="text-text-primary font-semibold text-sm mt-1 mb-2 truncate">${product.name}</h3>
        <div class="flex items-center justify-between">
          <span class="text-text-primary font-semibold text-sm">$${product.price.toFixed(2)}</span>
          ${product.originalPrice ? `<span class="text-text-secondary line-through text-xs">$${product.originalPrice.toFixed(2)}</span>` : ''}
        </div>
      </div>
    </a>
  `;
}

// ============================================
// Helpers
// ============================================

function getUrlParam(param) {
  return new URLSearchParams(window.location.search).get(param);
}

document.addEventListener('DOMContentLoaded', () => { updateCartCount(); });
