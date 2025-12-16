import { connectDb } from "./src/config/db.js";
import { Listing } from "./src/models/Listing.js";

async function testMarketplace() {
  try {
    await connectDb();
    console.log("Connected to database");

    // Test 1: Count listings
    const count = await Listing.countDocuments();
    console.log(`\n1. Total listings in DB: ${count}`);

    // Test 2: Find active listings
    const activeListings = await Listing.find({ status: "ACTIVE" });
    console.log(`2. Active listings: ${activeListings.length}`);

    // Test 3: Try populate
    if (activeListings.length > 0) {
      const firstListing = await Listing.findById(activeListings[0]._id)
        .populate("seller", "email")
        .populate("claim")
        .lean();
      console.log("3. First listing (populated):", JSON.stringify(firstListing, null, 2));
    }

    // Test 4: Check schema
    console.log("\n4. Listing schema paths:");
    const schema = Listing.schema;
    schema.eachPath((path, type) => {
      console.log(`   - ${path}: ${type.instance}`);
    });

    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

testMarketplace();

