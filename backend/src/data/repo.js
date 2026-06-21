import { isMongoReady } from '../config/db.js';
import { User, Transaction, Bank, Transfer, RequestMoney } from '../models/index.js';
import { db, newId } from './store.js';

/**
 * Repository layer with two interchangeable backends:
 *   - MongoDB (Mongoose) when a live connection exists
 *   - in-memory store otherwise (DEMO mode)
 * Controllers never care which one is active.
 */

const stripPassword = (u) => {
  if (!u) return u;
  const { password, ...rest } = u;
  return rest;
};

export const users = {
  async create(data) {
    if (isMongoReady()) {
      const doc = await User.create(data);
      const obj = doc.toObject();
      delete obj.password;
      return obj;
    }
    const user = { _id: newId(), ...data, createdAt: new Date(), updatedAt: new Date() };
    db.users.push(user);
    return stripPassword(user);
  },

  // Returns user WITH password (for auth comparison)
  async findByEmailWithPassword(email) {
    const e = String(email).toLowerCase();
    if (isMongoReady()) return User.findOne({ email: e }).select('+password').lean();
    return db.users.find((u) => u.email === e) || null;
  },

  async findById(id) {
    if (isMongoReady()) return User.findById(id).lean();
    return stripPassword(db.users.find((u) => String(u._id) === String(id))) || null;
  },

  async updateById(id, patch) {
    if (isMongoReady()) {
      return User.findByIdAndUpdate(id, patch, { new: true }).lean();
    }
    const u = db.users.find((x) => String(x._id) === String(id));
    if (!u) return null;
    Object.assign(u, patch, { updatedAt: new Date() });
    return stripPassword(u);
  },
};

export const transactions = {
  async create(data) {
    if (isMongoReady()) return (await Transaction.create(data)).toObject();
    const tx = {
      _id: newId(),
      ...data,
      timestamp: data.timestamp || new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    db.transactions.push(tx);
    return tx;
  },

  async listByUser(userId, { type, category, search } = {}) {
    if (isMongoReady()) {
      const q = { userId };
      if (type) q.transactionType = type;
      if (category) q.category = category;
      if (search) q.description = { $regex: search, $options: 'i' };
      return Transaction.find(q).sort({ timestamp: -1 }).lean();
    }
    let rows = db.transactions.filter((t) => String(t.userId) === String(userId));
    if (type) rows = rows.filter((t) => t.transactionType === type);
    if (category) rows = rows.filter((t) => t.category === category);
    if (search) {
      const s = search.toLowerCase();
      rows = rows.filter((t) => (t.description || '').toLowerCase().includes(s));
    }
    return rows.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  async findById(id) {
    if (isMongoReady()) return Transaction.findById(id).lean();
    return db.transactions.find((t) => String(t._id) === String(id)) || null;
  },

  async deleteById(id, userId) {
    if (isMongoReady()) {
      const r = await Transaction.findOneAndDelete({ _id: id, userId });
      return !!r;
    }
    const idx = db.transactions.findIndex(
      (t) => String(t._id) === String(id) && String(t.userId) === String(userId)
    );
    if (idx === -1) return false;
    db.transactions.splice(idx, 1);
    return true;
  },
};

export const banks = {
  async upsertForUser(userId, data) {
    if (isMongoReady()) {
      return Bank.findOneAndUpdate(
        { user: userId },
        { ...data, user: userId },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      ).lean();
    }
    let bank = db.banks.find((b) => String(b.user) === String(userId));
    if (bank) {
      Object.assign(bank, data, { updatedAt: new Date() });
    } else {
      bank = { _id: newId(), user: userId, ...data, createdAt: new Date(), updatedAt: new Date() };
      db.banks.push(bank);
    }
    return bank;
  },

  async findByUser(userId) {
    if (isMongoReady()) return Bank.findOne({ user: userId }).lean();
    return db.banks.find((b) => String(b.user) === String(userId)) || null;
  },
};

export const transfers = {
  async create(data) {
    if (isMongoReady()) return (await Transfer.create(data)).toObject();
    const t = { _id: newId(), ...data, createdAt: new Date(), updatedAt: new Date() };
    db.transfers.push(t);
    return t;
  },
  async listByUser(userId) {
    if (isMongoReady()) return Transfer.find({ userId }).sort({ createdAt: -1 }).lean();
    return db.transfers
      .filter((t) => String(t.userId) === String(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
};

export const requests = {
  async create(data) {
    if (isMongoReady()) return (await RequestMoney.create(data)).toObject();
    const r = { _id: newId(), ...data, status: data.status || 'pending', createdAt: new Date() };
    db.requests.push(r);
    return r;
  },
  async listByUser(userId) {
    if (isMongoReady()) return RequestMoney.find({ userId }).sort({ createdAt: -1 }).lean();
    return db.requests
      .filter((r) => String(r.userId) === String(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
};
