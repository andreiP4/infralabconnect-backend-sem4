import express, { Request, Response } from "express";
import { SSHConnection } from "../db/db";
import { User } from "../model/user";
import { CertificateAuthority } from "../model/certificate-authority";
import { Certificate } from "../model/certificate";
import { Config } from "../model/config";
import fs from "fs";
import path from "path";
import { RowDataPacket } from "mysql2";
import { UserConfigFile } from "../model/user-config";

const router = express.Router();

router.get("/users", async (req: Request, res: Response) => {
  try {
    const connection = await SSHConnection;
    connection.query<User[]>("SELECT * FROM users", (_err, rows) => {
      res.send(rows);
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

router.get("/ca", async (req: Request, res: Response) => {
  try {
    const connection = await SSHConnection;
    connection.query<CertificateAuthority[]>(
      "SELECT * FROM ca",
      (_err, rows) => {
        res.send(rows);
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

router.get("/certificates", async (req: Request, res: Response) => {
  try {
    const connection = await SSHConnection;
    connection.query<Certificate[]>(
      "SELECT * FROM certificates",
      (_err, rows) => {
        res.send(rows);
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

router.get("/openvpn_config", async (req: Request, res: Response) => {
  try {
    const connection = await SSHConnection;
    connection.query<Config[]>("SELECT * FROM openvpn_config", (_err, rows) => {
      res.send(rows);
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

router.get("/server_certs", async (req: Request, res: Response) => {
  try {
    const connection = await SSHConnection;
    connection.query<User[]>("SELECT * FROM server_certs", (_err, rows) => {
      res.send(rows);
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

router.post("/get_file", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).send("Email is required");
    }

    const connection = await SSHConnection;
    const query = `
    SELECT
        users.email,
        ca.cert as certificateAuthority,
        certificates.prvkey as privateKey,
        certificates.cert as certificate,
        certificates.descr as description,
        openvpn_config.data_ciphers as dataCiphers,
        openvpn_config.data_ciphers_fallback as dataCiphersFallback,
        openvpn_config.tls as tlsStaticKey,
        openvpn_config.dev_mode as devMode,
        openvpn_config.digest as digest,
        openvpn_config.localport as localPort,
        openvpn_config.protocol as protocol
    FROM
        users
    INNER JOIN
        openvpn_config ON users.vpnid = openvpn_config.vpnid
    INNER JOIN
        ca ON openvpn_config.caref = ca.refid
    INNER JOIN
        certificates ON openvpn_config.description = certificates.descr
    WHERE
        users.email = ?
    `;

    connection.query<UserConfigFile[]>(query, [email], (err, rows) => {
      if (err) {
        console.error(err);
        return res.status(500).send("Error querying database");
      }
      if (rows.length === 0) {
        return res.status(404).send("User not found");
      }
      const {
        certificateAuthority,
        privateKey,
        certificate,
        description,
        dataCiphers,
        dataCiphersFallback,
        tlsStaticKey,
        devMode,
        digest,
        localPort,
        protocol,
      } = rows[0];

      const openvpnConfig =
        `dev ${devMode}\npersist-tun\npersist-key\n` +
        `data-ciphers ${dataCiphers}\ndata-ciphers-fallback ${dataCiphersFallback}\n` +
        `auth ${digest}\ntls-client\nclient\nresolv-retry infinite\n` +
        `remote 145.220.75.91 ${localPort} ${protocol.toLowerCase()}\nnobind\n` +
        `verify-x509-name "${description}" name\nauth-user-pass\nremote-cert-tls server\n` +
        `explicit-exit-notify\n\n<ca>\n${certificateAuthority}</ca>\n<cert>\n` +
        `${certificate}</cert>\n<key>\n${privateKey}</key>\nkey-direction 1\n` +
        `<tls-auth>\n${tlsStaticKey}</tls-auth>`;

      const filePath = path.join(__dirname, "openvpn_config.ovpn");
      fs.writeFileSync(filePath, openvpnConfig);

      res.download(filePath, (err) => {
        if (err) {
          console.error(err);
          res.status(500).send("Error sending file");
        }
        fs.unlinkSync(filePath);
      });
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

export default router;
