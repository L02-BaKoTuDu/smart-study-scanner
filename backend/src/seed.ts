/**
 * Nạp dữ liệu demo cho Smart Study Scanner.
 * Chạy: `npm run seed`
 */
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from './config/db';
import { logger } from './config/logger';
import { SubjectModel } from './models/Subject.model';
import { SlideModel } from './models/Slide.model';
import { KeywordModel } from './models/Keyword.model';

const SUBJECTS = [
  {
    name: 'Operating Systems',
    code: 'OS',
    color: '#1A56DB',
    description: 'CS301 — Hệ điều hành',
  },
  {
    name: 'Database Systems',
    code: 'DBMS',
    color: '#0EA5E9',
    description: 'CS302 — Hệ quản trị CSDL',
  },
  {
    name: 'Computer Networks',
    code: 'NET',
    color: '#14B8A6',
    description: 'CS303 — Mạng máy tính',
  },
  {
    name: 'Algorithms & DS',
    code: 'ALGO',
    color: '#8B5CF6',
    description: 'CS304 — Thuật toán & Cấu trúc dữ liệu',
  },
];

const SUBJECT_KEYWORDS: Record<string, string[]> = {
  'Operating Systems': [
    'mutex',
    'semaphore',
    'deadlock',
    'paging',
    'threads',
    'critical section',
  ],
  'Database Systems': ['b-tree', 'acid', '2pl', 'wal', 'normalization', 'sharding'],
  'Computer Networks': ['tcp handshake', 'subnetting', 'bgp', 'dns', 'packet loss', 'socket'],
  'Algorithms & DS': ['dijkstra', 'red-black tree', 'dynamic programming', 'quicksort'],
};

const SLIDES = [
  {
    key: 'os-01',
    subject: 'Operating Systems',
    title: 'Process Synchronization & Mutex',
    lecture: 'Lecture 08: Critical Sections & Binary Semaphores',
    age: 'Captured 15 mins ago',
    ocrText:
      'CS301: Process Synchronization. Race condition occurs when multiple threads access shared memory concurrently. A Semaphore S is an integer variable accessed solely through atomic wait(S) and signal(S) operations. The Critical Section problem requires Mutual Exclusion, Progress, and Bounded Waiting.',
    keywords: ['semaphore', 'mutex', 'critical section', 'wait()', 'signal()', 'race condition'],
    bbox: '[124, 88, 310, 142]',
    confidence: 99.4,
    capturedAt: new Date(Date.now() - 15 * 60 * 1000),
  },
  {
    key: 'os-02',
    subject: 'Operating Systems',
    title: "Deadlock Characterization & Banker's Algorithm",
    lecture: 'Lecture 10: Resource Allocation Graphs',
    age: 'Captured 2 days ago',
    ocrText:
      "Deadlock occurs if and only if four Coffman conditions hold: 1. Mutual Exclusion, 2. Hold and Wait, 3. No Preemption, 4. Circular Wait. Banker's algorithm tests for safe states before allocating resources.",
    keywords: ['deadlock', "banker's algorithm", 'circular wait', 'safe state', 'coffman'],
    bbox: '[80, 110, 290, 160]',
    confidence: 98.7,
    capturedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    key: 'db-01',
    subject: 'Database Systems',
    title: 'B+ Tree Indexing & Node Splitting Mechanics',
    lecture: 'Lecture 14: Storage & Indexing Engines',
    age: 'Captured Yesterday',
    ocrText:
      'B+ Tree is a self-balancing search tree. Every internal node contains at most M children and at least ceil(M/2) children. Leaf nodes are linked sequentially in a doubly-linked list for high-speed range queries. Insertion overflow triggers node split at midpoint.',
    keywords: ['b-tree', 'b+ tree', 'node split', 'range queries', 'indexing'],
    bbox: '[95, 60, 320, 180]',
    confidence: 99.1,
    capturedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    key: 'db-02',
    subject: 'Database Systems',
    title: 'ACID Transactions & Two-Phase Locking (2PL)',
    lecture: 'Lecture 16: Concurrency Control & WAL',
    age: 'Captured 4 days ago',
    ocrText:
      'ACID guarantees: Atomicity, Consistency, Isolation, Durability. Strict 2PL: A transaction must release all exclusive locks only at commit time. Write-Ahead Logging (WAL) ensures durability.',
    keywords: ['acid', '2pl', 'wal', 'concurrency control', 'durability'],
    bbox: '[110, 90, 300, 150]',
    confidence: 99.6,
    capturedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
  },
  {
    key: 'net-01',
    subject: 'Computer Networks',
    title: 'TCP 3-Way Handshake & Connection Teardown',
    lecture: 'Lecture 19: Transport Layer Protocols',
    age: 'Captured 3 days ago',
    ocrText:
      'Transmission Control Protocol (TCP) establishes reliable stream connections using the 3-Way Handshake: 1. Client sends SYN (seq=x), 2. Server replies with SYN-ACK (seq=y, ack=x+1), 3. Client responds with ACK (ack=y+1). State moves to ESTABLISHED.',
    keywords: ['tcp handshake', 'syn-ack', 'seq', 'established', 'socket'],
    bbox: '[70, 75, 330, 160]',
    confidence: 99.2,
    capturedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
];

async function seed(): Promise<void> {
  await connectDatabase();
  logger.info('Bắt đầu nạp dữ liệu demo...');

  await Promise.all([
    KeywordModel.deleteMany({}),
    SlideModel.deleteMany({}),
    SubjectModel.deleteMany({}),
  ]);

  const subjectDocs = await SubjectModel.insertMany(SUBJECTS);
  const subjectByName = new Map(subjectDocs.map((s) => [s.name, s]));

  const slideDocs = await SlideModel.insertMany(
    SLIDES.map((slide) => ({
      subjectId: subjectByName.get(slide.subject)?._id ?? null,
      title: slide.title,
      lecture: slide.lecture,
      imageUrl: `https://cdn.smart-studyscanner.app/slides/${slide.key}.jpg`,
      ocrText: slide.ocrText,
      keywords: slide.keywords,
      bbox: slide.bbox,
      confidence: slide.confidence,
      capturedAt: slide.capturedAt,
    })),
  );

  const keywordDocs: { subjectId: mongoose.Types.ObjectId; term: string; enabled: boolean }[] = [];
  for (const [subjectName, terms] of Object.entries(SUBJECT_KEYWORDS)) {
    const subject = subjectByName.get(subjectName);
    if (!subject) continue;
    for (const term of terms) {
      keywordDocs.push({ subjectId: subject._id, term, enabled: true });
    }
  }
  await KeywordModel.insertMany(keywordDocs);

  logger.info(
    `Đã nạp ${subjectDocs.length} môn học, ${slideDocs.length} slide và ${keywordDocs.length} keyword rule.`,
  );

  await disconnectDatabase();
  process.exit(0);
}

seed().catch((error) => {
  logger.error('Seed thất bại', { message: error.message });
  process.exit(1);
});
