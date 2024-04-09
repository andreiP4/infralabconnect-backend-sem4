import { SSHConnection } from "../db/db";
import { User } from "../model/user";
import { CertificateAuthority } from "../model/certificate-authority";
import { Certificate } from "../model/certificate";
import { Config } from "../model/config";

export class TeacherService {
  async getUsers(): Promise<User[]> {
    try {
      const connection = await SSHConnection;
      return new Promise((resolve, reject) => {
        connection.query<User[]>("SELECT * FROM users", (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
    } catch (err) {
      throw new Error("Error querying database");
    }
  }

  async getCertificateAuthorities(): Promise<CertificateAuthority[]> {
    try {
      const connection = await SSHConnection;
      return new Promise((resolve, reject) => {
        connection.query<CertificateAuthority[]>(
          "SELECT * FROM ca",
          (err, rows) => {
            if (err) {
              reject(err);
            } else {
              resolve(rows);
            }
          }
        );
      });
    } catch (err) {
      throw new Error("Error querying database");
    }
  }

  async getCertificates(): Promise<Certificate[]> {
    try {
      const connection = await SSHConnection;
      return new Promise((resolve, reject) => {
        connection.query<Certificate[]>(
          "SELECT * FROM certificates",
          (err, rows) => {
            if (err) {
              reject(err);
            } else {
              resolve(rows);
            }
          }
        );
      });
    } catch (err) {
      throw new Error("Error querying database");
    }
  }

  async getOpenVpnConfigs(): Promise<Config[]> {
    try {
      const connection = await SSHConnection;
      return new Promise((resolve, reject) => {
        connection.query<Config[]>(
          "SELECT * FROM openvpn_config",
          (err, rows) => {
            if (err) {
              reject(err);
            } else {
              resolve(rows);
            }
          }
        );
      });
    } catch (err) {
      throw new Error("Error querying database");
    }
  }

  async getServerCerts(): Promise<User[]> {
    try {
      const connection = await SSHConnection;
      return new Promise((resolve, reject) => {
        connection.query<User[]>("SELECT * FROM server_certs", (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
    } catch (err) {
      throw new Error("Error querying database");
    }
  }
}
