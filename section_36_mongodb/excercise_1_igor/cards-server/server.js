const EXPRESS = require('express');
const PATH = require('path');
const { MongoClient } = require('mongodb');
const CARDSARRAY = require('./fixtures/cards.json');

const PORT = 3000;
const MONGO_URL = 'mongodb://127.0.0.1:27017';
const DB_NAME = 'cards_db';
const COLLECTION_NAME = 'cards';

const APP = EXPRESS();
const CLIENT = new MongoClient(MONGO_URL);
let cardsCollection;

async function initDatabase() {
  await CLIENT.connect();
  const db = CLIENT.db(DB_NAME);
  cardsCollection = db.collection(COLLECTION_NAME);
  const existingCount = await cardsCollection.countDocuments();
  if (existingCount === 0) {
    await cardsCollection.insertMany(CARDSARRAY);
    console.log(" loaded " + CARDSARRAY.length + " in " + COLLECTION_NAME);
  } else {
    console.log(COLLECTION_NAME + " have " + existingCount);
  }
}

APP.get('/', (req, res) => {
  res.sendFile(PATH.join(__dirname, 'index.html'));
});

APP.get('/api/cards', async (req, res) => {
  try {
    const cards = await cardsCollection.find({}).toArray();
    res.json(cards);
  } catch (error) {
    console.error('GET err', error);
    res.status(500).json({ error: 'card list err' });
  }
});

APP.get('/api/cards/:id', async (req, res) => {
  try {
    const cardId = Number(req.params.id);
    if (Number.isNaN(cardId)) {
      return res.status(400).json({ error: 'bad id' });
    }
    const card = await cardsCollection.findOne({ id: cardId });
    if (!card) {
      return res.status(404).json({ error: '404 id' });
    }
    res.json(card);
  } catch (error) {
    console.error('GET err /api/cards/:id:', error);
    res.status(500).json({ error: 'card GET err' });
  }
});

initDatabase()
  .then(() => {
    APP.listen(PORT, () => {
      console.log("started: http://localhost:3000");
    });
  })
  .catch((error) => {
    console.error('err starting:', error);
    process.exit(1);
  });