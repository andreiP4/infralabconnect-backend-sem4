import express, { Request, Response } from "express";
import { UserService } from "../service/user-service";
import fs from "fs";

const router = express.Router();
const userService = new UserService();

router.post("/get_file", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).send("Email is required");
    }

    const filePath = await userService.getFile(email);
    res.download(filePath, (err) => {
      
      if (err) {
        console.error(err);
        res.status(500).send("Error sending file");
      }
      fs.unlinkSync(filePath);
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error querying database");
  }
});

export default router;
