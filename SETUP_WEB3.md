# Web3 Setup Guide

Sau khi deploy contracts thành công, làm theo các bước sau:

## Bước 1: Copy Contract Addresses vào Backend

Cập nhật file `backend/.env` với các addresses từ deploy:

```env
NFT_CONTRACT_ADDRESS="0x..." # CarbonCertificate address
TOKEN_CONTRACT_ADDRESS="0x..." # CarbonCreditToken address  
MARKETPLACE_CONTRACT_ADDRESS="0x..." # CarbonMarketplace address
WEB3_RPC_URL="https://sepolia.infura.io/v3/YOUR_KEY" # Sepolia RPC
WEB3_PRIVATE_KEY="your_private_key" # Private key của deployer
CHAIN_ID=11155111 # Sepolia chain ID
```

## Bước 2: Copy ABIs vào Backend

Chạy script để copy ABI từ artifacts:

```bash
cd contracts
npm run copy-abi
```

Hoặc copy thủ công từ:
- `contracts/artifacts/contracts/CarbonCertificate.sol/CarbonCertificate.json` → `backend/src/blockchain/abis/CarbonCertificate.json`
- `contracts/artifacts/contracts/CarbonCreditToken.sol/CarbonCreditToken.json` → `backend/src/blockchain/abis/CarbonCreditToken.json`
- `contracts/artifacts/contracts/CarbonMarketplace.sol/CarbonMarketplace.json` → `backend/src/blockchain/abis/CarbonMarketplace.json`

**Lưu ý:** Chỉ copy phần `abi` array từ file JSON, không copy toàn bộ file.

## Bước 3: Cập nhật Frontend

Cập nhật file `frontend/.env.local`:

```env
NEXT_PUBLIC_API_BASE="http://localhost:4000"
NEXT_PUBLIC_NFT_CONTRACT_ADDRESS="0x..." # CarbonCertificate address
NEXT_PUBLIC_MARKETPLACE_CONTRACT_ADDRESS="0x..." # CarbonMarketplace address
NEXT_PUBLIC_CHAIN_ID=11155111 # Sepolia
```

## Bước 4: Test Flow

1. **Start Backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Test Flow:**
   - Đăng nhập với auditor account
   - Approve một claim → Sẽ tự động mint NFT certificate
   - Kiểm tra MongoDB collection `certificates` để xem certificate đã được lưu
   - Kiểm tra trên Etherscan Sepolia để xem NFT đã được mint

## Bước 5: Verify Contracts (Optional)

Nếu muốn verify contracts trên Etherscan:

```bash
cd contracts
npx hardhat verify --network sepolia <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

## Troubleshooting

- **Lỗi "Contract address missing":** Kiểm tra lại `.env` files
- **Lỗi "Insufficient funds":** Cần Sepolia ETH trong ví deployer
- **Lỗi "Invalid RPC":** Kiểm tra `WEB3_RPC_URL` trong backend `.env`






