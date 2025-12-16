import { Claim } from "../models/Claim.js";
import { ClaimFile } from "../models/ClaimFile.js";
import { Project } from "../models/Project.js";
import { Certificate } from "../models/Certificate.js";
import { User } from "../models/User.js";
import { uploadMetadataJson, generateFallbackCID } from "../blockchain/ipfs.service.js";
import { mintCertificate } from "../blockchain/nft.service.js";
import { getSigner } from "../blockchain/web3.config.js";

export const createClaim = async (req, res) => {
  try {
    const { projectId } = req.body;
    if (!projectId) {
      return res.status(400).json({ message: "projectId is required" });
    }
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(400).json({ message: "Invalid project" });
    }
    const claim = await Claim.create({
      user: req.user.userId,
      project: projectId,
    });
    res.status(201).json(claim);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not create claim" });
  }
};

export const listClaims = async (req, res) => {
  try {
    const filter =
      req.user.role === "AUDITOR" || req.user.role === "ADMIN"
        ? {}
        : { user: req.user.userId };
    const claims = await Claim.find(filter)
      .sort({ createdAt: -1 })
      .populate("project")
      .populate("user")
      .lean();
    const claimIds = claims.map((c) => c._id);
    const files = await ClaimFile.find({ claim: { $in: claimIds } }).lean();
    const claimsWithFiles = claims.map((c) => ({
      ...c,
      id: c._id.toString(),
      files: files
        .filter((f) => f.claim.toString() === c._id.toString())
        .map((f) => ({ ...f, id: f._id.toString() })),
    }));
    res.json(claimsWithFiles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch claims" });
  }
};

export const getClaim = async (req, res) => {
  try {
    const id = req.params.id;
    const claim = await Claim.findById(id).populate("project").populate("user").lean();
    if (!claim) return res.status(404).json({ message: "Not found" });
    if (
      req.user.role !== "AUDITOR" &&
      req.user.role !== "ADMIN" &&
      claim.user.toString() !== req.user.userId
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const files = await ClaimFile.find({ claim: id }).lean();
    res.json({
      ...claim,
      id: claim._id.toString(),
      files: files.map((f) => ({ ...f, id: f._id.toString() })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch claim" });
  }
};

export const approveClaim = async (req, res) => {
  try {
    const id = req.params.id;
    const claim = await Claim.findById(id).populate("project").populate("user");
    if (!claim) return res.status(404).json({ message: "Not found" });

    // Ensure user wallet is loaded
    if (claim.user && typeof claim.user === 'object' && !claim.user.wallet) {
      const user = await User.findById(claim.user._id || claim.user);
      if (user) {
        claim.user = user;
      }
    }

    console.log(`[Approve Claim] Starting approval for claim ${id}`);

    // 1) Update status
    claim.status = "APPROVED";
    claim.rejectionReason = null;
    await claim.save();
    console.log(`[Approve Claim] Status updated to APPROVED`);

    // 2) Prepare metadata for IPFS
    const metadata = {
      name: `Carbon Certificate #${claim._id}`,
      description: `Certificate for project ${claim.project?.name || claim.project}`,
      projectId: claim.project?._id?.toString(),
      claimId: claim._id.toString(),
      issuedAt: Date.now(),
      carbonAmount: 1, // TODO: supply actual amount from claim payload when available
    };
    console.log(`[Approve Claim] Metadata prepared:`, metadata);

    // 3) Upload metadata to IPFS
    let metadataCID = null;
    let metadataURI = "";
    try {
      console.log(`[Approve Claim] Uploading metadata to IPFS...`);
      metadataCID = await uploadMetadataJson(metadata);
      metadataURI = `ipfs://${metadataCID}`;
      console.log(`[Approve Claim] Metadata uploaded to IPFS: ${metadataCID}`);
    } catch (ipfsError) {
      console.error(`[Approve Claim] IPFS upload failed:`, ipfsError);
      // Continue without IPFS if it fails (optional step)
      // Generate a hash-based CID from metadata as fallback
      // This creates a deterministic identifier similar to IPFS CID
      metadataCID = generateFallbackCID(metadata);
      metadataURI = `metadata://${claim._id}`;
      console.log(`[Approve Claim] Using fallback metadata URI: ${metadataURI}`);
      console.log(`[Approve Claim] Using fallback metadataCID (hash-based): ${metadataCID}`);
    }

    // 4) Mint certificate NFT on-chain
    let tokenId = null;
    let txHash = null;
    let toAddress = null;
    try {
      console.log(`[Approve Claim] Minting NFT certificate...`);
      const signer = getSigner();
      toAddress = claim.user?.wallet || (await signer).address;
      console.log(`[Approve Claim] Minting to address: ${toAddress}`);
      
      // Convert MongoDB ObjectId to a valid uint256 number
      // Take the first 16 hex characters of ObjectId and convert to BigInt
      const projectObjectId = claim.project?._id?.toString() || "0";
      let projectIdNumber = 0;
      if (projectObjectId && projectObjectId !== "0" && projectObjectId.length >= 16) {
        // Take first 16 hex characters (8 bytes) to avoid overflow
        const hexString = projectObjectId.slice(0, 16);
        try {
          projectIdNumber = BigInt("0x" + hexString);
          // Ensure it fits in uint256 (max value is 2^256 - 1)
          // Take modulo to ensure it's within safe range
          const maxUint256 = BigInt("0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF");
          projectIdNumber = projectIdNumber % maxUint256;
        } catch (e) {
          console.warn(`[Approve Claim] Failed to convert projectId, using 0:`, e);
          projectIdNumber = 0;
        }
      }
      
      console.log(`[Approve Claim] Project ObjectId: ${projectObjectId}, ProjectId Number: ${projectIdNumber.toString()}`);
      
      const result = await mintCertificate(
        toAddress,
        projectIdNumber.toString(),
        metadata.carbonAmount,
        metadataURI
      );
      tokenId = result.tokenId;
      txHash = result.txHash;
      console.log(`[Approve Claim] NFT minted successfully. TokenId: ${tokenId}, TxHash: ${txHash}`);
    } catch (mintError) {
      console.error(`[Approve Claim] NFT minting failed:`, mintError);
      // Revert claim status if minting fails
      claim.status = "PENDING";
      await claim.save();
      throw new Error(`Failed to mint NFT: ${mintError.message}`);
    }

    // 5) Save certificate in DB
    const certificate = await Certificate.create({
      claimId: claim._id,
      projectId: claim.project?._id,
      tokenId: tokenId?.toString() || "",
      txHash,
      metadataCID,
      owner: toAddress,
    });
    console.log(`[Approve Claim] Certificate saved to DB: ${certificate._id}`);

    claim.certificate = certificate._id;
    claim.tokenId = certificate.tokenId;
    await claim.save();

    console.log(`[Approve Claim] Approval completed successfully`);
    res.json({ ...claim.toObject(), certificate });
  } catch (err) {
    console.error(`[Approve Claim] Error:`, err);
    console.error(`[Approve Claim] Error stack:`, err.stack);
    const errorMessage = err.message || "Could not approve claim";
    res.status(500).json({ 
      message: errorMessage,
      details: process.env.NODE_ENV === "development" ? err.stack : undefined
    });
  }
};

export const rejectClaim = async (req, res) => {
  try {
    const id = req.params.id;
    const { reason } = req.body;
    const updated = await Claim.findByIdAndUpdate(
      id,
      { status: "REJECTED", rejectionReason: reason || "No reason provided" },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not reject claim" });
  }
};

export const uploadClaimFile = async (req, res) => {
  try {
    const id = req.params.id;
    if (!req.file) {
      return res.status(400).json({ message: "File required" });
    }
    const claim = await Claim.findById(id);
    if (!claim) return res.status(404).json({ message: "Claim not found" });
    if (
      req.user.role !== "AUDITOR" &&
      req.user.role !== "ADMIN" &&
      claim.user.toString() !== req.user.userId
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const relativePath = `uploads/${req.file.filename}`;
    const customName = req.body.customName || req.file.originalname; // Lấy tên tùy chỉnh hoặc dùng tên gốc
    const fileRecord = await ClaimFile.create({
      claim: id,
      fileUrl: relativePath,
      customName: customName,
      originalName: req.file.originalname,
    });
    // TODO: integrate IPFS later
    res.status(201).json(fileRecord);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not upload file" });
  }
};

