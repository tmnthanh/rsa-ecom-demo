const express = require('express');
const path = require('path');

const customers = require('./data/customers.json');
const products = require('./data/products.json');

const app = express();
const PORT = process.env.PORT || 3000;

// Orders live in memory only; they reset when the server restarts.
const orders = new Map();
let orderSeq = 0;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const normalizePhone = (p) => String(p || '').replace(/\D/g, '');

app.get('/api/customers/:phone', (req, res) => {
  const phone = normalizePhone(req.params.phone);
  const customer = customers.find((c) => c.phone === phone);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  res.json(customer);
});

app.get('/api/products', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const list = q
    ? products.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
    : products;
  res.json(list);
});

function generateOrderId() {
  orderSeq += 1;
  const d = new Date();
  const ymd = d.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ORD-${ymd}-${String(orderSeq).padStart(4, '0')}-${rand}`;
}

app.post('/api/orders', (req, res) => {
  const { phone, customerName, gender, address, note, paymentMethod, items } = req.body || {};

  if (!normalizePhone(phone)) return res.status(400).json({ error: 'Phone is required' });
  if (!customerName || !String(customerName).trim()) return res.status(400).json({ error: 'Customer name is required' });
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Cart is empty' });

  // Prices come from the server catalog, never from the client.
  const lines = [];
  for (const it of items) {
    const product = products.find((p) => p.sku === it.sku);
    const qty = Number.parseInt(it.qty, 10);
    if (!product) return res.status(400).json({ error: `Unknown product ${it.sku}` });
    if (!Number.isInteger(qty) || qty < 1 || qty > 999) return res.status(400).json({ error: `Invalid quantity for ${it.sku}` });
    lines.push({ sku: product.sku, name: product.name, unit: product.unit, price: product.price, qty, amount: product.price * qty });
  }

  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const shippingFee = subtotal >= 300000 ? 0 : 20000;
  const order = {
    orderId: generateOrderId(),
    createdAt: new Date().toISOString(),
    customer: { phone: normalizePhone(phone), name: String(customerName).trim(), gender: gender || 'other', address: address || '' },
    note: note || '',
    paymentMethod: paymentMethod || 'cod',
    items: lines,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    status: 'CREATED',
  };
  orders.set(order.orderId, order);
  res.status(201).json(order);
});

app.get('/api/orders/:id', (req, res) => {
  const order = orders.get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.get('/healthz', (req, res) => res.send('ok'));

app.listen(PORT, () => console.log(`RSA Ecom demo running on http://localhost:${PORT}`));
