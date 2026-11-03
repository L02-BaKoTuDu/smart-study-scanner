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

/**
 * Cô lập môi trường test khỏi `.env` và biến môi trường của máy dev.
 *
 * ⚠️ VÌ SAO CẦN THIẾT:
 * - `src/config/env.ts` gọi `dotenv.config()` khi được import → nếu máy dev có file
 *   `.env` với `API_KEY=<khóa thật>`, mọi endpoint ghi sẽ trả `401` → test fail.
 * - Tương tự, `MONGODB_URI` trong `.env` có thể trỏ tới Atlas thật.
 * - Trên CI không có `.env` nên test vẫn xanh → **"pass ở CI nhưng fail ở local"**,
 *   một loại bug rất khó phát hiện.
 *
 * `globalSetup` chạy TRƯỚC mọi worker → `process.env` được kế thừa xuống worker
 * (giống cách `MONGO_TEST_URI` hoạt động). `dotenv` **không ghi đè** biến đã tồn tại,
 * nên set ở đây là biện pháp chắc chắn nhất.
 */
function isolateTestEnv(): void {
  process.env.NODE_ENV = 'test';
  // API key rỗng → `requireApiKey` mở toàn bộ endpoint ghi (đúng kỳ vọng của test hiện tại).
  process.env.API_KEY = '';
  process.env.LOG_LEVEL = 'silent';
  // Không dùng URI nào ngoài MongoDB in-memory.
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/smart-study-scanner-test';
  process.env.CORS_ORIGIN = '*';
  process.env.SERVER_URL = 'http://localhost:3000';
}

export default async function globalSetup(): Promise<void> {
  isolateTestEnv();
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGO_TEST_URI = mongoServer.getUri();
}

export async function globalTeardown(): Promise<void> {
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = undefined;
  }
}
