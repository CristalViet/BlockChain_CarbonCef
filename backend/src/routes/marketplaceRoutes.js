import { Router } from "express";
import {
  createListing,
  listListings,
  getListing,
  createOrder,
  getMyOrders,
  getMyListings,
  cancelOrder,
  markOrderPaid,
  closeListing,
} from "../controllers/marketplaceController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/listings", requireAuth, createListing);
router.get("/listings", listListings);
router.get("/listings/:id", getListing);
router.post("/orders", requireAuth, createOrder);
router.get("/orders/my", requireAuth, getMyOrders);
router.get("/listings/my", requireAuth, getMyListings);
router.post("/orders/:id/cancel", requireAuth, cancelOrder);
router.post("/orders/:id/paid", requireAuth, markOrderPaid);
router.post("/listings/:id/close", requireAuth, closeListing);

export default router;

