import { Router } from "express";
import { login, register, getProfile, updateWallet } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile", requireAuth, getProfile);
router.put("/profile/wallet", requireAuth, updateWallet);

export default router;

