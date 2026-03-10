import sequelize from "./sequelize.js";

const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log("Database connection successful");
  } catch (error) {
    console.log("Database connection error:", error.message);
    process.exit(1);
  }
};

export default connectDatabase;