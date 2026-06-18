const express = require('express');
const app = express();
const PORT = process.env.PORT || 3002;

const orders = [
  { id: 1, userId: 1, product: 'Laptop', total: 1299.99, status: 'delivered' },
  { id: 2, userId: 1, product: 'Mouse', total: 29.99, status: 'shipped' },
  { id: 3, userId: 2, product: 'Keyboard', total: 79.99, status: 'pending' },
];

app.get('/orders', (req, res) => {
  const { userId } = req.query;
  const result = userId
    ? orders.filter(o => o.userId === parseInt(userId))
    : orders;
  console.log(req.headers['x-company-id'])
  res.json(result);
});

app.get('/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'orders-service' });
});

app.listen(PORT, () => {
  console.log(`orders-service listening on port ${PORT}`);
});
