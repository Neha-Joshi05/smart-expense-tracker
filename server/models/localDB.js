const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const STORAGE_DIR = path.join(__dirname, '../storage');

// Helper to guarantee storage path exists
const getFilePath = (collection) => {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
  }
  return path.join(STORAGE_DIR, `${collection}.json`);
};

// Helper to read data from a JSON collection file
const readData = (collection) => {
  const file = getFilePath(collection);
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify([], null, 2));
    return [];
  }
  try {
    const raw = fs.readFileSync(file, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    console.error(`Error reading database file: ${file}`, err);
    return [];
  }
};

// Helper to write data back to JSON collection file
const writeData = (collection, data) => {
  const file = getFilePath(collection);
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
};

const localDB = {
  find: (collection, filter = {}) => {
    let items = readData(collection);
    return items.filter(item => {
      for (let key in filter) {
        if (filter[key] !== undefined && item[key] !== filter[key]) {
          return false;
        }
      }
      return true;
    });
  },

  findOne: (collection, filter = {}) => {
    const items = readData(collection);
    return items.find(item => {
      for (let key in filter) {
        if (filter[key] !== undefined && item[key] !== filter[key]) {
          return false;
        }
      }
      return true;
    }) || null;
  },

  findById: (collection, id) => {
    const items = readData(collection);
    return items.find(item => item._id === id || item.id === id) || null;
  },

  create: (collection, doc) => {
    const items = readData(collection);
    const newDoc = {
      _id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    };
    items.push(newDoc);
    writeData(collection, items);
    return newDoc;
  },

  findByIdAndUpdate: (collection, id, updates) => {
    const items = readData(collection);
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;

    items[index] = {
      ...items[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    writeData(collection, items);
    return items[index];
  },

  findByIdAndDelete: (collection, id) => {
    const items = readData(collection);
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;

    const deleted = items.splice(index, 1)[0];
    writeData(collection, items);
    return deleted;
  },

  deleteMany: (collection, filter = {}) => {
    const items = readData(collection);
    const beforeLength = items.length;
    const remaining = items.filter(item => {
      for (let key in filter) {
        if (filter[key] !== undefined && item[key] === filter[key]) {
          return false; // exclude if it matches delete filter
        }
      }
      return true;
    });
    writeData(collection, remaining);
    return { deletedCount: beforeLength - remaining.length };
  }
};

module.exports = localDB;
