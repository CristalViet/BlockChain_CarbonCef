import app from "./app.js";
import { env } from "./config/env.js";
import { connectDb } from "./config/db.js";

const PORT = env.port;

async function start() {
  await connectDb();
  app.listen(PORT, () => {
    console.log(`API running on port ${PORT}`);
  });
}

start();

