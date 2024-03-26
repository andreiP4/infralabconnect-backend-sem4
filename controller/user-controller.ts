import express, { Request, Response } from "express";
import { SSHConnection } from "../db/db";
import { User } from "../model/user";
import { CertificateAuthority } from "../model/certificate-authority";
import { Certificate } from "../model/certificate";
import { Config } from "../model/config";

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

export default router;
