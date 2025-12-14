# Sửa Lỗi RPC URL - Invalid Project ID

## Vấn đề

Lỗi: `401 Unauthorized - invalid project id`

URL hiện tại có vẻ chứa 2 project ID được ghép lại:
```
https://sepolia.infura.io/v3/b8775b4f6cc0cc51b912e9e6467f865292fc6b3746813d1e984c102e154cde41
```

## Cách sửa

### Option 1: Sử dụng Infura Project ID đúng

1. Lấy Infura Project ID từ https://infura.io/dashboard
2. Cập nhật `backend/.env`:
```env
WEB3_RPC_URL="https://sepolia.infura.io/v3/YOUR_PROJECT_ID"
```

**Lưu ý:** Project ID thường có 32 ký tự hex, ví dụ: `b8775b4f6cc0cc51b912e9e6467f8652`

### Option 2: Sử dụng Public RPC (Miễn phí, không cần API key)

Cập nhật `backend/.env`:
```env
WEB3_RPC_URL="https://rpc.sepolia.org"
```

Hoặc các public RPC khác:
```env
WEB3_RPC_URL="https://ethereum-sepolia-rpc.publicnode.com"
```

### Option 3: Sử dụng Alchemy (Nếu có)

```env
WEB3_RPC_URL="https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY"
```

## Kiểm tra lại

Sau khi sửa, chạy lại test:
```bash
cd backend
node test-web3-config.js
```

Bạn sẽ thấy:
```
2. Testing RPC Connection:
   ✅ RPC connected successfully
   Current block: [số block]
```

## Lưu ý

- Public RPC có thể chậm hơn và có rate limit
- Infura free tier có giới hạn 100,000 requests/day
- Nên dùng Infura hoặc Alchemy cho production
