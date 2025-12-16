import { User } from "../models/User.js";
import { mintToken, getTokenBalance } from "../blockchain/token.service.js";
import { ethers } from "ethers";
import { contractsConfig } from "../blockchain/web3.config.js";

/**
 * Mint tokens for a user (Admin only or Faucet for testnet)
 * POST /tokens/mint
 * Body: { address: "0x...", amount: "50" } (optional, defaults to user's wallet)
 */
export const mintTokens = async (req, res) => {
  try {
    const { address, amount = "50" } = req.body;
    const user = await User.findById(req.user.userId);
    
    if (!user || !user.wallet) {
      return res.status(400).json({ message: "User wallet not configured" });
    }

    // Use provided address or user's wallet
    const targetAddress = address || user.wallet;
    
    if (!ethers.isAddress(targetAddress)) {
      return res.status(400).json({ message: "Invalid address format" });
    }

    // Convert amount to wei (18 decimals)
    const amountInWei = ethers.parseUnits(amount.toString(), 18);

    console.log(`[Token] Minting ${amount} CCT to ${targetAddress}...`);
    const txHash = await mintToken(targetAddress, amountInWei.toString());
    console.log(`[Token] Tokens minted. TxHash: ${txHash}`);

    // Get new balance
    const balance = await getTokenBalance(targetAddress);
    const balanceFormatted = ethers.formatUnits(balance, 18);

    res.json({
      message: `Successfully minted ${amount} CCT tokens`,
      address: targetAddress,
      amount: amount,
      txHash,
      newBalance: balanceFormatted,
    });
  } catch (error) {
    console.error("[Token] Error minting tokens:", error);
    res.status(500).json({
      message: "Failed to mint tokens",
      error: error.message,
    });
  }
};

/**
 * Get token balance for user's wallet
 * GET /tokens/balance
 */
export const getBalance = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user || !user.wallet) {
      return res.status(400).json({ message: "User wallet not configured" });
    }

    const balance = await getTokenBalance(user.wallet);
    const balanceFormatted = ethers.formatUnits(balance, 18);

    res.json({
      address: user.wallet,
      balance: balanceFormatted,
      balanceRaw: balance.toString(),
    });
  } catch (error) {
    console.error("[Token] Error getting balance:", error);
    res.status(500).json({
      message: "Failed to get token balance",
      error: error.message,
    });
  }
};

/**
 * Faucet endpoint - Give test tokens to users (for testnet only)
 * POST /tokens/faucet
 * Body: { amount: "50" } (optional)
 */
export const faucet = async (req, res) => {
  try {
    // Only allow on testnet (Sepolia)
    if (contractsConfig.chainId !== 11155111) {
      return res.status(403).json({
        message: "Faucet is only available on testnet (Sepolia)",
      });
    }

    const user = await User.findById(req.user.userId);
    
    if (!user || !user.wallet) {
      return res.status(400).json({ message: "User wallet not configured" });
    }

    const { amount = "50" } = req.body;
    const amountInWei = ethers.parseUnits(amount.toString(), 18);

    // Check current balance
    const currentBalance = await getTokenBalance(user.wallet);
    const currentBalanceFormatted = ethers.formatUnits(currentBalance, 18);

    console.log(`[Token Faucet] Request from ${user.wallet} for ${amount} CCT`);
    console.log(`[Token Faucet] Current balance: ${currentBalanceFormatted} CCT`);

    // Mint tokens
    const txHash = await mintToken(user.wallet, amountInWei.toString());
    
    // Get new balance
    const newBalance = await getTokenBalance(user.wallet);
    const newBalanceFormatted = ethers.formatUnits(newBalance, 18);

    res.json({
      message: `Successfully received ${amount} CCT from faucet`,
      address: user.wallet,
      amount: amount,
      previousBalance: currentBalanceFormatted,
      newBalance: newBalanceFormatted,
      txHash,
    });
  } catch (error) {
    console.error("[Token Faucet] Error:", error);
    res.status(500).json({
      message: "Failed to get tokens from faucet",
      error: error.message,
    });
  }
};

