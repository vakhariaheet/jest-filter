import { ArrayUtils } from './array-utils';

describe('ArrayUtils', () => {
  describe('findMax', () => {
    it('should find maximum in positive numbers', () => {
      expect(ArrayUtils.findMax([1, 5, 3, 9, 2])).toBe(9);
    });

    it('should find maximum in negative numbers', () => {
      expect(ArrayUtils.findMax([-1, -5, -3, -9, -2])).toBe(-1);
    });

    it('should find maximum in mixed numbers', () => {
      expect(ArrayUtils.findMax([-1, 5, -3, 9, -2])).toBe(9);
    });

    it('should handle single element array', () => {
      expect(ArrayUtils.findMax([42])).toBe(42);
    });

    it('should handle array with duplicates', () => {
      expect(ArrayUtils.findMax([5, 5, 5, 5])).toBe(5);
    });

    it('should handle decimal numbers', () => {
      expect(ArrayUtils.findMax([1.5, 2.7, 1.2, 3.8])).toBe(3.8);
    });

    it('should throw error for empty array', () => {
      expect(() => ArrayUtils.findMax([])).toThrow('Array cannot be empty');
    });
  });

  describe('findMin', () => {
    it('should find minimum in positive numbers', () => {
      expect(ArrayUtils.findMin([1, 5, 3, 9, 2])).toBe(1);
    });

    it('should find minimum in negative numbers', () => {
      expect(ArrayUtils.findMin([-1, -5, -3, -9, -2])).toBe(-9);
    });

    it('should find minimum in mixed numbers', () => {
      expect(ArrayUtils.findMin([-1, 5, -3, 9, -2])).toBe(-3);
    });

    it('should handle single element array', () => {
      expect(ArrayUtils.findMin([42])).toBe(42);
    });

    it('should handle array with duplicates', () => {
      expect(ArrayUtils.findMin([5, 5, 5, 5])).toBe(5);
    });

    it('should handle decimal numbers', () => {
      expect(ArrayUtils.findMin([1.5, 2.7, 1.2, 3.8])).toBe(1.2);
    });

    it('should throw error for empty array', () => {
      expect(() => ArrayUtils.findMin([])).toThrow('Array cannot be empty');
    });
  });

  describe('sum', () => {
    it('should sum positive numbers', () => {
      expect(ArrayUtils.sum([1, 2, 3, 4, 5])).toBe(15);
    });

    it('should sum negative numbers', () => {
      expect(ArrayUtils.sum([-1, -2, -3])).toBe(-6);
    });

    it('should sum mixed numbers', () => {
      expect(ArrayUtils.sum([1, -2, 3, -4, 5])).toBe(3);
    });

    it('should handle empty array', () => {
      expect(ArrayUtils.sum([])).toBe(0);
    });

    it('should handle single element', () => {
      expect(ArrayUtils.sum([42])).toBe(42);
    });

    it('should handle decimal numbers', () => {
      expect(ArrayUtils.sum([0.1, 0.2, 0.3])).toBeCloseTo(0.6);
    });

    it('should handle zeros', () => {
      expect(ArrayUtils.sum([0, 0, 0, 5])).toBe(5);
    });
  });

  describe('average', () => {
    it('should calculate average of positive numbers', () => {
      expect(ArrayUtils.average([1, 2, 3, 4, 5])).toBe(3);
    });

    it('should calculate average of negative numbers', () => {
      expect(ArrayUtils.average([-2, -4, -6])).toBe(-4);
    });

    it('should calculate average of mixed numbers', () => {
      expect(ArrayUtils.average([1, -1, 2, -2])).toBe(0);
    });

    it('should handle single element', () => {
      expect(ArrayUtils.average([42])).toBe(42);
    });

    it('should handle decimal results', () => {
      expect(ArrayUtils.average([1, 2, 3])).toBeCloseTo(2);
    });

    it('should handle decimal inputs', () => {
      expect(ArrayUtils.average([0.1, 0.2, 0.3])).toBeCloseTo(0.2);
    });

    it('should throw error for empty array', () => {
      expect(() => ArrayUtils.average([])).toThrow('Array cannot be empty');
    });
  });

  describe('removeDuplicates', () => {
    it('should remove duplicate numbers', () => {
      const result = ArrayUtils.removeDuplicates([1, 2, 2, 3, 3, 3, 4]);
      expect(result).toEqual([1, 2, 3, 4]);
    });

    it('should remove duplicate strings', () => {
      const result = ArrayUtils.removeDuplicates(['a', 'b', 'b', 'c', 'c', 'c']);
      expect(result).toEqual(['a', 'b', 'c']);
    });

    it('should handle array with no duplicates', () => {
      const result = ArrayUtils.removeDuplicates([1, 2, 3, 4]);
      expect(result).toEqual([1, 2, 3, 4]);
    });

    it('should handle empty array', () => {
      const result = ArrayUtils.removeDuplicates([]);
      expect(result).toEqual([]);
    });

    it('should handle single element', () => {
      const result = ArrayUtils.removeDuplicates([42]);
      expect(result).toEqual([42]);
    });

    it('should handle array with all same elements', () => {
      const result = ArrayUtils.removeDuplicates([5, 5, 5, 5]);
      expect(result).toEqual([5]);
    });

    it('should preserve order of first occurrence', () => {
      const result = ArrayUtils.removeDuplicates([3, 1, 2, 1, 3]);
      expect(result).toEqual([3, 1, 2]);
    });

    it('should handle mixed types', () => {
      const result = ArrayUtils.removeDuplicates([1, '1', 2, '2', 1, '1']);
      expect(result).toEqual([1, '1', 2, '2']);
    });
  });
});