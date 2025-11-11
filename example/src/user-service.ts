/**
 * User interface and UserService class for user management
 */
export interface User {
  id: string;
  name: string;
  email: string;
  age?: number;
}

export class UserService {
  private users: User[] = [];

  createUser(userData: Omit<User, 'id'>): User {
    const user: User = {
      id: this.generateId(),
      ...userData
    };
    this.users.push(user);
    return user;
  }

  getUserById(id: string): User | null {
    return this.users.find(user => user.id === id) || null;
  }

  getAllUsers(): User[] {
    return [...this.users];
  }

  updateUser(id: string, updates: Partial<Omit<User, 'id'>>): User | null {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return null;
    }
    
    const existingUser = this.users[userIndex];
    if (!existingUser) {
      return null;
    }
    
    this.users[userIndex] = { ...existingUser, ...updates };
    return this.users[userIndex];
  }

  deleteUser(id: string): boolean {
    const initialLength = this.users.length;
    this.users = this.users.filter(user => user.id !== id);
    return this.users.length < initialLength;
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
}