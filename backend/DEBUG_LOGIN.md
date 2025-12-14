# Hướng Dẫn Sửa Lỗi 401 - Invalid Credentials

## Nguyên nhân có thể:

1. **Chưa chạy seed data** - Database chưa có user nào
2. **Email/Password không đúng** - Sai chính tả hoặc format
3. **MongoDB chưa kết nối** - Database không hoạt động

## Cách sửa:

### Bước 1: Kiểm tra MongoDB đang chạy

```bash
# Kiểm tra MongoDB service (Windows)
# Mở Services và tìm MongoDB, đảm bảo đang chạy

# Hoặc kiểm tra connection string trong backend/.env
MONGO_URI="mongodb://localhost:27017/carbon_claims"
```

### Bước 2: Chạy Seed Data

```bash
cd backend
npm run seed
```

Bạn sẽ thấy output:
```
🌱 Starting seed...
Connected to MongoDB
✅ Created 5 users
✅ Created 5 projects
...
📋 Login credentials:
  Admin:   admin@carbon.com / password123
  Auditor: auditor@carbon.com / password123
  User1:   user1@carbon.com / password123
  User2:   user2@carbon.com / password123
  User3:   user3@carbon.com / password123
```

### Bước 3: Kiểm tra Users trong Database

Chạy script kiểm tra:
```bash
cd backend
node check-users.js
```

### Bước 4: Đăng nhập với thông tin đúng

**Thông tin đăng nhập sau khi seed:**

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Admin | `admin@carbon.com` | `password123` |
| Auditor | `auditor@carbon.com` | `password123` |
| User | `user1@carbon.com` | `password123` |

**Lưu ý:**
- Email không phân biệt hoa thường (đã fix)
- Mật khẩu chính xác: `password123` (không có khoảng trắng)
- Đảm bảo không có lỗi chính tả

### Bước 5: Kiểm tra Logs

Khi đăng nhập, kiểm tra terminal của backend để xem logs:
- `Login attempt:` - Email và độ dài password
- `User found:` - User đã tìm thấy
- `Login successful` - Đăng nhập thành công
- `User not found` - Email không đúng
- `Password mismatch` - Mật khẩu không đúng

## Nếu vẫn lỗi:

1. **Kiểm tra backend/.env có đúng MONGO_URI không**
2. **Restart backend server** sau khi chạy seed
3. **Xóa và seed lại** nếu cần:
   ```bash
   # Seed script sẽ tự động xóa dữ liệu cũ
   npm run seed
   ```
