import { TeacherService } from '../service/teacher-service';
import fs from 'fs';
import mysql from 'mysql2';

jest.mock('child_process');
jest.mock('fs');
jest.mock('csv-parse');

describe('TeacherService', () => {
  let teacherService: TeacherService;
  let mockDbConnection: Partial<mysql.Connection>;

  beforeEach(() => {
    mockDbConnection = {
        query: jest.fn(),
        promise: jest.fn().mockReturnThis(),
        execute: jest.fn(),
    };
    jest.mock('mysql2', () => ({
        dbConnection: Promise.resolve(mockDbConnection as mysql.Connection),
    }));
    teacherService = new TeacherService(Promise.resolve(mockDbConnection as mysql.Connection));
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetModules();
  })

  describe('getUsers', () => {
    it('should return a list of users', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, callback: Function) => {
        callback(null, [{ email: 'test@example.com', vpnid: 'vpn123' }]);
      });

      const result = await teacherService.getUsers();
      expect(result).toEqual([{ email: 'test@example.com', vpnid: 'vpn123' }]);
    });

    it('should throw an error if the query fails', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, callback: Function) => {
        callback(new Error('Query error'), null);
      });

      await expect(teacherService.getUsers()).rejects.toThrow('Error fetching teachers');
    });
  });

  describe('updateUser', () => {
    it('should update a user', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, data: any, callback: Function) => {
        callback(null, { affectedRows: 1 });
      });

      const result = await teacherService.updateUser('new@example.com', 'newVpn', 'old@example.com', 'oldVpn');
      expect(result).toEqual({ affectedRows: 1 });
    });

    it('should throw an error if the update fails', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, data: any, callback: Function) => {
        callback(new Error('Update error'), null);
      });

      await expect(teacherService.updateUser('new@example.com', 'newVpn', 'old@example.com', 'oldVpn')).rejects.toThrow('Error updating user');
    });
  });

  describe('teacherTable', () => {
    it('should return teacher table data', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, callback: Function) => {
        callback(null, [{ email: 'test@example.com', vpnid: 'vpn123' }]);
      });

      const result = await teacherService.teacherTable();
      expect(result).toEqual(JSON.stringify([{ email: 'test@example.com', vpnid: 'vpn123' }]));
    });

    it('should throw an error if the query fails', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, callback: Function) => {
        callback(new Error('Query error'), null);
      });

      await expect(teacherService.teacherTable()).rejects.toThrow('Error fetching results');
    });
  });

  describe('createTeacher', () => {
    it('should create a new teacher', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, data: any, callback: Function) => {
        callback(null, { insertId: 1 });
      });

      const result = await teacherService.createTeacher('teacher@example.com');
      expect(result).toBe('New teacher created with email: teacher@example.com');
    });

    it('should throw an error if the creation fails', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, data: any, callback: Function) => {
        callback(new Error('Insert error'), null);
      });

      await expect(teacherService.createTeacher('teacher@example.com')).rejects.toThrow('Error creating teacher');
    });
  });

  describe('getAllTeachers', () => {
    it('should return a list of teachers', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, callback: Function) => {
        callback(null, [{ email: 'teacher@example.com' }]);
      });

      const result = await teacherService.getAllTeachers();
      expect(result).toEqual([{ email: 'teacher@example.com' }]);
    });

    it('should throw an error if the query fails', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, callback: Function) => {
        callback(new Error('Query error'), null);
      });

      await expect(teacherService.getAllTeachers()).rejects.toThrow('Error fetching teachers');
    });
  });

  describe('deleteTeacherByEmail', () => {
    it('should delete a teacher by email', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, data: any, callback: Function) => {
        callback(null, { affectedRows: 1 });
      });

      const result = await teacherService.deleteTeacherByEmail('teacher@example.com');
      expect(result).toBe('Teacher with email teacher@example.com deleted.');
    });

    it('should throw an error if the deletion fails', async () => {
      (mockDbConnection.query as jest.Mock).mockImplementation((query: string, data: any, callback: Function) => {
        callback(new Error('Delete error'), null);
      });

      await expect(teacherService.deleteTeacherByEmail('teacher@example.com')).rejects.toThrow('Error deleting teacher');
    });
  });
})
});