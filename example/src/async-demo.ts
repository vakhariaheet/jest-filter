import type { User } from './user-service.js';

/**
 * Async demo functions for simulating API calls and data processing
 */
export class AsyncDemo {
  static async fetchUserData(userId: string): Promise<User> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    if (userId === 'invalid') {
      throw new Error('User not found');
    }
    
    return {
      id: userId,
      name: `User ${userId}`,
      email: `user${userId}@example.com`,
      age: Math.floor(Math.random() * 50) + 18
    };
  }

  static async processData(data: any[]): Promise<any[]> {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 50));
    
    return data.map(item => ({
      ...item,
      processed: true,
      timestamp: new Date().toISOString()
    }));
  }
}