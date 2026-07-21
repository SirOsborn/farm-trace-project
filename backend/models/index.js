const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'database.sqlite'),
  logging: false
});

const User = sequelize.define('User', {
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('MANAGER', 'WORKER'),
    defaultValue: 'WORKER'
  },
  walletAddress: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

// Optionally, we could add Cache models here later for Blocks/Lots

const initDB = async () => {
  await sequelize.sync();
};

module.exports = {
  sequelize,
  User,
  initDB
};
