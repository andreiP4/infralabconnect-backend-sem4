import { UserService } from '../service/user-service';
import fs from 'fs';
import path from 'path';
import { dbConnection } from '../db/db';

describe('UserService', () => {
  let userService: UserService;
  let mockDbConnection: any;

  beforeEach(() => {
    mockDbConnection = {
      query: jest.fn(),
    };
    jest.mock('../db/db', () => ({
      dbConnection: Promise.resolve(mockDbConnection),
    }));
    userService = new UserService();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getFile', () => {
    it('should generate and return the OpenVPN config file path', async () => {
      const email = 'max.cornelissen@student.fontys.nl ';
      const expectedFilePath = path.join(__dirname, 'openvpn_config.ovpn');

      // Mock the database query response
      mockDbConnection.query.mockImplementation((query: string, params: any, callback: any) => {
        callback(null, [{
          email: 'max.cornelissen@student.fontys.nl ',
          certificateAuthority: 'mockCA',
          privateKey: 'mockPrivateKey',
          certificate: 'mockCertificate',
          description: 'mockDescription',
          dataCiphers: 'AES-256-GCM',
          dataCiphersFallback: 'AES-128-GCM',
          tlsStaticKey: 'mockTlsStaticKey',
          devMode: 'tun',
          digest: 'SHA256',
          localPort: 1194,
          protocol: 'udp',
        }]);
      });

      // Mock fs operations
      jest.spyOn(fs, 'existsSync').mockReturnValue(true);
      jest.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined);
      jest.spyOn(fs, 'writeFileSync').mockImplementation(() => {});

      const result = await userService.getFile(email);

      expect(result).toBe(expectedFilePath);
      expect(fs.existsSync).toHaveBeenCalledWith(path.dirname(expectedFilePath));
      expect(fs.writeFileSync).toHaveBeenCalledWith(expectedFilePath, expect.any(String));
    });

    it('should throw an error if the database query fails', async () => {
      const email = 'test@example.com';

      // Mock the database query response
      mockDbConnection.query.mockImplementation((query: string, params: any, callback: any) => {
        callback(new Error('Database query failed'), null);
      });

      await expect(userService.getFile(email)).rejects.toThrow('Error querying database');
    });

    it('should throw an error if no matching records are found', async () => {
      const email = 'test@example.com';

      // Mock the database query response
      mockDbConnection.query.mockImplementation((query: string, params: any, callback: any) => {
        callback(null, []);
      });

      await expect(userService.getFile(email)).rejects.toThrow();
    });
  });

  describe('checkEmailExists', () => {
    it('should return true if the email exists', async () => {
      const email = 'max.cornelissen@student.fontys.nl ';

      // Mock the database query response
      mockDbConnection.query.mockResolvedValue([{ email: 'max.cornelissen@student.fontys.nl ' }]);

      const result = await userService.checkEmailExists(email);

      expect(result).toBe(true);
    });

    it('should throw an error if the database query fails', async () => {
      const email = 'test@example.com';

      // Mock the database query response
      mockDbConnection.query.mockImplementation((query: string, params: any, callback: any) => {
        callback(new Error('Error querying database'), null);
      });

      await expect(userService.checkEmailExists(email)).rejects.toThrow('Error querying database');
    });
  });
});