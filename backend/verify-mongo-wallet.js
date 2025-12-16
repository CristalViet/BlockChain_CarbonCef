import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

async function verifyWallet() {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://localhost:27017/carbon_claims";
    console.log("Connecting to MongoDB:", mongoUri.replace(/\/\/.*@/, "//***:***@"));
    
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to MongoDB\n");
    
    // Get the database name from URI
    const dbName = mongoose.connection.db.databaseName;
    console.log(`📊 Database: ${dbName}`);
    console.log(`📋 Collection: users\n`);
    
    // Query directly using native MongoDB driver
    const db = mongoose.connection.db;
    const usersCollection = db.collection("users");
    
    console.log("🔍 Querying users collection directly...\n");
    
    const users = await usersCollection.find({}).toArray();
    
    console.log("Users found:", users.length);
    console.log("=" .repeat(80));
    
    users.forEach((user, index) => {
      console.log(`\n[${index + 1}] User ID: ${user._id}`);
      console.log(`    Email: ${user.email}`);
      console.log(`    Role: ${user.role}`);
      console.log(`    Wallet: ${user.wallet ? `"${user.wallet}"` : "null/undefined"}`);
      console.log(`    Has wallet field: ${user.hasOwnProperty("wallet")}`);
      console.log(`    Wallet type: ${typeof user.wallet}`);
      if (user.wallet) {
        console.log(`    Wallet length: ${user.wallet.length}`);
      }
    });
    
    console.log("\n" + "=".repeat(80));
    console.log("\n💡 Tips for MongoDB Compass:");
    console.log("1. Click 'Refresh' button in MongoDB Compass");
    console.log("2. Make sure you're viewing the correct database:", dbName);
    console.log("3. Make sure you're viewing the 'users' collection");
    console.log("4. Check if 'wallet' field is in the schema (it might be collapsed)");
    console.log("5. Try filtering: { wallet: { $exists: true } } to see only users with wallet\n");
    
    await mongoose.disconnect();
    console.log("✅ Disconnected from MongoDB");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

verifyWallet();


