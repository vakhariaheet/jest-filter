import { Calculator } from './calculator';

describe('Calculator', () => {
  let calculator: Calculator;

  beforeEach(() => {
    calculator = new Calculator();
  });

//   describe('add', () => {
//     it('should add two positive numbers correctly', () => {
//       expect(calculator.add(2, 3)).toBe(5);
//     });

//     it('should add negative numbers correctly', () => {
//       expect(calculator.add(-2, -3)).toBe(-5);
//     });

//     it('should add positive and negative numbers correctly', () => {
//       expect(calculator.add(5, -3)).toBe(2);
//     });

//     it('should handle zero correctly', () => {
//       expect(calculator.add(0, 5)).toBe(5);
//       expect(calculator.add(5, 0)).toBe(5);
//     });

//     it('should handle decimal numbers', () => {
//       expect(calculator.add(0.1, 0.2)).toBeCloseTo(0.3);
//     });
//   });

//   describe('subtract', () => {
//     it('should subtract two positive numbers correctly', () => {
//       expect(calculator.subtract(5, 3)).toBe(2);
//     });

//     it('should subtract negative numbers correctly', () => {
//       expect(calculator.subtract(-2, -5)).toBe(3);
//     });

//     it('should handle zero correctly', () => {
//       expect(calculator.subtract(5, 0)).toBe(5);
//       expect(calculator.subtract(0, 5)).toBe(-5);
//     });

//     it('should handle decimal numbers', () => {
//       expect(calculator.subtract(0.3, 0.1)).toBeCloseTo(0.2);
//     });
//   });

//   describe('multiply', () => {
//     it('should multiply two positive numbers correctly', () => {
//       expect(calculator.multiply(3, 4)).toBe(12);
//     });

//     it('should multiply by zero', () => {
//       expect(calculator.multiply(5, 0)).toBe(0);
//       expect(calculator.multiply(0, 5)).toBe(0);
//     });

//     it('should multiply negative numbers correctly', () => {
//       expect(calculator.multiply(-3, 4)).toBe(-12);
//       expect(calculator.multiply(-3, -4)).toBe(12);
//     });

//     it('should handle decimal numbers', () => {
//       expect(calculator.multiply(0.1, 0.2)).toBeCloseTo(0.02);
//     });
//   });

  describe('divide', () => {
    it('should divide two positive numbers correctly', () => {
      expect(calculator.divide(10, 2)).toBe(5);
    });

    it('should divide negative numbers correctly', () => {
      expect(calculator.divide(-10, 2)).toBe(-5);
      expect(calculator.divide(-10, -2)).toBe(5);
    });

    it('should handle decimal results', () => {
      expect(calculator.divide(1, 3)).toBeCloseTo(0.333333);
    });

    it('should throw error when dividing by zero', () => {
      expect(() => calculator.divide(5, 0)).toThrow('Division by zero is not allowed');
    });

    it('should handle zero dividend', () => {
      expect(calculator.divide(0, 5)).toBe(0);
    });
  });
});