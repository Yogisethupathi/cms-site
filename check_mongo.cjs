const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('./backend/node_modules/mongoose');

async function check() {
  const uri = "mongodb+srv://harshithajothi2005_db_user:harshi2005@cluster0.pe2ndiu.mongodb.net/cms_database?retryWrites=true&w=majority";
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
