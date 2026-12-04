import { setupServer } from 'msw/node';
// Handlers
import { handlers } from './handlers';

export const server = setupServer(...handlers);
