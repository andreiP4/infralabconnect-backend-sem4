import express, { Request, Response } from "express";
import { SSHConnection } from "../db/db";
import { User } from "../model/user";
import { CertificateAuthority } from "../model/certificate-authority";
import { Certificate } from "../model/certificate";
import { Config } from "../model/config";
import fs from 'fs';
import path from 'path';
import { RowDataPacket } from "mysql2";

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
           ca.cert,
           certificates.prvkey,
           openvpn_config.remote
       FROM 
           users
       INNER JOIN 
           ca ON users.vpnid = ca.refid
       INNER JOIN 
           certificates ON users.vpnid = certificates.refid
       INNER JOIN 
           openvpn_config ON users.vpnid = openvpn_config.vpnid
       WHERE 
           users.email = ?
     `;
 
     connection.query(query, [email], (err, rows) => {
       if (err) {
         console.error(err);
         return res.status(500).send("Error querying database");
       }
       if (Array.isArray(rows) && rows.length === 0) {
        return res.status(404).send("User not found");
       }
       const { cert, prvkey, remote } = (rows as RowDataPacket[])[0];    
      
       const openvpnConfig = `
 dev tun
 persist-tun
 persist-key
 ncp-ciphers AES-128-GCM:AES-256-CBC
 cipher AES-256-CBC
 auth SHA256
 tls-client
 client
 resolv-retry infinite
 remote ${remote} 1195 udp
 auth-user-pass
 remote-cert-tls server
 explicit-exit-notify
 remote-random
 <ca>
 ${cert}
 </ca>
 setenv CLIENT_CERT 0
 key-direction 1
 <tls-auth>
 ${prvkey}
 </tls-auth>
 `;
 
       const filePath = path.join(__dirname, 'openvpn_config.ovpn');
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
