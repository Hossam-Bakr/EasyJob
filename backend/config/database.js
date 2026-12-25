const Sequelize = require("sequelize");
const loadEnv = require("./loadEnv");

loadEnv();

const sequelize = new Sequelize(
  process.env.DB_NAME || process.env.MYSQLDATABASE,
  process.env.DB_USER || process.env.MYSQLUSER,
  process.env.DB_PASSWORD || process.env.MYSQLPASSWORD,
  {
    host: process.env.DB_HOST || process.env.MYSQLHOST || "localhost",
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT) || 3306,
    dialect: process.env.DB_DIALECT || "mysql",
    logging: false,
  }
);

module.exports = sequelize;
