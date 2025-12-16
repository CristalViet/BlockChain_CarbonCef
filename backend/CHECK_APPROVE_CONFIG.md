# Checklist: Kiểm tra cấu hình để Approve Claim

Khi approve claim bị lỗi, hãy kiểm tra các mục sau trong `backend/.env`:

## 1. Web3 Configuration (Bắt buộc)

```env
WEB3_RPC_URL="https://sepolia.infura.io/v3/YOUR_KEY"
# Hoặc: https://rpc.sepolia.org (public RPC)

WEB3_PRIVATE_KEY="your_private_key_here"
# Private key của ví deployer (không có 0x prefix)

CHAIN_ID=11155111
# Sepolia chain ID
```

**Kiểm tra:**
- ✅ RPC URL có hoạt động không? Test bằng cách truy cập URL trong browser
- ✅ Private key có đúng format không? (64 ký tự hex, không có 0x)
- ✅ Ví có đủ Sepolia ETH để pay gas không?

## 2. Contract Addresses (Bắt buộc)

```env
NFT_CONTRACT_ADDRESS="0xYourNftAddress"
TOKEN_CONTRACT_ADDRESS="0xYourTokenAddress"
MARKETPLACE_CONTRACT_ADDRESS="0xYourMarketplaceAddress"
```

**Kiểm tra:**
- ✅ Addresses có đúng network không? (Sepolia vs Mainnet)
- ✅ Addresses có đúng format không? (0x + 40 ký tự hex)
- ✅ Contracts đã được deploy chưa?

## 3. IPFS/Pinata Configuration (Tùy chọn nhưng khuyến nghị)

```env
PINATA_JWT="your_pinata_jwt_token"
# Hoặc
PINATA_API_KEY="your_pinata_api_key"
PINATA_SECRET_KEY="your_pinata_secret_key"
```

**Lưu ý:**
- Nếu không có Pinata config, metadata sẽ dùng fallback URI
- NFT vẫn có thể được mint nhưng metadata không lưu trên IPFS

## 4. Kiểm tra Logs

Khi approve claim, kiểm tra terminal của backend để xem logs:

```
[Approve Claim] Starting approval for claim...
[Approve Claim] Status updated to APPROVED
[Approve Claim] Metadata prepared: {...}
[Approve Claim] Uploading metadata to IPFS...
[Approve Claim] Minting NFT certificate...
[Approve Claim] NFT minted successfully. TokenId: ..., TxHash: ...
[Approve Claim] Certificate saved to DB
[Approve Claim] Approval completed successfully
```

**Nếu thấy lỗi:**
- `IPFS upload failed` → Kiểm tra Pinata credentials (không bắt buộc)
- `NFT minting failed` → Kiểm tra Web3 config và contract addresses
- `WEB3_PRIVATE_KEY not configured` → Thêm private key vào .env
- `NFT contract address missing` → Thêm NFT_CONTRACT_ADDRESS vào .env

## 5. Test Web3 Connection

Tạo file test: `backend/test-web3.js`

```javascript
import { getSigner, contractsConfig } from "./src/blockchain/web3.config.js";

async function test() {
  try {
    const signer = getSigner();
    const address = await signer.getAddress();
    const balance = await signer.provider.getBalance(address);
    console.log("Address:", address);
    console.log("Balance:", ethers.formatEther(balance), "ETH");
    console.log("NFT Contract:", contractsConfig.nftAddress);
  } catch (err) {
    console.error("Error:", err.message);
  }
}

test();
```

Chạy: `node backend/test-web3.js`

## 6. Common Errors

### "WEB3_PRIVATE_KEY not configured"
→ Thêm `WEB3_PRIVATE_KEY` vào `backend/.env`

### "NFT contract address missing"
→ Thêm `NFT_CONTRACT_ADDRESS` vào `backend/.env`

### "insufficient funds for gas"
→ Nạp Sepolia ETH vào ví deployer

### "nonce too high" hoặc "replacement transaction underpriced"
→ Đợi vài phút hoặc reset nonce

### "execution reverted"
→ Kiểm tra contract address có đúng không
→ Kiểm tra contract có function `mintCertificate` không

## 7. Debug Mode

Để xem error chi tiết hơn, set trong `backend/.env`:
```env
NODE_ENV=development
```

Error response sẽ bao gồm stack trace.

