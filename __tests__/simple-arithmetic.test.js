// __tests__/simple-arithmetic.test.js
// No imports - pure JavaScript test

describe('Basic arithmetic', () => {
    test('addition works', () => {
      expect(1 + 1).toBe(2);
    });
  
    test('multiplication works', () => {
      expect(2 * 3).toBe(6);
    });
  
    test('array operations', () => {
      const numbers = [1, 2, 3];
      expect(numbers).toHaveLength(3);
      expect(numbers).toContain(2);
    });
  });