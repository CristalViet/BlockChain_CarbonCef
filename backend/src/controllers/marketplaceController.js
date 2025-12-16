// Import all models first to ensure they're registered with mongoose
import { User } from "../models/User.js";
import { Project } from "../models/Project.js";
import { Claim } from "../models/Claim.js";
import { Certificate } from "../models/Certificate.js";
import { Listing } from "../models/Listing.js";
import { Order } from "../models/Order.js";
import { listNFT, unlistNFT, buyNFT as buyNFTOnChain } from "../blockchain/marketplace.service.js";
import { setApprovalForAll, approveNFT, getOwner, isApprovedForAll } from "../blockchain/nft.service.js";
import { approveToken, getTokenAllowance, getTokenBalance } from "../blockchain/token.service.js";
import { contractsConfig } from "../blockchain/web3.config.js";
import { ethers } from "ethers";

export const createListing = async (req, res) => {
  try {
    const { tokenId, price } = req.body;
    
    if (!tokenId || !price) {
      return res.status(400).json({ message: "tokenId and price are required" });
    }
    
    if (price <= 0) {
      return res.status(400).json({ message: "Price must be greater than 0" });
    }

    // Get user with wallet
    const user = await User.findById(req.user.userId);
    if (!user || !user.wallet) {
      return res.status(400).json({ message: "User wallet not configured" });
    }

    // Get certificate
    const certificate = await Certificate.findOne({ tokenId: tokenId.toString() });
    if (!certificate) {
      return res.status(404).json({ message: "Certificate not found for this tokenId" });
    }

    // Verify ownership on blockchain
    const owner = await getOwner(tokenId);
    if (owner.toLowerCase() !== user.wallet.toLowerCase()) {
      return res.status(403).json({ 
        message: "You don't own this NFT",
        yourWallet: user.wallet,
        actualOwner: owner
      });
    }

    // Check if already listed
    const existingListing = await Listing.findOne({ 
      tokenId: tokenId.toString(), 
      status: "ACTIVE" 
    });
    if (existingListing) {
      return res.status(400).json({ message: "This NFT is already listed" });
    }

    console.log(`[Marketplace] Creating listing for tokenId ${tokenId} by ${user.wallet}`);

    // Check if marketplace is approved for all (more efficient)
    const marketplaceAddress = contractsConfig.marketplaceAddress;
    let approved = await isApprovedForAll(user.wallet, marketplaceAddress);
    
    if (!approved) {
      console.log(`[Marketplace] Approving marketplace for all NFTs...`);
      // Note: This requires the user's wallet to sign. In production, this should be done on frontend.
      // For now, we'll try to approve the specific token
      try {
        await approveNFT(marketplaceAddress, tokenId);
        console.log(`[Marketplace] Approved marketplace for token ${tokenId}`);
      } catch (error) {
        console.error(`[Marketplace] Approval failed:`, error);
        return res.status(400).json({ 
          message: "Failed to approve marketplace. Please approve the marketplace contract to transfer your NFT.",
          error: error.message 
        });
      }
    }

    // List NFT on blockchain
    console.log(`[Marketplace] Listing NFT on blockchain...`);
    const priceInWei = ethers.parseUnits(price.toString(), 18); // Assuming 18 decimals for ERC20
    const txHash = await listNFT(tokenId, priceInWei.toString());
    console.log(`[Marketplace] NFT listed. TxHash: ${txHash}`);

    // Get claim for reference
    const claim = await Claim.findById(certificate.claimId);

    // Save listing to database
    const listing = await Listing.create({
      certificate: certificate._id,
      claim: certificate.claimId,
      tokenId: tokenId.toString(),
      seller: req.user.userId,
      sellerWallet: user.wallet,
      price: Number(price),
      quantity: 1, // NFTs are unique, so quantity is always 1
      status: "ACTIVE",
      txHash,
    });

    const populated = await Listing.findById(listing._id)
      .populate("certificate")
      .populate("claim")
      .populate("seller", "email");
    
    res.status(201).json(populated);
  } catch (err) {
    console.error("[Marketplace] Error creating listing:", err);
    res.status(500).json({ 
      message: "Could not create listing",
      error: err.message 
    });
  }
};

export const listListings = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : { status: "ACTIVE" };
    
    console.log("[Marketplace] Fetching listings with filter:", filter);
    
    // Find listings with populate
    const listings = await Listing.find(filter)
      .populate({
        path: "certificate",
        select: "tokenId projectId owner",
      })
      .populate({
        path: "claim",
        select: "status project",
        populate: {
          path: "project",
          select: "name description",
        }
      })
      .populate({
        path: "seller",
        select: "email wallet",
      })
      .sort({ createdAt: -1 })
      .lean();
    
    console.log(`[Marketplace] Found ${listings.length} listings`);
    
    // Transform listings to ensure consistent format
    const transformedListings = listings.map(listing => ({
      ...listing,
      id: listing._id?.toString(),
      _id: listing._id?.toString(),
      tokenId: listing.tokenId || listing.certificate?.tokenId || null,
    }));
    
    res.json(transformedListings);
  } catch (err) {
    console.error("[Marketplace] Error fetching listings:", err);
    console.error("[Marketplace] Error stack:", err.stack);
    res.status(500).json({ 
      message: "Could not fetch listings",
      error: process.env.NODE_ENV === "development" ? err.message : undefined
    });
  }
};

export const getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate("certificate")
      .populate("claim")
      .populate("claim.project")
      .populate("seller", "email");
    if (!listing) return res.status(404).json({ message: "Not found" });
    res.json(listing);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch listing" });
  }
};

export const buyNFT = async (req, res) => {
  try {
    const { listingId } = req.body;
    
    if (!listingId) {
      return res.status(400).json({ message: "listingId is required" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    if (listing.status !== "ACTIVE") {
      return res.status(400).json({ message: "Listing is not active" });
    }

    if (listing.seller.toString() === req.user.userId) {
      return res.status(400).json({ message: "Cannot buy your own listing" });
    }

    // Get buyer with wallet
    const buyer = await User.findById(req.user.userId);
    if (!buyer || !buyer.wallet) {
      return res.status(400).json({ message: "Buyer wallet not configured" });
    }

    const tokenId = listing.tokenId;
    if (!tokenId) {
      return res.status(400).json({ message: "Listing does not have a tokenId" });
    }

    console.log(`[Marketplace] Buying NFT tokenId ${tokenId} by ${buyer.wallet}`);

    // Check buyer's token balance
    const priceInWei = ethers.parseUnits(listing.price.toString(), 18);
    const buyerBalance = await getTokenBalance(buyer.wallet);
    
    if (buyerBalance < priceInWei) {
      return res.status(400).json({ 
        message: "Insufficient token balance",
        required: listing.price,
        balance: ethers.formatUnits(buyerBalance, 18)
      });
    }

    // Check token allowance
    const marketplaceAddress = contractsConfig.marketplaceAddress;
    const allowance = await getTokenAllowance(buyer.wallet, marketplaceAddress);
    
    if (allowance < priceInWei) {
      console.log(`[Marketplace] Insufficient allowance. Need to approve tokens.`);
      return res.status(400).json({ 
        message: "Insufficient token allowance. Please approve the marketplace to spend your tokens first.",
        required: listing.price,
        currentAllowance: ethers.formatUnits(allowance, 18),
        action: "Call approveToken API endpoint first"
      });
    }

    // Buy NFT on blockchain
    console.log(`[Marketplace] Executing buyNFT on blockchain...`);
    const txHash = await buyNFTOnChain(tokenId);
    console.log(`[Marketplace] NFT purchased. TxHash: ${txHash}`);

    // Update listing status
    listing.status = "SOLD";
    listing.quantity = 0;
    await listing.save();

    // Create order record
    const order = await Order.create({
      listing: listingId,
      buyer: req.user.userId,
      quantity: 1,
      amount: listing.price,
      status: "COMPLETED",
      txHash,
    });

    // Update certificate owner in database
    const certificate = await Certificate.findOne({ tokenId });
    if (certificate) {
      certificate.owner = buyer.wallet;
      await certificate.save();
    }

    const populated = await Order.findById(order._id)
      .populate("listing")
      .populate("buyer", "email");
    
    res.status(201).json({
      ...populated.toObject(),
      message: "NFT purchased successfully",
      txHash,
    });
  } catch (err) {
    console.error("[Marketplace] Error buying NFT:", err);
    res.status(500).json({ 
      message: "Could not buy NFT",
      error: err.message 
    });
  }
};

// Legacy createOrder - kept for backward compatibility
export const createOrder = async (req, res) => {
  try {
    const { listingId, quantity } = req.body;
    if (!listingId || !quantity) {
      return res.status(400).json({ message: "listingId and quantity required" });
    }
    const listing = await Listing.findById(listingId);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (listing.status !== "ACTIVE") {
      return res.status(400).json({ message: "Listing is not active" });
    }
    if (listing.quantity < quantity) {
      return res.status(400).json({ message: "Insufficient quantity" });
    }
    if (listing.seller.toString() === req.user.userId) {
      return res.status(400).json({ message: "Cannot buy your own listing" });
    }
    const amount = listing.price * quantity;
    const order = await Order.create({
      listing: listingId,
      buyer: req.user.userId,
      quantity,
      amount,
    });
    const populated = await Order.findById(order._id)
      .populate("listing")
      .populate("buyer", "email");
    res.status(201).json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not create order" });
  }
};

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user.userId })
      .populate("listing")
      .populate("listing.claim")
      .populate("listing.seller", "email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch orders" });
  }
};

export const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ seller: req.user.userId })
      .populate("certificate")
      .populate("claim")
      .populate("claim.project")
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch listings" });
  }
};

export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Not found" });
    if (order.buyer.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (order.status !== "PENDING") {
      return res.status(400).json({ message: "Only pending orders can be cancelled" });
    }
    order.status = "CANCELLED";
    await order.save();
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not cancel order" });
  }
};

export const markOrderPaid = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate("listing");
    if (!order) return res.status(404).json({ message: "Not found" });
    const listing = await Listing.findById(order.listing._id);
    if (
      listing.seller.toString() !== req.user.userId &&
      req.user.role !== "ADMIN"
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (order.status !== "PENDING") {
      return res.status(400).json({ message: "Order is not pending" });
    }
    order.status = "PAID";
    // TODO: after payment confirmation, call smart contract to transfer certificate
    await order.save();
    // Update listing quantity
    listing.quantity -= order.quantity;
    if (listing.quantity <= 0) {
      listing.status = "CLOSED";
    }
    await listing.save();
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not mark order as paid" });
  }
};

export const closeListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Not found" });
    if (listing.seller.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (listing.status !== "ACTIVE") {
      return res.status(400).json({ message: "Only active listings can be closed" });
    }

    // Unlist from blockchain if tokenId exists
    if (listing.tokenId) {
      try {
        console.log(`[Marketplace] Unlisting NFT tokenId ${listing.tokenId} from blockchain...`);
        const txHash = await unlistNFT(listing.tokenId);
        console.log(`[Marketplace] NFT unlisted. TxHash: ${txHash}`);
        listing.txHash = txHash; // Update with unlist tx hash
      } catch (error) {
        console.error(`[Marketplace] Failed to unlist on blockchain:`, error);
        // Continue to close in database even if blockchain call fails
      }
    }

    listing.status = "CLOSED";
    await listing.save();
    res.json(listing);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not close listing" });
  }
};
