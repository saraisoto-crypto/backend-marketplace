const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Role = sequelize.define('Role', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      isIn: [['CUSTOMER', 'ADMIN']]
    }
  }
}, {
  tableName: 'roles',
  indexes: [{ unique: true, fields: ['nombre'], name: 'roles_nombre_unique' }],
  timestamps: true
});

module.exports = Role;
