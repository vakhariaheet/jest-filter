/**
 * Array utility functions
 */
export class ArrayUtils {
  static findMax(numbers: number[]): number {
    if (numbers.length === 0) {
      throw new Error("Array cannot be empty");
    }
    return Math.max(...numbers);
  }

  static findMin(numbers: number[]): number {
    if (numbers.length === 0) {
      throw new Error("Array cannot be empty");
    }
    return Math.min(...numbers);
  }

  static sum(numbers: number[]): number {
    return numbers.reduce((sum, num) => sum + num, 0);
  }

  static average(numbers: number[]): number {
    if (numbers.length === 0) {
      throw new Error("Array cannot be empty");
    }
    return this.sum(numbers) / numbers.length;
  }

  static removeDuplicates<T>(array: T[]): T[] {
    return [...new Set(array)];
  }
}