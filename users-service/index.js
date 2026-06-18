const express = require('express');
const app = express();
const PORT = process.env.PORT || 3001;

const users = [
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob', email: 'bob@example.com' },
  { id: 3, name: 'Carol', email: 'carol@example.com' },
];

app.get('/users', (req, res) => {
  res.json(users);
});

app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'users-service' });
});

app.listen(PORT, () => {
  console.log(`users-service listening on port ${PORT}`);
});
