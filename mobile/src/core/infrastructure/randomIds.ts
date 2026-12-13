import { randomUUID } from 'expo-crypto';
import type { IdGenerator } from '../contracts/ids';

export const randomIds: IdGenerator = { next: randomUUID };
