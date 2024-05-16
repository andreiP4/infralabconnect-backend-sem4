import express, { Request, Response } from "express";
import { TeacherService } from "../service/teacher-service";
import fs from "fs";
import multer from "multer";

const router = express.Router();
const teacherService = new TeacherService();
const upload = multer({dest: 'public/uploads/'}).single('file');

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
  try {
    const usersConf = await teacherService.getFullUsersTable();
    res.send(usersConf);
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

router.put("/users", async (req: Request, res: Response) => {
  try {
    const { vpnid, email, oldEmail, oldVpnId } = req.body;
    await teacherService.updateUser(email, vpnid, oldEmail, oldVpnId);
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

router.post("/import-csv/:update", upload, async (req: Request, res: Response) => {
  try {
    const updateExisting  = req.params.update === "true";

    if (!req.file?.path) {
      return res.status(400).send("The path to the CSV file is required.");
    }

    if (!fs.existsSync(req.file.path)) {
      return res.status(404).send("The specified CSV file was not found.");
    }

    await teacherService.importCSV(req.file.path, updateExisting);

    fs.rm(req.file.path, (err) => {
      if (err) {
        console.error("Error removing file:", err);
      }
    });

    res
      .status(200)
      .send("The import of data from the CSV file was completed successfully.");
  } catch (error) {
    console.error("Error during the import of data from the CSV file:", error);
    res
      .status(500)
      .send("An error occurred during the import of data from the CSV file.");
  }
});

router.post("/run-scripts", async (req: Request, res: Response) => {
  try {
    const scripts = [
      "py_curl_ca",
      "py_curl_certs",
      "py_curl_server_certs",
      "py_curl_ovpn",
      "py_import_users",
    ];
    for (const script of scripts) {
      const result = await teacherService.runScript(script);
      console.log(result);
    }
    res.send("Scripts executed successfully");
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to run scripts" });
  }
});

router.post("/teachers", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).send("Missing email parameter");
    }
    const newTeacher = await teacherService.createTeacher(email);
    res.status(201).send(newTeacher);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating teacher");
  }
});

router.get("/teachers", async (req: Request, res: Response) => {
  try {
    const teachers = await teacherService.getAllTeachers();
    res.send(teachers);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching teachers");
  }
});

router.put("/teachers", async (req: Request, res: Response) => {
  try {
    const { newEmail, oldEmail } = req.body;
    if (!newEmail || !oldEmail) {
      return res.status(400).send("Missing parameters");
    }
    const message = await teacherService.updateTeacherEmail(newEmail, oldEmail);
    res.send(message);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating teacher email");
  }
});

router.delete("/teachers/:email", async (req: Request, res: Response) => {
  try {
    const email = req.params.email;
    if (!email) {
      return res.status(400).send("Missing email parameter");
    }
    const message = await teacherService.deleteTeacherByEmail(email);
    res.send(message);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting teacher");
  }
});

router.get("/export-csv", async (req, res) => {
  try {
    const filePath = await teacherService.exportCSV();
    res.download(filePath, (err) => {
      if (err) {
        console.error(err);
        res.status(500).send("Error sending file");
      }
      fs.unlinkSync(filePath);
    });
  } catch (error) {
    console.error("Error exporting CSV:", error);
    res.status(500).send("An error occurred while exporting the CSV.");
  }
});

export default router;
