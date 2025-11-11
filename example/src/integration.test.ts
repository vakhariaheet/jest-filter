import { Calculator } from './calculator';
import { UserService, type User } from './user-service';
import { StringUtils } from './string-utils';
import { ArrayUtils } from './array-utils';
import { AsyncDemo } from './async-demo';

describe.skip('Integration Tests', () => {
  describe('Calculator and ArrayUtils integration', () => {
    it('should calculate statistics for user ages', async () => {
      const userService = new UserService();
      const calculator = new Calculator();

      // Create some users
      const users = [
        userService.createUser({ name: 'Alice', email: 'alice@example.com', age: 25 }),
        userService.createUser({ name: 'Bob', email: 'bob@example.com', age: 30 }),
        userService.createUser({ name: 'Charlie', email: 'charlie@example.com', age: 35 })
      ];

      const ages = users.map(user => user.age!);
      
      // Use ArrayUtils to get statistics
      const minAge = ArrayUtils.findMin(ages);
      const maxAge = ArrayUtils.findMax(ages);
      const totalAge = ArrayUtils.sum(ages);
      const averageAge = ArrayUtils.average(ages);

      // Use Calculator for additional calculations
      const ageRange = calculator.subtract(maxAge, minAge);
      const totalPlusRange = calculator.add(totalAge, ageRange);

      expect(minAge).toBe(25);
      expect(maxAge).toBe(35);
      expect(totalAge).toBe(90);
      expect(averageAge).toBe(30);
      expect(ageRange).toBe(10);
      expect(totalPlusRange).toBe(100);
    });
  });

  describe('StringUtils and UserService integration', () => {
    it('should process user names with string utilities', () => {
      const userService = new UserService();

      // Create users with different name formats
      const user1 = userService.createUser({ 
        name: 'john doe', 
        email: 'john@example.com' 
      });
      const user2 = userService.createUser({ 
        name: 'JANE SMITH', 
        email: 'jane@example.com' 
      });

      // Process names using StringUtils
      const capitalizedName1 = StringUtils.capitalize(user1.name);
      const capitalizedName2 = StringUtils.capitalize(user2.name);
      
      // Update users with processed names
      const updatedUser1 = userService.updateUser(user1.id, { name: capitalizedName1 });
      const updatedUser2 = userService.updateUser(user2.id, { name: capitalizedName2 });

      expect(updatedUser1?.name).toBe('John doe');
      expect(updatedUser2?.name).toBe('Jane smith');

      // Check word counts
      const wordCount1 = StringUtils.wordCount(updatedUser1!.name);
      const wordCount2 = StringUtils.wordCount(updatedUser2!.name);

      expect(wordCount1).toBe(2);
      expect(wordCount2).toBe(2);
    });

    it('should find palindrome usernames', () => {
      const userService = new UserService();

      const users = [
        userService.createUser({ name: 'Anna', email: 'anna@example.com' }),
        userService.createUser({ name: 'Bob', email: 'bob@example.com' }),
        userService.createUser({ name: 'Eve', email: 'eve@example.com' }),
        userService.createUser({ name: 'Otto', email: 'otto@example.com' })
      ];

      const palindromeUsers = users.filter(user => 
        StringUtils.isPalindrome(user.name)
      );

      expect(palindromeUsers).toHaveLength(4);
      expect(palindromeUsers.map(u => u.name)).toEqual(['Anna', 'Bob', 'Eve', 'Otto']);
    });
  });

  describe('AsyncDemo and data processing workflow', () => {
    it('should fetch and process user data workflow', async () => {
      const userService = new UserService();

      // Fetch async user data
      const asyncUser = await AsyncDemo.fetchUserData('workflow-test');
      
      // Create local user from async data
      const localUser = userService.createUser({
        name: asyncUser.name,
        email: asyncUser.email,
        age: asyncUser.age
      });

      // Process some related data
      const userData = [
        { userId: localUser.id, action: 'login', timestamp: Date.now() },
        { userId: localUser.id, action: 'update_profile', timestamp: Date.now() },
        { userId: localUser.id, action: 'logout', timestamp: Date.now() }
      ];

      const processedData = await AsyncDemo.processData(userData);

      expect(processedData).toHaveLength(3);
      expect(processedData[0]).toMatchObject({
        userId: localUser.id,
        action: 'login',
        processed: true
      });

      // Verify local and async users have same core data
      expect(localUser.name).toBe(asyncUser.name);
      expect(localUser.email).toBe(asyncUser.email);
      expect(localUser.age).toBe(asyncUser.age);
    });
  });

  describe('Complex data manipulation workflow', () => {
    it('should handle complete user management and data analysis', async () => {
      const userService = new UserService();
      const calculator = new Calculator();

      // Create multiple users
      const userPromises = ['1', '2', '3', '4', '5'].map(id => 
        AsyncDemo.fetchUserData(id)
      );
      const asyncUsers = await Promise.all(userPromises);

      // Create local users from async data
      const localUsers = asyncUsers.map(asyncUser => 
        userService.createUser({
          name: StringUtils.capitalize(asyncUser.name.toLowerCase()),
          email: asyncUser.email,
          age: asyncUser.age
        })
      );

      // Analyze user data
      const ages = localUsers.map(user => user.age!);
      const uniqueAges = ArrayUtils.removeDuplicates(ages);
      const totalUsers = localUsers.length;
      const averageAge = ArrayUtils.average(ages);
      const ageRange = calculator.subtract(ArrayUtils.findMax(ages), ArrayUtils.findMin(ages));

      // Process activity data
      const activities = localUsers.map(user => ({
        userId: user.id,
        name: user.name,
        wordCount: StringUtils.wordCount(user.name),
        isNamePalindrome: StringUtils.isPalindrome(user.name),
        age: user.age
      }));

      const processedActivities = await AsyncDemo.processData(activities);

      // Verify results
      expect(totalUsers).toBe(5);
      expect(averageAge).toBeGreaterThan(0);
      expect(ageRange).toBeGreaterThanOrEqual(0);
      expect(uniqueAges.length).toBeGreaterThan(0);
      expect(processedActivities).toHaveLength(5);

      // Each processed activity should have the processed flag and timestamp
      processedActivities.forEach(activity => {
        expect(activity.processed).toBe(true);
        expect(activity.timestamp).toBeDefined();
        expect(activity.wordCount).toBeGreaterThan(0);
        expect(typeof activity.isNamePalindrome).toBe('boolean');
      });

      // Test user operations
      const firstUser = localUsers[0];
      if (firstUser) {
        const updatedUser = userService.updateUser(firstUser.id, { 
          name: StringUtils.capitalize('updated name') 
        });
        expect(updatedUser?.name).toBe('Updated name');

        const deletedSuccessfully = userService.deleteUser(firstUser.id);
        expect(deletedSuccessfully).toBe(true);
        expect(userService.getAllUsers()).toHaveLength(4);
      }
    });
  });

  describe('Error handling integration', () => {
    it('should handle errors gracefully across components', async () => {
      const calculator = new Calculator();

      // Test calculator division by zero
      expect(() => calculator.divide(10, 0)).toThrow('Division by zero is not allowed');

      // Test ArrayUtils with empty arrays
      expect(() => ArrayUtils.findMax([])).toThrow('Array cannot be empty');
      expect(() => ArrayUtils.findMin([])).toThrow('Array cannot be empty');
      expect(() => ArrayUtils.average([])).toThrow('Array cannot be empty');

      // Test AsyncDemo with invalid data
      await expect(AsyncDemo.fetchUserData('invalid')).rejects.toThrow('User not found');

      // Test UserService operations with non-existent users
      const userService = new UserService();
      expect(userService.getUserById('nonexistent')).toBeNull();
      expect(userService.updateUser('nonexistent', { name: 'Test' })).toBeNull();
      expect(userService.deleteUser('nonexistent')).toBe(false);
    });
  });
});