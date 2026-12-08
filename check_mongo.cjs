const path = require('path');
const dns = require('dns');
require('./backend/node_modules/dotenv').config({ path: path.resolve(__dirname, 'backend/.env') });
if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean));
}
const mongoose = require('./backend/node_modules/mongoose');

async function check() {
  const uri = process.env.CMS_MONGO_URI || process.env.MONGO_URI;
  if (!uri) {
    throw new Error('CMS_MONGO_URI / MONGO_URI is not set in backend/.env');
  }
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  const users = await db.collection('users').find({}).toArray();
  console.log('--- USERS IN DB ---');
  users.forEach(u => console.log({ id: u._id, email: u.email, name: u.name, role: u.role }));

  const orders = await db.collection('orders').find({}).toArray();
  console.log('--- ORDERS IN DB ---', orders.length);
  orders.slice(-5).forEach(o => console.log({ id: o._id, orderNumber: o.orderNumber, email: o.customerEmail || o.email, total: o.total, status: o.status }));

  await mongoose.disconnect();
}

check().catch(console.error);
