import { UserService, type User } from './user-service';

describe('UserService', () => {
  let userService: UserService;

  beforeEach(() => {
    userService = new UserService();
  });

  describe('createUser', () => {
    it('should create a user with valid data', () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        age: 30
      };

      const user = userService.createUser(userData);

      expect(user).toMatchObject(userData);
      expect(user.id).toBeDefined();
      expect(typeof user.id).toBe('string');
      expect(user.id.length).toBeGreaterThan(0);
    });

    it('should create a user without age', () => {
      const userData = {
        name: 'Jane Doe',
        email: 'jane@example.com'
      };

      const user = userService.createUser(userData);

      expect(user.name).toBe(userData.name);
      expect(user.email).toBe(userData.email);
      expect(user.age).toBeUndefined();
      expect(user.id).toBeDefined();
    });

    it('should generate unique IDs for different users', () => {
      const user1 = userService.createUser({ name: 'User 1', email: 'user1@example.com' });
      const user2 = userService.createUser({ name: 'User 2', email: 'user2@example.com' });

      expect(user1.id).not.toBe(user2.id);
    });
  });

  describe('getUserById', () => {
    it('should return user when ID exists', () => {
      const userData = { name: 'John Doe', email: 'john@example.com' };
      const createdUser = userService.createUser(userData);

      const foundUser = userService.getUserById(createdUser.id);

      expect(foundUser).toEqual(createdUser);
    });

    it('should return null when ID does not exist', () => {
      const foundUser = userService.getUserById('nonexistent-id');

      expect(foundUser).toBeNull();
    });
  });

  describe('getAllUsers', () => {
    it('should return empty array initially', () => {
      const users = userService.getAllUsers();

      expect(users).toEqual([]);
    });

    it('should return all created users', () => {
      const user1 = userService.createUser({ name: 'User 1', email: 'user1@example.com' });
      const user2 = userService.createUser({ name: 'User 2', email: 'user2@example.com' });

      const users = userService.getAllUsers();

      expect(users).toHaveLength(2);
      expect(users).toContain(user1);
      expect(users).toContain(user2);
    });

    it('should return a copy of the users array', () => {
      const user = userService.createUser({ name: 'User', email: 'user@example.com' });
      const users = userService.getAllUsers();

      users.push({ id: 'fake', name: 'Fake', email: 'fake@example.com' });

      const usersAgain = userService.getAllUsers();
      expect(usersAgain).toHaveLength(1);
      expect(usersAgain[0]).toEqual(user);
    });
  });

  describe('updateUser', () => {
    it('should update user when ID exists', () => {
      const user = userService.createUser({ name: 'John Doe', email: 'john@example.com', age: 30 });
      const updates = { name: 'John Smith', age: 31 };

      const updatedUser = userService.updateUser(user.id, updates);

      expect(updatedUser).not.toBeNull();
      expect(updatedUser!.name).toBe('John Smith');
      expect(updatedUser!.age).toBe(31);
      expect(updatedUser!.email).toBe('john@example.com'); // should remain unchanged
      expect(updatedUser!.id).toBe(user.id); // should remain unchanged
    });

    it('should return null when ID does not exist', () => {
      const updatedUser = userService.updateUser('nonexistent-id', { name: 'New Name' });

      expect(updatedUser).toBeNull();
    });

    it('should update only provided fields', () => {
      const user = userService.createUser({ name: 'John Doe', email: 'john@example.com', age: 30 });

      const updatedUser = userService.updateUser(user.id, { name: 'John Smith' });

      expect(updatedUser!.name).toBe('John Smith');
      expect(updatedUser!.email).toBe('john@example.com');
      expect(updatedUser!.age).toBe(30);
    });
  });

  describe('deleteUser', () => {
    it('should delete user when ID exists', () => {
      const user = userService.createUser({ name: 'John Doe', email: 'john@example.com' });

      const deleted = userService.deleteUser(user.id);

      expect(deleted).toBe(true);
      expect(userService.getUserById(user.id)).toBeNull();
    });

    it('should return false when ID does not exist', () => {
      const deleted = userService.deleteUser('nonexistent-id');

      expect(deleted).toBe(false);
    });

    it('should not affect other users when deleting one', () => {
      const user1 = userService.createUser({ name: 'User 1', email: 'user1@example.com' });
      const user2 = userService.createUser({ name: 'User 2', email: 'user2@example.com' });

      const deleted = userService.deleteUser(user1.id);

      expect(deleted).toBe(true);
      expect(userService.getUserById(user1.id)).toBeNull();
      expect(userService.getUserById(user2.id)).toEqual(user2);
    });
  });
});