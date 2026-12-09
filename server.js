require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db");

const port = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required. Copy .env.example to .env and set it.");
  }

  await connectDB();
  app.listen(port, () => console.log(`API listening on port ${port}`));
}

start().catch((error) => {
  console.error(`Could not start server: ${error.message}`);
  process.exit(1);
});
