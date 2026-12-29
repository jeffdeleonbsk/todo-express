

import { randomUUIDv7 } from 'node:crypto';
import { generateUUID } from '../modules/shared/uuid-service';

export const generateUUIDv7: generateUUID = (): string => {
    return randomUUIDv7();
}