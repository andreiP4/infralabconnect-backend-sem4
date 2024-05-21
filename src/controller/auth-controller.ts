import express, { Request, Response } from "express";
import axios from "axios";
import qs from "querystring";
import dotenv from "dotenv";
import { UserService } from "../service/user-service";
import jwt from "jsonwebtoken";
import { emit } from "process";
dotenv.config();

const userService = new UserService();

const SECRET_KEY = process.env.SECRET_KEY || "";

const generateTokens = (role: string, email: string) => {
  const accessToken = jwt.sign({ role: role, email: email }, SECRET_KEY, {
    expiresIn: "15m",
  });
  const refreshToken = jwt.sign({ role: role, email: email }, SECRET_KEY, {
    expiresIn: "20m",
  });
  return { accessToken, refreshToken };
};
const router = express.Router();
router.get("/authorize", async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error:
        "Authorization header is required and should be in format 'Bearer <token>'",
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
    const exists = await userService.checkEmailExists(
      response.data.mail as string
    );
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
      res.status(404).json({ error: "Email of the user is not in database!" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error verifying email" });
  }
});

// Exchange the authorization code for an access token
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
    console.log(data);
    console.log(tokenUrl);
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
    return res.status(400).json({ error: "Refresh token is required" });
  }

  try {
    const decoded = jwt.verify(refreshToken, SECRET_KEY);
    const payload = decoded as unknown as { role: string; email: string };
    const { role, email } = payload;

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(
      role,
      email
    );

    res.json({
      accessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error(error);
    res.status(401).json({ error: "Invalid refresh token" });
  }
});

export default router;
