// Shared helpers for both pages.
const CART_KEY = 'rsa-demo-cart';
const CUSTOMER_KEY = 'rsa-demo-customer';

const fmtVND = (n) => new Intl.NumberFormat('vi-VN').format(n) + ' ₫';

const store = {
  get(key, fallback) {
    try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) { sessionStorage.setItem(key, JSON.stringify(value)); },
  clear() { sessionStorage.removeItem(CART_KEY); sessionStorage.removeItem(CUSTOMER_KEY); },
};

const calcTotals = (cart) => {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shippingFee = subtotal === 0 || subtotal >= 300000 ? 0 : 20000;
  return { subtotal, shippingFee, total: subtotal + shippingFee, points: Math.floor(subtotal / 10000) };
};

const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2200);
}
