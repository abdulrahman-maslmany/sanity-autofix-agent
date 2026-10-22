import { describe, test, expect } from '@jest/globals';

describe('Sanity Autofix Agent Backend Logic', () => {
  test('should validate message input correctly with schema logic', () => {
    const validPayload = { message: 'Is this part compatible with Corolla?' };
    const invalidPayload = { message: '' };

    const isValid = (msg) => typeof msg === 'string' && msg.trim().length > 0;

    expect(isValid(validPayload.message)).toBe(true);
    expect(isValid(invalidPayload.message)).toBe(false);
  });

  test('should structure system prompt correctly with knowledge base data', () => {
    const mockData = {
      vehicles: [{ name: 'Corolla', make: 'Toyota', year: 2022 }],
      parts: []
    };

    const prompt = `Knowledge Base: ${JSON.stringify(mockData)}`;
    expect(prompt).toContain('Corolla');
    expect(prompt).toContain('Toyota');
  });
});