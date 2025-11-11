import { StringUtils } from './string-utils';

describe('StringUtils', () => {
  describe.skip('capitalize', () => {
    it('should capitalize first letter of a word', () => {
      expect(StringUtils.capitalize('hello')).toBe('Hello');
    });

    it('should handle already capitalized words', () => {
      expect(StringUtils.capitalize('Hello')).toBe('Hello');
    });

    it('should handle uppercase words', () => {
      expect(StringUtils.capitalize('HELLO')).toBe('Hello');
    });

    it('should handle single character', () => {
      expect(StringUtils.capitalize('a')).toBe('A');
    });

    it('should handle empty string', () => {
      expect(StringUtils.capitalize('')).toBe('');
    });

    it('should handle mixed case words', () => {
      expect(StringUtils.capitalize('hElLo')).toBe('Hello');
    });

    it('should handle strings with numbers', () => {
      expect(StringUtils.capitalize('hello123')).toBe('Hello123');
    });
  });

  describe.skip('reverseString', () => {
    it('should reverse a simple string', () => {
      expect(StringUtils.reverseString('hello')).toBe('olleh');
    });

    it('should reverse a string with spaces', () => {
      expect(StringUtils.reverseString('hello world')).toBe('dlrow olleh');
    });

    it('should handle empty string', () => {
      expect(StringUtils.reverseString('')).toBe('');
    });

    it('should handle single character', () => {
      expect(StringUtils.reverseString('a')).toBe('a');
    });

    it('should handle palindrome', () => {
      expect(StringUtils.reverseString('racecar')).toBe('racecar');
    });

    it('should handle string with numbers and symbols', () => {
      expect(StringUtils.reverseString('abc123!@#')).toBe('#@!321cba');
    });
  });

  describe.skip('isPalindrome', () => {
    it('should return true for simple palindromes', () => {
      expect(StringUtils.isPalindrome('racecar')).toBe(true);
      expect(StringUtils.isPalindrome('level')).toBe(true);
    });

    it('should return false for non-palindromes', () => {
      expect(StringUtils.isPalindrome('hello')).toBe(false);
      expect(StringUtils.isPalindrome('world')).toBe(false);
    });

    it('should handle case insensitive palindromes', () => {
      expect(StringUtils.isPalindrome('Racecar')).toBe(true);
      expect(StringUtils.isPalindrome('RaceCar')).toBe(true);
    });

    it('should handle palindromes with spaces and punctuation', () => {
      expect(StringUtils.isPalindrome('A man a plan a canal Panama')).toBe(true);
      expect(StringUtils.isPalindrome('race a car')).toBe(false);
    });

    it('should handle empty string', () => {
      expect(StringUtils.isPalindrome('')).toBe(true);
    });

    it('should handle single character', () => {
      expect(StringUtils.isPalindrome('a')).toBe(true);
    });

    it('should handle numeric palindromes', () => {
      expect(StringUtils.isPalindrome('12321')).toBe(true);
      expect(StringUtils.isPalindrome('12345')).toBe(false);
    });

    it('should ignore special characters', () => {
      expect(StringUtils.isPalindrome('Was it a car or a cat I saw?')).toBe(true);
    });
  });

  describe('wordCount', () => {
    it('should count words in a simple sentence', () => {
      expect(StringUtils.wordCount('hello world')).toBe(2);
    });

    it('should handle single word', () => {
      expect(StringUtils.wordCount('hello')).toBe(1);
    });

    it('should handle empty string', () => {
      expect(StringUtils.wordCount('')).toBe(0);
    });

    it('should handle string with only spaces', () => {
      expect(StringUtils.wordCount('   ')).toBe(0);
    });

    it('should handle multiple spaces between words', () => {
      expect(StringUtils.wordCount('hello    world   test')).toBe(3);
    });

    it('should handle leading and trailing spaces', () => {
      expect(StringUtils.wordCount('  hello world  ')).toBe(2);
    });

    it('should handle tabs and newlines', () => {
      expect(StringUtils.wordCount('hello\tworld\ntest')).toBe(3);
    });

    it('should count longer sentences correctly', () => {
      expect(StringUtils.wordCount('The quick brown fox jumps over the lazy dog')).toBe(9);
    });
  });
});