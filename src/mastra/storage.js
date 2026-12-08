import { Memory } from '@mastra/memory';
import { PostgresStore } from '@mastra/pg';

export function getPgStore() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) return undefined;

  if (!globalThis.__ledgermindPgStore) {
    globalThis.__ledgermindPgStore = new PostgresStore({
      id: 'ledgermind-pg',
      connectionString,
    });
  }

  return globalThis.__ledgermindPgStore;
}

export function getDecisionMemory() {
  const storage = getPgStore();
  if (!storage) return undefined;

  if (!globalThis.__ledgermindDecisionMemory) {
    globalThis.__ledgermindDecisionMemory = new Memory({
      storage,
      options: { lastMessages: 12 },
    });
  }

  return globalThis.__ledgermindDecisionMemory;
}
