import express, { Request, Response } from "express";
import axios from "axios";
import qs from "querystring";
import dotenv from "dotenv";
import { UserService } from "../service/user-service";
import jwt from "jsonwebtoken";
import { dbConnection } from "../../db";
dotenv.config();

const userService = new UserService(dbConnection);

const SECRET_KEY = process.env.SECRET_KEY || "";

const generateTokens = (role: string, email: string) => {
  //remove this after testing
  var accessToken: string;
  var refreshToken: string;
  if (email === "a.niculescu@student.fontys.nl" || email === "i.hutupas@student.fontys.nl") {
    accessToken = jwt.sign({ role: "teacher", sub: email }, SECRET_KEY, {
      expiresIn: "10m",
    });
    refreshToken = jwt.sign({ role: "teacher", sub: email }, SECRET_KEY, {
      expiresIn: "20m",
    });
  } else {
    accessToken = jwt.sign({ role: role, sub: email }, SECRET_KEY, {
      expiresIn: "15m",
    });
    refreshToken = jwt.sign({ role: role, sub: email }, SECRET_KEY, {
      expiresIn: "20m",
    });
  }
  //put this back after testing
  // const accessToken = jwt.sign({ role: role, sub: email }, SECRET_KEY, {
  //   expiresIn: "15m",
  // });
  // const refreshToken = jwt.sign({ role: role, sub: email }, SECRET_KEY, {
  //   expiresIn: "20m",
  // });

  return { accessToken, refreshToken };
};
const router = express.Router();
router.get("/authorize", async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  console.log("start")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "UNAUTHORIZED",
    });
  }
  const token = authHeader.split(" ")[1];

  try {
    const response = await axios.get("https://api.fhict.nl/people/me", {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    console.log("got fhict response")
    const exists = await userService.checkEmailExists(
      response.data.mail as string
    );
    console.log("got db response")
    if (exists) {
      var role: string = "none";
      var email: string = "none";
      email = response.data.mail;
      if (response.data.affiliations.includes("student")) {
        role = "student";
      } else if (response.data.affiliations.includes("teacher")) {
        role = "teacher";
      }
      const { accessToken, refreshToken } = generateTokens(role, email);
      res.status(200).json({
        ...response.data,
        accessToken,
        refreshToken,
      });
    } else {
      res.status(401).json({ error: "UNAUTHORIZED" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Authorization error" });
  }
});

router.get("/exchange", async (req: Request, res: Response) => {
  const authorizationCode = Array.isArray(req.query.code)
    ? req.query.code[0]
    : req.query.code;

  if (typeof authorizationCode === "string") {
    const tokenUrl =
      process.env.TOKEN_URL || "https://identity.fhict.nl/connect/token";

    const data = qs.stringify({
      grant_type: "authorization_code",
      code: authorizationCode,
      redirect_uri: process.env.FRONTEND_URL,
      client_id: process.env.CLIENT_ID,
      client_secret: process.env.CLIENT_SECRET,
    });
    try {
      const response = await axios.post(tokenUrl, data, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });
      res.send(response.data);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Error exchanging code for token" });
    }
  } else {
    res.status(400).json({ error: "No authorization code provided" });
  }
});

router.post("/clear-cookie", (req, res) => {
  res.clearCookie("connect.sid");
  res.sendStatus(200);
});

router.post("/refresh-token", async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ error: "UNAUTHORIZED" });
  }

  try {
    const decoded = jwt.verify(refreshToken, SECRET_KEY);
    const payload = decoded as unknown as { role: string; sub: string };
    const { role, sub } = payload;

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(
      role,
      sub
    );

    res.status(200).send({
      accessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error(error);
    res.status(401).json({ error: "UNAUTHORIZED" });
  }
});

export default router;
