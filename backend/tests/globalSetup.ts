import { MongoMemoryServer } from 'mongodb-memory-server';

/**
 * Khởi động MỘT MongoDB in-memory dùng chung cho toàn bộ test suite
 * (thay vì mỗi file test một instance → nhanh hơn nhiều).
 *
 * ⚠️ `globalSetup` và `globalTeardown` chạy trong cùng tiến trình cha của Jest và dùng
 * chung module cache → biến module-level ở đây được giữa hai lần gọi. Nếu lưu vào
 * `globalThis` riêng thì `globalTeardown` có thể không nhìn thấy instance → mongod không
 * được tắt → Jest treo sau khi test xong (CI bị treo).
 */
let mongoServer: MongoMemoryServer | undefined;

export default async function globalSetup(): Promise<void> {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGO_TEST_URI = mongoServer.getUri();
}

export async function globalTeardown(): Promise<void> {
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = undefined;
  }
}
