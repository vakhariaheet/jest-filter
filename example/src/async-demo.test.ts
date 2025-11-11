import { AsyncDemo } from './async-demo';
import type { User } from './user-service';

describe('AsyncDemo', () => {
  describe('fetchUserData', () => {
    // it('should fetch user data successfully', async () => {
    //   const userId = '123';
    //   const user = await AsyncDemo.fetchUserData(userId);

    //   expect(user).toMatchObject({
    //     id: userId,
    //     name: `User ${userId}`,
    //     email: `user${userId}@example.com`
    //   });
    //   expect(user.age).toBeGreaterThanOrEqual(18);
    //   expect(user.age).toBeLessThan(68);
    // });

    // it('should throw error for invalid user ID', async () => {
    //   await expect(AsyncDemo.fetchUserData('invalid')).rejects.toThrow('User not found');
    // });

    // it('should return different ages for multiple calls', async () => {
    //   // Since age is random, we'll call it multiple times to increase chances of getting different values
    //   const users = await Promise.all([
    //     AsyncDemo.fetchUserData('1'),
    //     AsyncDemo.fetchUserData('2'),
    //     AsyncDemo.fetchUserData('3'),
    //     AsyncDemo.fetchUserData('4'),
    //     AsyncDemo.fetchUserData('5')
    //   ]);

    //   // All should have valid ages
    //   users.forEach(user => {
    //     expect(user.age).toBeGreaterThanOrEqual(18);
    //     expect(user.age).toBeLessThan(68);
    //   });

    //   // Check that they have correct structure
    //   expect(users[0]).toMatchObject({
    //     id: '1',
    //     name: 'User 1',
    //     email: 'user1@example.com'
    //   });
    // });

    // it('should handle concurrent requests', async () => {
    //   const promises = [
    //     AsyncDemo.fetchUserData('concurrent1'),
    //     AsyncDemo.fetchUserData('concurrent2'),
    //     AsyncDemo.fetchUserData('concurrent3')
    //   ];

    //   const users = await Promise.all(promises);

    //   expect(users).toHaveLength(3);
    //   expect(users[0]?.id).toBe('concurrent1');
    //   expect(users[1]?.id).toBe('concurrent2');
    //   expect(users[2]?.id).toBe('concurrent3');
    // });

    it('should take some time to complete (simulate API delay)', async () => {
      const startTime = Date.now();
      await AsyncDemo.fetchUserData('test');
      const endTime = Date.now();

      // Should take at least 100ms due to the setTimeout
      expect(endTime - startTime).toBeGreaterThanOrEqual(100);
    });
  });

  describe('processData', () => {
    it('should process empty array', async () => {
      const result = await AsyncDemo.processData([]);
      expect(result).toEqual([]);
    });

    it('should process array with single item', async () => {
      const input = [{ name: 'test', value: 123 }];
      const result = await AsyncDemo.processData(input);

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        name: 'test',
        value: 123,
        processed: true
      });
      expect(result[0].timestamp).toBeDefined();
      expect(typeof result[0].timestamp).toBe('string');
    });

    it('should process array with multiple items', async () => {
      const input = [
        { id: 1, name: 'item1' },
        { id: 2, name: 'item2' },
        { id: 3, name: 'item3' }
      ];
      
      const result = await AsyncDemo.processData(input);

      expect(result).toHaveLength(3);
      
      result.forEach((item, index) => {
        expect(item).toMatchObject({
          ...input[index],
          processed: true
        });
        expect(item.timestamp).toBeDefined();
        expect(typeof item.timestamp).toBe('string');
        // Check if timestamp is a valid ISO string
        expect(() => new Date(item.timestamp)).not.toThrow();
      });
    });

    it('should preserve original data and add new fields', async () => {
      const input = [
        { 
          existing: 'data',
          nested: { property: 'value' },
          array: [1, 2, 3]
        }
      ];
      
      const result = await AsyncDemo.processData(input);

      expect(result[0]).toMatchObject({
        existing: 'data',
        nested: { property: 'value' },
        array: [1, 2, 3],
        processed: true
      });
      expect(result[0].timestamp).toBeDefined();
    });

    it('should add timestamps that are close to current time', async () => {
      const beforeTime = Date.now();
      const result = await AsyncDemo.processData([{ test: 'data' }]);
      const afterTime = Date.now();
      const resultTime = new Date(result[0].timestamp).getTime();

      expect(resultTime).toBeGreaterThanOrEqual(beforeTime);
      expect(resultTime).toBeLessThanOrEqual(afterTime);
    });

    it('should handle various data types', async () => {
      const input = [
        null,
        'string',
        123,
        true,
        { object: 'value' },
        [1, 2, 3]
      ];
      
      const result = await AsyncDemo.processData(input);

      expect(result).toHaveLength(6);
      result.forEach(item => {
        expect(item.processed).toBe(true);
        expect(item.timestamp).toBeDefined();
      });
    });

    it('should take some time to complete (simulate processing delay)', async () => {
      const startTime = Date.now();
      await AsyncDemo.processData([{ test: 'data' }]);
      const endTime = Date.now();

      // Should take at least 50ms due to the setTimeout
      expect(endTime - startTime).toBeGreaterThanOrEqual(50);
    });
  });
});