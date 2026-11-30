// Default Store Data matching the ROSA catalog
const DEFAULT_PRODUCTS = [
  {
    id: 'rosa-shampoo',
    name: 'ROSA Shampoo',
    desc: 'تنظيف وترطيب وفك تشابك الشعر',
    size: '250 ml',
    price: 190,
    image: 'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?auto=format&fit=crop&w=700&q=85'
  },
  {
    id: 'rosa-hair-mask',
    name: 'ROSA Hair Mask',
    desc: 'ترطيب ونعومة ولمعان وتغذية',
    size: '200 g',
    price: 230,
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85'
  },
  {
    id: 'rosa-body-lotion',
    name: 'ROSA Body Lotion',
    desc: 'عناية وترطيب لبشرة ناعمة',
    size: '170 g',
    price: 185,
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=700&q=85'
  }
];

const DEFAULT_SETTINGS = {
  waDisplay: '01040229576',
  waIntl: '201040229576',
  holdSeconds: 4,
  password: '1234'
};

// State
let products = JSON.parse(localStorage.getItem('rosa_products_v8')) || [...DEFAULT_PRODUCTS];
let settings = JSON.parse(localStorage.getItem('rosa_settings_v8')) || { ...DEFAULT_SETTINGS };
let cart = JSON.parse(localStorage.getItem('rosa_cart_v8')) || [];
let isOwnerMode = false;

// DOM Elements
const productsGrid = document.getElementById('productsGrid');
const cartBadge = document.getElementById('cartBadge');
const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const cartItemsList = document.getElementById('cartItemsList');
const cartTotalPrice = document.getElementById('cartTotalPrice');
const ownerInlineBar = document.getElementById('ownerInlineBar');
const searchInput = document.getElementById('searchInput');

// Theme Toggle (Day / Night Mode)
const themeToggleBtn = document.getElementById('themeToggleBtn');
const iconMoon = themeToggleBtn.querySelector('.icon-moon');
const iconSun = themeToggleBtn.querySelector('.icon-sun');

function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.classList.add('dark-theme');
    iconMoon.classList.add('hidden');
    iconSun.classList.remove('hidden');
  } else {
    document.body.classList.remove('dark-theme');
    iconSun.classList.add('hidden');
    iconMoon.classList.remove('hidden');
  }
}

const savedTheme = localStorage.getItem('rosa_theme') || 'light';
applyTheme(savedTheme);

themeToggleBtn.addEventListener('click', () => {
  const isDark = document.body.classList.contains('dark-theme');
  const nextTheme = isDark ? 'light' : 'dark';
  localStorage.setItem('rosa_theme', nextTheme);
  applyTheme(nextTheme);
  showToast(nextTheme === 'dark' ? 'تم تفعيل الوضع الليلي' : 'تم تفعيل الوضع النهاري');
});

// Save Helpers
function saveProducts() {
  localStorage.setItem('rosa_products_v8', JSON.stringify(products));
}

function saveSettings() {
  localStorage.setItem('rosa_settings_v8', JSON.stringify(settings));
}

function saveCart() {
  localStorage.setItem('rosa_cart_v8', JSON.stringify(cart));
}

function showToast(msg) {
  const toast = document.getElementById('toastMsg');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

// Apply WhatsApp Settings to UI
function applyStoreSettings() {
  const waDisplayEl = document.getElementById('waDisplayNumber');
  const waBannerLink = document.getElementById('waBannerLink');
  if (waDisplayEl) waDisplayEl.textContent = settings.waDisplay;
  if (waBannerLink) waBannerLink.href = `https://wa.me/${settings.waIntl}`;
}

// Copy WhatsApp Number Button
document.getElementById('copyWaNumberBtn').addEventListener('click', () => {
  navigator.clipboard.writeText(settings.waDisplay).then(() => {
    showToast(`تم نسخ الرقم: ${settings.waDisplay}`);
  }).catch(() => {
    showToast(settings.waDisplay);
  });
});

// Render Products
function renderProducts(filterText = '') {
  const query = filterText.trim().toLowerCase();
  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.desc.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    productsGrid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);">لا توجد منتجات مطابقة للبحث.</p>`;
    return;
  }

  productsGrid.innerHTML = filtered.map((product, idx) => `
    <article class="product-card" style="animation-delay: ${0.1 + (idx * 0.1)}s;">
      ${isOwnerMode ? `
        <div class="card-owner-actions">
          <button class="card-action-btn edit-prod-btn" onclick="openEditProduct('${product.id}')">تعديل</button>
          <button class="card-action-btn del-prod-btn" onclick="deleteProduct('${product.id}')">حذف</button>
        </div>
      ` : ''}
      <div class="product-img-box">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
      </div>
      <h3 class="product-title">${product.name}</h3>
      <p class="product-desc">${product.desc}</p>
      <span class="product-size-pill">${product.size}</span>
      <div class="product-price">${product.price} جنيه</div>
      <button class="add-to-cart-btn" onclick="addToCart('${product.id}')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        أضف إلى السلة
      </button>
    </article>
  `).join('');
}

// Cart Functions
window.addToCart = function(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  updateCartUI();
  showToast(`تمت إضافة ${product.name} إلى السلة`);
};

window.changeQty = function(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveCart();
  updateCartUI();
};

function updateCartUI() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalCount;

  if (cart.length === 0) {
    cartItemsList.innerHTML = `<p style="text-align:center;color:var(--text-muted);margin-top:40px;">السلة فارغة حالياً</p>`;
    cartTotalPrice.textContent = '0 جنيه';
    return;
  }

  let total = 0;
  cartItemsList.innerHTML = cart.map(item => {
    total += item.price * item.qty;
    return `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <span>${item.price * item.qty} جنيه</span>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
        </div>
      </div>
    `;
  }).join('');

  cartTotalPrice.textContent = `${total} جنيه`;
}

// WhatsApp Checkout
document.getElementById('checkoutWhatsappBtn').addEventListener('click', () => {
  if (cart.length === 0) {
    showToast('أضيفي منتجات للسلة أولاً');
    return;
  }

  const custName = document.getElementById('customerNameInput').value.trim();
  const custAddr = document.getElementById('customerAddressInput').value.trim();

  let lines = ['مرحباً ROSA Beauty & Care، أرغب في طلب المنتجات التالية:', ''];
  let total = 0;

  cart.forEach((item, idx) => {
    const lineTotal = item.price * item.qty;
    total += lineTotal;
    lines.push(`${idx + 1}. ${item.name} (${item.size}) × ${item.qty} = ${lineTotal} جنيه`);
  });

  lines.push('', `الإجمالي: ${total} جنيه`);
  if (custName) lines.push(`الاسم: ${custName}`);
  if (custAddr) lines.push(`العنوان: ${custAddr}`);

  const waUrl = `https://wa.me/${settings.waIntl}?text=${encodeURIComponent(lines.join('\n'))}`;
  window.open(waUrl, '_blank');
});

// Secret Long-Press Trigger on ROSA Logo
const secretLogo = document.getElementById('secretLogoTrigger');
const holdProgress = document.getElementById('holdProgress');
let holdTimer = null;
let holdInterval = null;

function startHold() {
  if (isOwnerMode) return;
  const durationMs = (Number(settings.holdSeconds) || 4) * 1000;
  const startTime = Date.now();

  holdInterval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    const pct = Math.min((elapsed / durationMs) * 100, 100);
    holdProgress.style.width = `${pct}%`;
  }, 50);

  holdTimer = setTimeout(() => {
    clearInterval(holdInterval);
    holdProgress.style.width = '0%';
    document.getElementById('ownerPasswordInput').value = '';
    document.getElementById('loginErrorMsg').classList.add('hidden');
    document.getElementById('ownerLoginModal').classList.remove('hidden');
  }, durationMs);
}

function cancelHold() {
  clearTimeout(holdTimer);
  clearInterval(holdInterval);
  holdProgress.style.width = '0%';
}

secretLogo.addEventListener('mousedown', startHold);
secretLogo.addEventListener('touchstart', startHold, { passive: true });
['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach(evt => {
  secretLogo.addEventListener(evt, cancelHold);
});

// Owner Login Submit
document.getElementById('ownerLoginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const entered = document.getElementById('ownerPasswordInput').value;
  if (entered === settings.password) {
    isOwnerMode = true;
    document.getElementById('ownerLoginModal').classList.add('hidden');
    ownerInlineBar.classList.remove('hidden');
    renderProducts(searchInput.value);
    showToast('تم تفعيل وضع المالك بنجاح');
  } else {
    document.getElementById('loginErrorMsg').classList.remove('hidden');
  }
});

document.getElementById('exitOwnerModeBtn').addEventListener('click', () => {
  isOwnerMode = false;
  ownerInlineBar.classList.add('hidden');
  renderProducts(searchInput.value);
  showToast('تم الخروج من وضع التعديل');
});

// Owner: Add / Edit Product
document.getElementById('openAddProductBtn').addEventListener('click', () => {
  document.getElementById('productModalTitle').textContent = 'إضافة منتج جديد';
  document.getElementById('editProductId').value = '';
  document.getElementById('productForm').reset();
  document.getElementById('productFormModal').classList.remove('hidden');
});

window.openEditProduct = function(productId) {
  const prod = products.find(p => p.id === productId);
  if (!prod) return;

  document.getElementById('productModalTitle').textContent = 'تعديل المنتج';
  document.getElementById('editProductId').value = prod.id;
  document.getElementById('prodName').value = prod.name;
  document.getElementById('prodDesc').value = prod.desc;
  document.getElementById('prodSize').value = prod.size;
  document.getElementById('prodPrice').value = prod.price;
  document.getElementById('prodImageUrl').value = prod.image;
  document.getElementById('prodImageFile').value = '';
  document.getElementById('productFormModal').classList.remove('hidden');
};

window.deleteProduct = function(productId) {
  if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
  products = products.filter(p => p.id !== productId);
  saveProducts();
  renderProducts(searchInput.value);
  showToast('تم حذف المنتج');
};

document.getElementById('productForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('editProductId').value;
  const name = document.getElementById('prodName').value.trim();
  const desc = document.getElementById('prodDesc').value.trim();
  const size = document.getElementById('prodSize').value.trim();
  const price = Number(document.getElementById('prodPrice').value);
  const urlVal = document.getElementById('prodImageUrl').value.trim();
  const fileInput = document.getElementById('prodImageFile');

  const finalizeSave = (finalImage) => {
    const imgToUse = finalImage || 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=700&q=85';
    if (editId) {
      const idx = products.findIndex(p => p.id === editId);
      if (idx !== -1) {
        products[idx] = { id: editId, name, desc, size, price, image: imgToUse };
      }
      showToast('تم تحديث المنتج بنجاح');
    } else {
      products.push({
        id: 'prod-' + Date.now(),
        name,
        desc,
        size,
        price,
        image: imgToUse
      });
      showToast('تمت إضافة المنتج الجديد');
    }
    saveProducts();
    renderProducts(searchInput.value);
    document.getElementById('productFormModal').classList.add('hidden');
  };

  if (fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = (ev) => finalizeSave(ev.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    finalizeSave(urlVal);
  }
});

// Owner: Settings Modal
document.getElementById('openSettingsBtn').addEventListener('click', () => {
  document.getElementById('settingWaDisplay').value = settings.waDisplay;
  document.getElementById('settingWaIntl').value = settings.waIntl;
  document.getElementById('settingHoldSeconds').value = settings.holdSeconds;
  document.getElementById('settingPassword').value = settings.password;
  document.getElementById('settingsModal').classList.remove('hidden');
});

document.getElementById('settingsForm').addEventListener('submit', (e) => {
  e.preventDefault();
  settings.waDisplay = document.getElementById('settingWaDisplay').value.trim();
  settings.waIntl = document.getElementById('settingWaIntl').value.trim();
  settings.holdSeconds = Number(document.getElementById('settingHoldSeconds').value) || 4;
  settings.password = document.getElementById('settingPassword').value.trim() || '1234';
  saveSettings();
  applyStoreSettings();
  document.getElementById('settingsModal').classList.add('hidden');
  showToast('تم حفظ إعدادات المتجر');
});

document.getElementById('resetDefaultBtn').addEventListener('click', () => {
  if (!confirm('استعادة المنتجات ورقم الواتساب الافتراضي (01040229576)؟')) return;
  products = [...DEFAULT_PRODUCTS];
  settings = { ...DEFAULT_SETTINGS };
  saveProducts();
  saveSettings();
  applyStoreSettings();
  renderProducts();
  document.getElementById('settingsModal').classList.add('hidden');
  showToast('تمت استعادة البيانات الافتراضية');
});

// UI Toggles (Search, Cart, Modals)
document.getElementById('searchToggleBtn').addEventListener('click', () => {
  const wrap = document.getElementById('searchBarWrap');
  wrap.classList.toggle('open');
  if (wrap.classList.contains('open')) searchInput.focus();
});

searchInput.addEventListener('input', (e) => renderProducts(e.target.value));

document.getElementById('cartOpenBtn').addEventListener('click', () => {
  cartDrawer.classList.add('open');
  cartBackdrop.classList.remove('hidden');
});

function closeCart() {
  cartDrawer.classList.remove('open');
  cartBackdrop.classList.add('hidden');
}

document.getElementById('cartCloseBtn').addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);

document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.getAttribute('data-close')).classList.add('hidden');
  });
});

// Init
applyStoreSettings();
renderProducts();
updateCartUI();
