const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const { isMongoConnected } = require('./db');

const STORE_FILE = path.join(__dirname, '..', 'data', 'mandi-db.json');

function readStore() {
  try {
    if (!fs.existsSync(STORE_FILE)) return {};
    return JSON.parse(fs.readFileSync(STORE_FILE, 'utf8') || '{}');
  } catch {
    return {};
  }
}

function writeStore(data) {
  fs.mkdirSync(path.dirname(STORE_FILE), { recursive: true });
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function matchesFilter(doc, filter = {}) {
  for (const [key, val] of Object.entries(filter)) {
    if (key === '$or' && Array.isArray(val)) {
      const ok = val.some((sub) => matchesFilter(doc, sub));
      if (!ok) return false;
      continue;
    }
    if (val instanceof RegExp) {
      if (!val.test(String(doc[key] || ''))) return false;
    } else if (doc[key] !== val) {
      return false;
    }
  }
  return true;
}

function createModel(name, schema) {
  const MongooseModel = mongoose.model(name, schema);

  const jsonRepo = {
    async countDocuments(filter = {}) {
      const store = readStore();
      const rows = store[name] || [];
      return rows.filter((r) => matchesFilter(r, filter)).length;
    },

    async insertMany(docs) {
      const store = readStore();
      const rows = store[name] || [];
      const now = new Date().toISOString();
      const inserted = docs.map((d) => ({
        _id: crypto.randomBytes(12).toString('hex'),
        isAvailable: true,
        isActive: true,
        isSample: false,
        ...d,
        createdAt: now,
        updatedAt: now,
      }));
      store[name] = [...rows, ...inserted];
      writeStore(store);
      return inserted;
    },

    find(filter = {}) {
      const store = readStore();
      const rows = (store[name] || []).filter((r) => matchesFilter(r, filter));
      return {
        sort(sortObj = {}) {
          const entries = Object.entries(sortObj);
          const sorted = [...rows].sort((a, b) => {
            for (const [k, dir] of entries) {
              const av = a[k] || '';
              const bv = b[k] || '';
              if (av < bv) return dir < 0 ? 1 : -1;
              if (av > bv) return dir < 0 ? -1 : 1;
            }
            return 0;
          });
          return Promise.resolve(sorted);
        },
        then(resolve, reject) {
          return Promise.resolve(rows).then(resolve, reject);
        },
      };
    },

    async create(doc) {
      const store = readStore();
      const rows = store[name] || [];
      const now = new Date().toISOString();
      const created = {
        _id: crypto.randomBytes(12).toString('hex'),
        isAvailable: true,
        isActive: true,
        isSample: false,
        ...doc,
        createdAt: now,
        updatedAt: now,
      };
      store[name] = [...rows, created];
      writeStore(store);
      return created;
    },

    async findById(id) {
      const store = readStore();
      const rows = store[name] || [];
      return rows.find((r) => String(r._id) === String(id)) || null;
    },

    async findByIdAndUpdate(id, updates) {
      const store = readStore();
      const rows = store[name] || [];
      const idx = rows.findIndex((r) => String(r._id) === String(id));
      if (idx === -1) return null;
      const updated = {
        ...rows[idx],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      rows[idx] = updated;
      store[name] = rows;
      writeStore(store);
      return updated;
    },

    async findByIdAndDelete(id) {
      const store = readStore();
      const rows = store[name] || [];
      const idx = rows.findIndex((r) => String(r._id) === String(id));
      if (idx === -1) return null;
      const [removed] = rows.splice(idx, 1);
      store[name] = rows;
      writeStore(store);
      return removed;
    },
  };

  return {
    countDocuments: (...args) =>
      isMongoConnected() ? MongooseModel.countDocuments(...args) : jsonRepo.countDocuments(...args),
    insertMany: (...args) =>
      isMongoConnected() ? MongooseModel.insertMany(...args) : jsonRepo.insertMany(...args),
    find: (...args) =>
      isMongoConnected() ? MongooseModel.find(...args) : jsonRepo.find(...args),
    findById: (...args) =>
      isMongoConnected() ? MongooseModel.findById(...args) : jsonRepo.findById(...args),
    create: (...args) =>
      isMongoConnected() ? MongooseModel.create(...args) : jsonRepo.create(...args),
    findByIdAndUpdate: (...args) =>
      isMongoConnected()
        ? MongooseModel.findByIdAndUpdate(...args)
        : jsonRepo.findByIdAndUpdate(...args),
    findByIdAndDelete: (...args) =>
      isMongoConnected()
        ? MongooseModel.findByIdAndDelete(...args)
        : jsonRepo.findByIdAndDelete(...args),
  };
}

module.exports = { createModel };
