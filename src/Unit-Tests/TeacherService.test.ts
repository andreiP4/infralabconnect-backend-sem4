import { TeacherService } from '../service/teacher-service';
import { dbConnection } from '../db/db';
import { exec } from 'child_process';
import fs from 'fs';
import { parse } from 'csv-parse';
import path from 'path';
import { query } from 'express';

jest.mock('child_process');
jest.mock('fs');
jest.mock('csv-parse');

describe('TeacherService', () => {
  let teacherService: TeacherService;
  let mockDbConnection: any;

  beforeEach(() => {
    mockDbConnection = {
        query: jest.fn(),
    };
    jest.mock('../db/db', () => ({
        dbConnection: Promise.resolve(mockDbConnection),
    }));
    teacherService = new TeacherService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  })

  describe('getUsers', () => {
    it('should return a list of users', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, callback) => {
          callback(null, [{ email: 'test@example.com', vpnid: 'vpn123' }]);
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      const result = await teacherService.getUsers();
      expect(result).toEqual([{ email: 'test@example.com', vpnid: 'vpn123' }]);
    });

    it('should throw an error if the query fails', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, callback) => {
          callback(new Error('Query error'), null);
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      await expect(teacherService.getUsers()).rejects.toThrow('Error querying database');
    });
  });

  describe('updateUser', () => {
    it('should update a user', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, data, callback) => {
          callback(null, { affectedRows: 1 });
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      const result = await teacherService.updateUser('new@example.com', 'newVpn', 'old@example.com', 'oldVpn');
      expect(result).toEqual({ affectedRows: 1 });
    });

    it('should throw an error if the update fails', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, data, callback) => {
          callback(new Error('Update error'), null);
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      await expect(teacherService.updateUser('new@example.com', 'newVpn', 'old@example.com', 'oldVpn')).rejects.toThrow('Error updating user');
    });
  });

  describe('teacherTable', () => {
    it('should return teacher table data', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, callback) => {
          callback(null, [{ email: 'test@example.com', vpnid: 'vpn123' }]);
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      const result = await teacherService.teacherTable();
      expect(result).toEqual(JSON.stringify([{ email: 'test@example.com', vpnid: 'vpn123' }]));
    });

    it('should throw an error if the query fails', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, callback) => {
          callback(new Error('Query error'), null);
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      await expect(teacherService.teacherTable()).rejects.toThrow('Error querying database');
    });
  });

  describe('importCSV', () => {
    it('should import CSV data and update existing records', async () => {
      const mockConnection = {
        promise: jest.fn().mockReturnValue({
          query: jest.fn().mockResolvedValue([[{ email: 'test@example.com', vpnid: 'vpn123' }]]),
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);
      (fs.createReadStream as jest.Mock).mockReturnValue({
        pipe: jest.fn().mockReturnValue({
          on: jest.fn().mockImplementation((event, callback) => {
            if (event === 'data') {
              callback(['test@example.com', 'vpn123']);
            } else if (event === 'end') {
              callback();
            }
          }),
        }),
      });

      await teacherService.importCSV('test.csv', true);
      expect(mockConnection.promise().query).toHaveBeenCalledWith('SELECT * FROM users WHERE email = ?', ['test@example.com']);
      expect(mockConnection.promise().query).toHaveBeenCalledWith('UPDATE users SET vpnid = ? WHERE email = ?', ['vpn123', 'test@example.com']);
    });

    it('should import CSV data and insert new records', async () => {
      const mockConnection = {
        promise: jest.fn().mockReturnValue({
          query: jest.fn().mockResolvedValue([[]]),
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);
      (fs.createReadStream as jest.Mock).mockReturnValue({
        pipe: jest.fn().mockReturnValue({
          on: jest.fn().mockImplementation((event, callback) => {
            if (event === 'data') {
              callback(['test@example.com', 'vpn123']);
            } else if (event === 'end') {
              callback();
            }
          }),
        }),
      });

      await teacherService.importCSV('test.csv', true);
      expect(mockConnection.promise().query).toHaveBeenCalledWith('SELECT * FROM users WHERE email = ?', ['test@example.com']);
      expect(mockConnection.promise().query).toHaveBeenCalledWith('INSERT INTO users (email, vpnid) VALUES (?, ?)', ['test@example.com', 'vpn123']);
    });
  });

  describe('createTeacher', () => {
    it('should create a new teacher', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, data, callback) => {
          callback(null, { insertId: 1 });
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      const result = await teacherService.createTeacher('teacher@example.com');
      expect(result).toBe('New teacher created with email: teacher@example.com');
    });

    it('should throw an error if the creation fails', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, data, callback) => {
          callback(new Error('Insert error'), null);
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      await expect(teacherService.createTeacher('teacher@example.com')).rejects.toThrow('Error creating teacher');
    });
  });

  describe('getAllTeachers', () => {
    it('should return a list of teachers', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, callback) => {
          callback(null, [{ email: 'teacher@example.com' }]);
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      const result = await teacherService.getAllTeachers();
      expect(result).toEqual([{ email: 'teacher@example.com' }]);
    });

    it('should throw an error if the query fails', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, callback) => {
          callback(new Error('Query error'), null);
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      await expect(teacherService.getAllTeachers()).rejects.toThrow('Error querying database');
    });
  });

  describe('deleteTeacherByEmail', () => {
    it('should delete a teacher by email', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, data, callback) => {
          callback(null, { affectedRows: 1 });
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      const result = await teacherService.deleteTeacherByEmail('teacher@example.com');
      expect(result).toBe('Teacher with email teacher@example.com deleted.');
    });

    it('should throw an error if the deletion fails', async () => {
      const mockConnection = {
        query: jest.fn().mockImplementation((query, data, callback) => {
          callback(new Error('Delete error'), null);
        }),
      };
      mockDbConnection.query.mockResolvedValue(mockConnection);

      await expect(teacherService.deleteTeacherByEmail('teacher@example.com')).rejects.toThrow('Error deleting teacher');
    });
  });
});