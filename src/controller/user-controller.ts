import express, { Request, Response } from "express";
import { UserService } from "../service/user-service";
import fs from "fs";
import jwt from "jsonwebtoken";
import { dbConnection } from "../db/db";
const router = express.Router();
const userService = new UserService(dbConnection);

const SECRET_KEY = process.env.SECRET_KEY || "";

const verifyToken = (req: Request, res: Response, next: () => void) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).send("UNAUTHORIZED");
  }

  const token = authHeader.split(" ")[1];
  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(403).send("FORBIDDEN");
    }
    if (decoded && typeof decoded === "object" && decoded.role === "student") {
      next();
    } else {
      return res.status(403).send("FORBIDDEN");
    }
  });
};

router.post("/get_file", verifyToken, async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).send("BAD_REQUEST");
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
    res.status(500).send("Error fetching results");
  }
});

export default router;
