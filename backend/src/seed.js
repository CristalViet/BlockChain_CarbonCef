import { connectDb } from "./config/db.js";
import bcrypt from "bcryptjs";
import { User } from "./models/User.js";
import { Project } from "./models/Project.js";
import { Claim } from "./models/Claim.js";
import { ClaimFile } from "./models/ClaimFile.js";
import { Listing } from "./models/Listing.js";
import { Order } from "./models/Order.js";

async function main() {
  await connectDb();
  console.log("🌱 Starting seed...");

  // Clear existing data (optional - comment out if you want to keep existing data)
  await User.deleteMany({});
  await Project.deleteMany({});
  await Claim.deleteMany({});
  await ClaimFile.deleteMany({});
  await Listing.deleteMany({});
  await Order.deleteMany({});

  // 1. Create Users
  const hashedPassword = await bcrypt.hash("password123", 10);
  const users = await User.insertMany([
    {
      email: "admin@carbon.com",
      password: hashedPassword,
      role: "ADMIN",
      wallet: "0xAdminWalletAddress000000000000000000000001",
    },
    {
      email: "auditor@carbon.com",
      password: hashedPassword,
      role: "AUDITOR",
      wallet: "0xAuditorWalletAddress00000000000000000002",
    },
    {
      email: "user1@carbon.com",
      password: hashedPassword,
      role: "USER",
      wallet: "0xUser1WalletAddress0000000000000000000003",
    },
    {
      email: "user2@carbon.com",
      password: hashedPassword,
      role: "USER",
      wallet: "0xUser2WalletAddress0000000000000000000004",
    },
    {
      email: "user3@carbon.com",
      password: hashedPassword,
      role: "USER",
      wallet: "0xUser3WalletAddress0000000000000000000005",
    },
  ]);
  console.log(`✅ Created ${users.length} users`);

  const admin = users.find((u) => u.role === "ADMIN");
  const auditor = users.find((u) => u.role === "AUDITOR");
  const user1 = users.find((u) => u.email === "user1@carbon.com");
  const user2 = users.find((u) => u.email === "user2@carbon.com");
  const user3 = users.find((u) => u.email === "user3@carbon.com");

  // 2. Create Projects
  const projects = await Project.insertMany([
    {
      name: "Reforestation Program",
      description: "Large-scale tree planting initiative to restore degraded forests",
    },
    {
      name: "Solar Farm Expansion",
      description: "Expansion of solar energy infrastructure to reduce carbon emissions",
    },
    {
      name: "Wind Energy Project",
      description: "Installation of wind turbines in coastal regions",
    },
    {
      name: "Carbon Capture Technology",
      description: "Advanced technology to capture and store CO2 from industrial processes",
    },
    {
      name: "Electric Vehicle Charging Network",
      description: "Building EV charging stations across the country",
    },
  ]);
  console.log(`✅ Created ${projects.length} projects`);

  // 3. Create Claims with different statuses
  const claims = await Claim.insertMany([
    // PENDING claims
    {
      user: user1._id,
      project: projects[0]._id,
      status: "PENDING",
    },
    {
      user: user2._id,
      project: projects[1]._id,
      status: "PENDING",
    },
    {
      user: user3._id,
      project: projects[2]._id,
      status: "PENDING",
    },
    // APPROVED claims
    {
      user: user1._id,
      project: projects[0]._id,
      status: "APPROVED",
    },
    {
      user: user1._id,
      project: projects[1]._id,
      status: "APPROVED",
    },
    {
      user: user2._id,
      project: projects[2]._id,
      status: "APPROVED",
    },
    {
      user: user2._id,
      project: projects[3]._id,
      status: "APPROVED",
    },
    {
      user: user3._id,
      project: projects[4]._id,
      status: "APPROVED",
    },
    // REJECTED claims
    {
      user: user3._id,
      project: projects[0]._id,
      status: "REJECTED",
      rejectionReason: "Insufficient evidence provided",
    },
  ]);
  console.log(`✅ Created ${claims.length} claims`);

  // 4. Create ClaimFiles for some claims
  const claimFiles = await ClaimFile.insertMany([
    {
      claim: claims[0]._id,
      fileUrl: "uploads/sample-evidence-1.pdf",
    },
    {
      claim: claims[1]._id,
      fileUrl: "uploads/sample-evidence-2.png",
    },
    {
      claim: claims[3]._id,
      fileUrl: "uploads/sample-evidence-3.pdf",
    },
    {
      claim: claims[3]._id,
      fileUrl: "uploads/sample-evidence-4.jpg",
    },
    {
      claim: claims[4]._id,
      fileUrl: "uploads/sample-evidence-5.pdf",
    },
  ]);
  console.log(`✅ Created ${claimFiles.length} claim files`);

  // 5. Create Listings from APPROVED claims
  const approvedClaims = claims.filter((c) => c.status === "APPROVED");
  const listings = await Listing.insertMany([
    {
      claim: approvedClaims[0]._id,
      seller: user1._id,
      price: 50.0,
      quantity: 100,
      status: "ACTIVE",
    },
    {
      claim: approvedClaims[1]._id,
      seller: user1._id,
      price: 75.5,
      quantity: 50,
      status: "ACTIVE",
    },
    {
      claim: approvedClaims[2]._id,
      seller: user2._id,
      price: 100.0,
      quantity: 200,
      status: "ACTIVE",
    },
    {
      claim: approvedClaims[3]._id,
      seller: user2._id,
      price: 60.0,
      quantity: 150,
      status: "ACTIVE",
    },
    {
      claim: approvedClaims[4]._id,
      seller: user3._id,
      price: 80.0,
      quantity: 75,
      status: "CLOSED",
    },
  ]);
  console.log(`✅ Created ${listings.length} listings`);

  // 6. Create Orders
  const orders = await Order.insertMany([
    {
      listing: listings[0]._id,
      buyer: user2._id,
      quantity: 10,
      amount: 500.0,
      status: "PENDING",
    },
    {
      listing: listings[1]._id,
      buyer: user3._id,
      quantity: 5,
      amount: 377.5,
      status: "PAID",
    },
    {
      listing: listings[2]._id,
      buyer: user1._id,
      quantity: 20,
      amount: 2000.0,
      status: "PENDING",
    },
    {
      listing: listings[0]._id,
      buyer: user3._id,
      quantity: 15,
      amount: 750.0,
      status: "CANCELLED",
    },
  ]);
  console.log(`✅ Created ${orders.length} orders`);

  console.log("\n🎉 Seed completed successfully!");
  console.log("\n📋 Login credentials:");
  console.log("  Admin:   admin@carbon.com / password123");
  console.log("  Auditor: auditor@carbon.com / password123");
  console.log("  User1:   user1@carbon.com / password123");
  console.log("  User2:   user2@carbon.com / password123");
  console.log("  User3:   user3@carbon.com / password123");
  console.log("\n✨ You can now test all features with this mock data!");

  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  console.error("Error details:", err.message);
  console.error("Stack:", err.stack);
  process.exit(1);
});
