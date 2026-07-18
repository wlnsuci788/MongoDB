require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = express();
const DEFAULT_PORT = Number(process.env.PORT) || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const itemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  category: { type: String, default: 'Personal' },
  priority: { type: String, default: 'Medium' },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Item = mongoose.model('Item', itemSchema);

async function connectToDatabase() {
  if (mongoose.connection.readyState >= 1) return;

  const uri = process.env.MONGODB_URI;

  if (uri) {
    await mongoose.connect(uri);
    return;
  }

  const mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
  console.log('MongoDB memory server aktif');
}

app.get('/', async (req, res) => {
  try {
    await connectToDatabase();
    const items = await Item.find().sort({ createdAt: -1 });
    const total = items.length;
    const completed = items.filter((item) => item.completed).length;
    const pending = total - completed;

    res.render('index', { items, total, completed, pending });
  } catch (error) {
    console.error(error);
    res.status(500).send('Gagal terhubung ke database');
  }
});

app.post('/items', async (req, res) => {
  try {
    await connectToDatabase();
    const { title, description, category, priority } = req.body;

    if (!title) {
      return res.redirect('/');
    }

    const item = new Item({ title, description, category, priority });
    await item.save();
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.redirect('/');
  }
});

app.post('/items/:id/toggle', async (req, res) => {
  try {
    await connectToDatabase();
    const item = await Item.findById(req.params.id);
    if (item) {
      item.completed = !item.completed;
      await item.save();
    }
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.redirect('/');
  }
});

app.post('/items/:id/delete', async (req, res) => {
  try {
    await connectToDatabase();
    await Item.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.redirect('/');
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

connectToDatabase()
  .then(async () => {
    const tryListen = (port) =>
      new Promise((resolve, reject) => {
        const server = app.listen(port, () => {
          resolve(server);
        });

        server.on('error', (error) => {
          server.close();
          reject(error);
        });
      });

    for (let port = DEFAULT_PORT; port < DEFAULT_PORT + 10; port += 1) {
      try {
        const server = await tryListen(port);
        console.log(`Aplikasi berjalan di http://localhost:${port}`);
        return;
      } catch (error) {
        if (error.code === 'EADDRINUSE') {
          console.log(`Port ${port} dipakai, mencoba ${port + 1}...`);
          continue;
        }
        console.error(error);
        process.exit(1);
      }
    }

    console.error('Tidak ada port yang tersedia di rentang 3000-3009');
    process.exit(1);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
