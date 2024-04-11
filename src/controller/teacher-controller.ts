import express, { Request, Response } from "express";
import { TeacherService } from "../service/teacher-service";

const router = express.Router();
const teacherService = new TeacherService();

router.get("/users", async (req: Request, res: Response) => {
  try {
    const users = await teacherService.getUsers();
    res.send(users);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

router.get("/ca", async (req: Request, res: Response) => {
  try {
    const certificateAuthorities =
      await teacherService.getCertificateAuthorities();
    res.send(certificateAuthorities);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

router.get("/certificates", async (req: Request, res: Response) => {
  try {
    const certificates = await teacherService.getCertificates();
    res.send(certificates);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

router.get("/openvpn_config", async (req: Request, res: Response) => {
  try {
    const openVpnConfigs = await teacherService.getOpenVpnConfigs();
    res.send(openVpnConfigs);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

router.get("/server_certs", async (req: Request, res: Response) => {
  try {
    const serverCerts = await teacherService.getServerCerts();
    res.send(serverCerts);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

router.put("/users/:vpnid", async (req: Request, res: Response) => {
  try {
    const { email, oldEmail } = req.body;
    const vpnid = req.params.vpnid;
    await teacherService.updateUser(email, vpnid, oldEmail);
    res.status(200).send("User updated successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating user");
  }
});

router.put("/ca/:refid", async (req: Request, res: Response) => {
  try {
    const { descr, serial, cert, prvkey, trust, randomserial } = req.body;
    const refid = req.params.refid;
    await teacherService.updateCertificateAuthority(
      refid,
      descr,
      serial,
      cert,
      prvkey,
      trust,
      randomserial
    );
    res.status(200).send("Certificate Authority updated successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating Certificate Authority");
  }
});

router.put("/certificates/:prvkey", async (req: Request, res: Response) => {
  try {
    const { type, cert, descr } = req.body;
    const prvkey = req.params.prvkey;
    await teacherService.updateCertificate(descr, type, cert, prvkey);
    res.status(200).send("Certificate updated successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating Certificate");
  }
});

router.put("/openvpn_config/:vpnid", async (req: Request, res: Response) => {
  try {
    const {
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
    } = req.body;
    const vpnid = req.params.vpnid;
    await teacherService.updateOpenVpnConfig(
      vpnid,
      caref,
      certref,
      description,
      data_ciphers,
      tls,
      data_ciphers_fallback,
      digest,
      dev_mode,
      protocol,
      localport
    );
    res.status(200).send("OpenVPN Config updated successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating OpenVPN Config");
  }
});

router.put("/server_certs/:refid", async (req: Request, res: Response) => {
  try {
    const { descr } = req.body;
    const refid = req.params.refid;
    await teacherService.updateServerCerts(refid, descr);
    res.status(200).send("Server Certs updated successfully");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating Server Certs");
  }
});

export default router;
