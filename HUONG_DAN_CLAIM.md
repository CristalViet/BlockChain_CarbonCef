# Hướng Dẫn về Claim và File Upload

## 1. Claim là gì?

**Claim** (Yêu cầu chứng nhận) là một đơn mà người dùng (USER) gửi lên để xin chứng nhận carbon credits cho một dự án cụ thể.

### Cấu trúc của Claim:
- **User**: Người tạo claim
- **Project**: Dự án liên quan (ví dụ: Reforestation Program, Solar Farm, etc.)
- **Status**: Trạng thái
  - `PENDING`: Đang chờ auditor xét duyệt
  - `APPROVED`: Đã được duyệt → Tự động mint NFT Certificate
  - `REJECTED`: Bị từ chối
- **Files**: Các file bằng chứng (PDF, hình ảnh) đính kèm
- **Certificate**: NFT Certificate được tạo khi claim được approve

## 2. File Upload - Được upload lên đâu?

### Hiện tại (Local Storage):
Files được upload lên **local storage** trong thư mục:
```
backend/uploads/
```

### Quy trình upload:

1. **User tạo Claim** → POST `/claims` với `projectId`
2. **User upload files** → POST `/claims/:id/files` với file đính kèm
3. **File được lưu** vào `backend/uploads/` với tên unique:
   ```
   {timestamp}-{random}-{originalname}
   ```
4. **File URL** được lưu trong database: `uploads/{filename}`

### Các loại file được phép:
- ✅ PDF (`application/pdf`)
- ✅ PNG (`image/png`)
- ✅ JPEG (`image/jpeg`)

### Endpoint Upload:
```
POST /claims/:id/files
Content-Type: multipart/form-data
Body: { file: <file> }
```

## 3. Metadata Upload lên IPFS

Khi claim được **APPROVE**, hệ thống sẽ:

1. **Tạo metadata** cho Certificate:
   ```json
   {
     "name": "Carbon Certificate #123",
     "description": "Certificate for project Reforestation Program",
     "projectId": "...",
     "claimId": "...",
     "issuedAt": 1234567890,
     "carbonAmount": 1
   }
   ```

2. **Upload metadata lên IPFS** (sử dụng Pinata):
   - File: `backend/src/blockchain/ipfs.service.js`
   - Cần cấu hình Pinata credentials trong `backend/.env`:
     ```env
     PINATA_JWT=your_pinata_jwt_token
     # Hoặc
     PINATA_API_KEY=your_key
     PINATA_SECRET_KEY=your_secret
     ```

3. **Mint NFT Certificate** trên blockchain với metadata URI: `ipfs://{CID}`

## 4. Truy cập Files

### Local Files:
Files được serve qua endpoint:
```
GET http://localhost:4000/uploads/{filename}
```

### Trong Frontend:
```javascript
const fileUrl = `http://localhost:4000${claimFile.fileUrl}`;
// Ví dụ: http://localhost:4000/uploads/1234567890-123456789-evidence.pdf
```

## 5. TODO - Tích hợp IPFS cho Files

Hiện tại files chỉ lưu local. Có comment trong code:
```javascript
// TODO: integrate IPFS later
```

Để upload files lên IPFS, cần:
1. Cấu hình Pinata credentials
2. Sửa `uploadClaimFile` trong `claimController.js` để upload file lên IPFS
3. Lưu IPFS hash thay vì local path

## 6. Ví dụ Flow

### User tạo Claim:
```bash
POST /claims
{
  "projectId": "507f1f77bcf86cd799439011"
}
```

### User upload file bằng chứng:
```bash
POST /claims/507f1f77bcf86cd799439012/files
Content-Type: multipart/form-data
file: [PDF/Image file]
```

### Auditor approve claim:
```bash
POST /claims/507f1f77bcf86cd799439012/approve
```

→ Hệ thống tự động:
1. Upload metadata lên IPFS
2. Mint NFT Certificate
3. Lưu certificate vào database

## 7. Cấu trúc Thư mục

```
backend/
├── uploads/              # Files được lưu ở đây
│   ├── 1234567890-123-evidence.pdf
│   ├── 1234567891-456-photo.png
│   └── ...
├── src/
│   ├── controllers/
│   │   └── claimController.js    # Logic xử lý claim
│   ├── routes/
│   │   └── claimRoutes.js        # Routes + multer config
│   └── blockchain/
│       └── ipfs.service.js       # Upload metadata lên IPFS
```

## 8. Lưu ý

- ⚠️ Files hiện tại chỉ lưu **local**, không phải IPFS
- ⚠️ Cần cấu hình Pinata để upload metadata lên IPFS khi approve
- ⚠️ Files có thể bị mất nếu xóa thư mục `uploads/`
- 💡 Nên tích hợp IPFS cho files để đảm bảo persistence

