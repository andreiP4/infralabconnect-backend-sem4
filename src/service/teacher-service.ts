import { dbConnection } from "../db/db";
import { User } from "../model/user";
import { CertificateAuthority } from "../model/certificate-authority";
import { Certificate } from "../model/certificate";
import { Config } from "../model/config";
import { ResultSetHeader } from "mysql2";

export class TeacherService {
  async getUsers(): Promise<User[]> {
    try {
      const connection = await dbConnection;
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
      const connection = await dbConnection;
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
      const connection = await dbConnection;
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
      const connection = await dbConnection;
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
      const connection = await dbConnection;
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

  async updateUser(email: string, vpnid: string, oldEmail: string) {
    try {
      const connection = await dbConnection;
      const sql = "UPDATE users SET email = ? WHERE vpnid = ? AND email = ?";
      const data = [email, vpnid, oldEmail];
      return new Promise((resolve, reject) => {
        connection.query(sql, data, (error, results) => {
          if (error) {
            reject(error);
          } else {
            resolve(results);
          }
        });
      });
    } catch (err) {
      throw new Error("Error updating user");
    }
  }

  async updateServerCerts(refid: string, descr: string) {
    try {
      const connection = await dbConnection;
      const sql = "UPDATE server_certs SET descr = ? WHERE refid = ?";
      const data = [refid, descr];
      return new Promise((resolve, reject) => {
        connection.query(sql, data, (error, results) => {
          if (error) {
            reject(error);
          } else {
            resolve(results);
          }
        });
      });
    } catch (err) {
      throw new Error("Error updating server_certs");
    }
  }

  async updateCertificateAuthority(
    refid: string,
    descr: string,
    serial: string,
    cert: string,
    prvkey: string,
    trust: string,
    randomserial: string
  ) {
    try {
      const connection = await dbConnection;
      const sql =
        "UPDATE ca SET descr = ?, serial = ?, cert = ?, prvkey = ?, trust = ?, randomserial = ? WHERE refid = ?";
      const data = [descr, serial, cert, prvkey, trust, randomserial, refid];
      return new Promise((resolve, reject) => {
        connection.query(sql, data, (error, results) => {
          if (error) {
            reject(error);
          } else {
            resolve(results);
          }
        });
      });
    } catch (err) {
      throw new Error("Error updating certificate authority");
    }
  }

  async updateCertificate(
    descr: string,
    type: string,
    cert: string,
    prvkey: string
  ) {
    try {
      const connection = await dbConnection;
      const sql =
        "UPDATE certificates SET type = ?, cert = ?, descr = ? WHERE prvkey = ?";
      const data = [type, cert, prvkey, descr];
      return new Promise((resolve, reject) => {
        connection.query(sql, data, (error, results) => {
          if (error) {
            reject(error);
          } else {
            resolve(results);
          }
        });
      });
    } catch (err) {
      throw new Error("Error updating certificate");
    }
  }

  async updateOpenVpnConfig(
    vpnid: string,
    caref: string,
    certref: string,
    description: string,
    data_ciphers: string,
    tls: string,
    data_ciphers_fallback: string,
    digest: string,
    dev_mode: string,
    protocol: string,
    localport: string
  ) {
    try {
      const connection = await dbConnection;
      const sql =
        "UPDATE openvpn_config SET caref = ?, certref = ?, description = ?, data_ciphers = ?, tls = ?, data_ciphers_fallback = ?, digest = ?, dev_mode = ?, protocol = ?, localport = ? WHERE vpnid = ?";
      const data = [
        caref,
        certref,
        description,
        data_ciphers,
        tls,
        data_ciphers_fallback,
        digest,
        dev_mode,
        protocol,
        localport,
        vpnid,
      ];
      return new Promise((resolve, reject) => {
        connection.query(sql, data, (error, results) => {
          if (error) {
            reject(error);
          } else {
            resolve(results);
          }
        });
      });
    } catch (err) {
      throw new Error("Error updating OpenVPN config");
    }
  }
}
