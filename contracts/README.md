# Carbon Certificate Smart Contracts

Smart contracts for the Carbon Certificate and Marketplace system.

## Contracts

1. **CarbonCertificate** (ERC721) - NFT certificates representing carbon credits
2. **CarbonCreditToken** (ERC20) - Token used for marketplace transactions
3. **CarbonMarketplace** - Marketplace for buying/selling certificates

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
PRIVATE_KEY=your_private_key_here
ETHERSCAN_API_KEY=your_etherscan_api_key
```

3. Compile contracts:
```bash
npm run compile
```

4. Deploy to Sepolia:
```bash
npm run deploy:sepolia
```

5. Copy the deployed addresses to your backend `.env` file:
```
NFT_CONTRACT_ADDRESS="0x..."
TOKEN_CONTRACT_ADDRESS="0x..."
MARKETPLACE_CONTRACT_ADDRESS="0x..."
```

## Testing

```bash
npm test
```

## Local Development

Start local Hardhat node:
```bash
npx hardhat node
```

Deploy to local network:
```bash
npm run deploy:local
```

