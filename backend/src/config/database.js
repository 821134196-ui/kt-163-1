const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/film_production';

const connect = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('[DB] MongoDB 连接成功');
  } catch (err) {
    console.error('[DB] MongoDB 连接失败:', err.message);
    process.exit(1);
  }
};

const disconnect = async () => {
  await mongoose.disconnect();
};

module.exports = { connect, disconnect };
