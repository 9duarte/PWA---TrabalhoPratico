import { vi } from 'vitest';

// Os testes não abrem ligações em tempo real
vi.mock('socket.io-client', () => ({
  io: () => ({ on: vi.fn(), connect: vi.fn(), disconnect: vi.fn(), active: false }),
}));
