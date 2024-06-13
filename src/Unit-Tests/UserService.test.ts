import { UserService } from '../service/user-service';
import { dbConnection } from '../db/db';
import mysql from 'mysql2';
import path from 'path';

jest.mock('../db/db', () => ({
  dbConnection: Promise.resolve({
    query: jest.fn()
  })
}));

describe('UserService', () => {
  let userService: UserService;
  let mockQuery: jest.Mock;

  beforeEach(() => {
    mockQuery = jest.fn();
    const mockConnection: unknown = {
      query: mockQuery
    };
    userService = new UserService(mockConnection as Promise<mysql.Connection>);
  });

  describe('getFile', () => {
    it('should return file path when user config is found', async () => {
      const expectedFilePath = path.join(
        __dirname,
        "../service/",
        "openvpn_config.ovpn"
      );
      const mockRows = [{
        certificateAuthority: 'CA_CERT',
        privateKey: 'PRIVATE_KEY',
        certificate: 'CERTIFICATE',
        description: 'DESCRIPTION',
        dataCiphers: 'AES-256-CBC',
        dataCiphersFallback: 'AES-128-CBC',
        tlsStaticKey: 'TLS_STATIC_KEY',
        devMode: true,
        digest: 'SHA256',
        localPort: 1194,
        protocol: 'UDP'
      }];
      mockQuery.mockImplementationOnce((query, params, callback) => {
        callback(null, mockRows);
      });

      const filePath = await userService.getFile('test@example.com');

      expect(filePath).toEqual(expectedFilePath);
    });

    it('should throw an error if user config is not found', async () => {
      mockQuery.mockImplementationOnce((query, params, callback) => {
        callback(null, []);
      });

      await expect(userService.getFile('test@example.com')).rejects.toThrowError('Error fetching results');
    });

    it('should throw an error if an error occurs during the query', async () => {
      mockQuery.mockImplementationOnce((query, params, callback) => {
        callback(new Error('Database error'));
      });

      await expect(userService.getFile('test@example.com')).rejects.toThrowError('Error fetching results');
    });
  });

  describe('checkEmailExists', () => {
    it('should return true if email exists in either users or Teacher table', async () => {
      mockQuery.mockImplementationOnce((query, params, callback) => {
        callback(null, [{ email: 'test@example.com' }]);
      });

      const emailExists = await userService.checkEmailExists('test@example.com');

      expect(emailExists).toBe(true);
    });

    it('should return false if email does not exist in either users or Teacher table', async () => {
      mockQuery.mockImplementationOnce((query, params, callback) => {
        callback(null, []);
      });

      const emailExists = await userService.checkEmailExists('test@example.com');

      expect(emailExists).toBe(false);
    });

    it('should throw an error if an error occurs during the query', async () => {
      mockQuery.mockImplementationOnce((query, params, callback) => {
        callback(new Error('Database error'));
      });

      await expect(userService.checkEmailExists('test@example.com')).rejects.toThrowError('Database error');
    });
  });
});