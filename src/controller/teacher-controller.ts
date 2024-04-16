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

router.get("/users-conf", async (req: Request, res: Response) => {
  try{
    const usersConf = await teacherService.getFullUsersTable();
    res.send(usersConf);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
})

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

router.get("/main", async (req: Request, res: Response) => {
  try {
    const serverCerts = await teacherService.teacherTable();
    res.send(serverCerts);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

export default router;
