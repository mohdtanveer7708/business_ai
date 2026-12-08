const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let memoryServer = null;
let activeMode = 'uninitialized';

async function connectDB() {
  const configuredUri = process.env.MONGODB_URI && process.env.MONGODB_URI.trim();

  if (configuredUri) {
    try {
      await mongoose.connect(configuredUri, { serverSelectionTimeoutMS: 2000 });
      activeMode = 'mongodb';
      console.log(`Connected to MongoDB at ${configuredUri}`);
      return { mode: activeMode, uri: configuredUri };
    } catch (err) {
      console.warn(`External MongoDB not reachable (${err.message}).`);
    }
  }

  try {
    const dbPath = path.join(__dirname, '..', 'data', 'mongodb');
    fs.mkdirSync(dbPath, { recursive: true });
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
      },
    });
    const memUri = memoryServer.getUri('mandi_king_hotel');
    await mongoose.connect(memUri);
    activeMode = 'mongodb-embedded';
    console.log(`Connected to embedded MongoDB (${memUri})`);
    return { mode: activeMode, uri: memUri };
  } catch (err) {
    activeMode = 'json-fallback';
    console.warn(
      `Embedded MongoDB could not start (${err.message}). Using persistent local JSON store at backend/data/mandi-db.json.`
    );
    return { mode: activeMode, uri: null };
  }
}

function isMongoConnected() {
  return activeMode === 'mongodb' || activeMode === 'mongodb-embedded';
}

function getDbMode() {
  return activeMode;
}

async function closeDB() {
  if (isMongoConnected()) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, closeDB, isMongoConnected, getDbMode };
