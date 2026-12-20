# rsa-ecom-demo

Demo sell page: look up a customer by phone, add sample products to the cart, check out and get a generated order ID.

Node.js + Express. No database: customers and products come from JSON files in `data/`, orders are kept in memory and reset on restart.

## Run locally

```bash
npm install
npm start   # http://localhost:3000
```

Sample phones: `0901234567`, `0912345678`, `0987654321`, `0933111222`, `0977888999`.

## API

| Method | Path | Description |
|---|---|---|
| GET | `/api/customers/:phone` | Customer info, 404 if unknown |
| GET | `/api/products?q=` | Product list, optional search |
| POST | `/api/orders` | Create order, returns `orderId` |
| GET | `/api/orders/:id` | Get order |

## Deploy to Render

New → Blueprint → select this repo (uses `render.yaml`), or create a Web Service with build `npm install` and start `npm start`.
