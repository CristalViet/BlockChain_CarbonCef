import { Listing } from "../models/Listing.js";
import { Order } from "../models/Order.js";
import { Claim } from "../models/Claim.js";

export const createListing = async (req, res) => {
  try {
    const { claimId, price, quantity } = req.body;
    if (!claimId || !price || !quantity) {
      return res.status(400).json({ message: "claimId, price, quantity required" });
    }
    const claim = await Claim.findById(claimId).populate("user");
    if (!claim) return res.status(404).json({ message: "Claim not found" });
    if (claim.status !== "APPROVED") {
      return res.status(400).json({ message: "Only APPROVED claims can be listed" });
    }
    if (claim.user._id.toString() !== req.user.userId) {
      return res.status(403).json({ message: "You can only list your own claims" });
    }
    const listing = await Listing.create({
      claim: claimId,
      seller: req.user.userId,
      price,
      quantity,
    });
    const populated = await Listing.findById(listing._id)
      .populate("claim")
      .populate("seller", "email");
    res.status(201).json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not create listing" });
  }
};

export const listListings = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : { status: "ACTIVE" };
    const listings = await Listing.find(filter)
      .populate("claim", "status project")
      .populate("claim.project", "name description")
      .populate("seller", "email")
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch listings" });
  }
};

export const getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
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
    listing.status = "CLOSED";
    await listing.save();
    res.json(listing);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not close listing" });
  }
};

