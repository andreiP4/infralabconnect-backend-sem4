import { TeacherService } from '../service/teacher-service';
import { dbConnection } from '../db/db';
import mysql, { RowDataPacket } from 'mysql2';
import fs from "fs";

jest.mock('../db/db', () => ({
    dbConnection: Promise.resolve({
        query: jest.fn()
    })
}));

describe('TeacherService', () => {
  let teacherService: TeacherService;
  let mockQuery: jest.Mock;

  beforeEach(() => {
    mockQuery = jest.fn();
    const mockConnection: unknown = {
      query: mockQuery
    };

    teacherService = new TeacherService(mockConnection as Promise<mysql.Connection>);
  });

  describe('getUsers', () => {
    it('should return an array of users', async () => {
        const users: Array<RowDataPacket> = [{ email: 'test@example.com', vpnid: '123' } as RowDataPacket];
      mockQuery.mockImplementationOnce((_sql, _callback) => {
        _callback(null, users);
      });

      const result = await teacherService.getUsers();

      expect(result).toEqual(users);
    });

    it('should throw an error if there is an error in fetching results', async () => {
      const error = new Error('Error fetching results');
      mockQuery.mockImplementationOnce((_sql, callback) => {
        callback(error);
      });

      await expect(teacherService.getUsers()).rejects.toThrowError(error);
    });
  });

  describe('teacherTable', () => {
    it('should return a stringified JSON of teacher table data', async () => {
      const expectedRows = [{ email: 'test@example.com', vpnid: '123', certificateAuthority: 'CA', privateKey: 'private', certificate: 'cert', description: 'desc', type: 'type', dataCiphers: 'dataCiphers', dataCiphersFallback: 'dataCiphersFallback', tlsStaticKey: true, devMode: false, digest: 'digest', localPort: 8080, protocol: 'tcp' }];
      const expectedJson = JSON.stringify(expectedRows);

      mockQuery.mockImplementationOnce((_query, _callback) => {
        _callback(null, expectedRows);
      });

      const result = await teacherService.teacherTable();

      expect(result).toEqual(expectedJson);
    });

    it('should throw an error if there is an error in fetching results', async () => {
      const error = new Error('Error fetching results');
      mockQuery.mockImplementationOnce((_query, callback) => {
        callback(error);
      });

      await expect(teacherService.teacherTable()).rejects.toThrowError(error);
    });

    it('should throw an error if no users are found', async () => {
      const emptyRows: Array<RowDataPacket> = [];
      mockQuery.mockImplementationOnce((_query, callback) => {
        callback(null, emptyRows);
      });

      await expect(teacherService.teacherTable()).rejects.toThrowError('User not found');
    });
  });

  describe('createTeacher', () => {
    it('should create a new teacher with the given email', async () => {
      const email = 'test@example.com';
      const expectedResults = { affectedRows: 1 };

      mockQuery.mockImplementationOnce((_sql, _data, _callback) => {
        _callback(null, expectedResults);
      });

      const result = await teacherService.createTeacher(email);

      expect(result).toEqual('New teacher created with email: ' + email);
    });

    it('should throw an error if there is an error creating the teacher', async () => {
      const email = 'test@example.com';
      const error = new Error('Error creating teacher');

      mockQuery.mockImplementationOnce((_sql, _data, callback) => {
        callback(error);
      });

      await expect(teacherService.createTeacher(email)).rejects.toThrowError(error);
    });
  });

  describe('getAllTeachers', () => {
    it('should return an array of all teachers', async () => {
      const teachers: Array<RowDataPacket> = [{ email: 'test@example.com' } as RowDataPacket];
      mockQuery.mockImplementationOnce((_sql, _callback) => {
        _callback(null, teachers);
      });

      const result = await teacherService.getAllTeachers();

      expect(result).toEqual(teachers);
    });

    it('should throw an error if there is an error in fetching teachers', async () => {
      const error = new Error('Error fetching teachers');
      mockQuery.mockImplementationOnce((_sql, callback) => {
        callback(error);
      });

      await expect(teacherService.getAllTeachers()).rejects.toThrowError(error);
    });
  });

  describe('updateTeacherEmail', () => {
    it('should update the email of the teacher', async () => {
      const newEmail = 'new@example.com';
      const oldEmail = 'old@example.com';
      const expectedResults = { affectedRows: 1 };

      mockQuery.mockImplementationOnce((_sql, _data, _callback) => {
        _callback(null, expectedResults);
      });
      const result = await teacherService.updateTeacherEmail(newEmail, oldEmail);

      expect(result).toEqual('Teacher email updated.');
    });
    it('should throw an error if there is an error updating the teacher email', async () => {
        const newEmail = 'new@example.com';
        const oldEmail = 'old@example.com';
        const error = new Error('Error updating teacher email');
  
        mockQuery.mockImplementationOnce((_sql, _data, callback) => {
          callback(error);
        });
  
        await expect(teacherService.updateTeacherEmail(newEmail, oldEmail)).rejects.toThrowError(error);
      });
    });

    describe('deleteTeacherByEmail', () => {
        it('should delete the teacher with the given email', async () => {
          const email = 'test@example.com';
          const expectedResults = { affectedRows: 1 };
    
          mockQuery.mockImplementationOnce((_sql, _data, _callback) => {
            _callback(null, expectedResults);
          });
    
          const result = await teacherService.deleteTeacherByEmail(email);
    
          expect(result).toEqual('Teacher deleted with email: ' + email);
        });
    
        it('should throw an error if there is an error deleting the teacher', async () => {
          const email = 'test@example.com';
          const error = new Error('Error deleting teacher');
    
          mockQuery.mockImplementationOnce((_sql, _data, callback) => {
            callback(error);
          });
    
          await expect(teacherService.deleteTeacherByEmail(email)).rejects.toThrowError(error);
        });
      });

      describe('createStudent', () => {
        it('should create a new student with the given email and vpnId', async () => {
          const email = 'test@example.com';
          const vpnId = 123;
          const expectedResults = { affectedRows: 1 };
    
          mockQuery.mockImplementationOnce((_sql, _data, _callback) => {
            _callback(null, expectedResults);
          });
    
          const result = await teacherService.createStudent(email, vpnId);
    
          expect(result).toEqual('New student created with email: ' + email);
        });
    
        it('should throw an error if there is an error creating the student', async () => {
          const email = 'test@example.com';
          const vpnId = 123;
          const error = new Error('Error creating student');
    
          mockQuery.mockImplementationOnce((_sql, _data, callback) => {
            callback(error);
          });
    
          await expect(teacherService.createStudent(email, vpnId)).rejects.toThrowError(error);
        });
      });

      describe('deleteStudentByEmail', () => {
        it('should delete the student with the given email', async () => {
          const email = 'test@example.com';
          const expectedResults = { affectedRows: 1 };
    
          mockQuery.mockImplementationOnce((_sql, _data, _callback) => {
            _callback(null, expectedResults);
          });
    
          const result = await teacherService.deleteStudentByEmail(email);
    
          expect(result).toEqual('Student deleted with email: ' + email);
        });
    
        it('should throw an error if there is an error deleting the student', async () => {
          const email = 'test@example.com';
          const error = new Error('Error deleting student');
    
          mockQuery.mockImplementationOnce((_sql, _data, callback) => {
            callback(error);
          });
    
          await expect(teacherService.deleteStudentByEmail(email)).rejects.toThrowError(error);
        });
      });
})
