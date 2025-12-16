import { connectDb } from "./src/config/db.js";
import { User } from "./src/models/User.js";

async function checkWallets() {
  try {
    await connectDb();
    console.log("\n🔍 Checking wallet addresses in database...\n");
    
    const users = await User.find({}).select("email wallet").lean();
    
    console.log("Users and their wallet addresses:");
    console.log("=" .repeat(60));
    
    users.forEach((user) => {
      console.log(`Email: ${user.email}`);
      console.log(`Wallet: ${user.wallet || "(not set)"}`);
      console.log("-".repeat(60));
    });
    
    console.log(`\nTotal users: ${users.length}`);
    console.log(`Users with wallet: ${users.filter(u => u.wallet).length}`);
    console.log(`Users without wallet: ${users.filter(u => !u.wallet).length}\n`);
    
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

checkWallets();


