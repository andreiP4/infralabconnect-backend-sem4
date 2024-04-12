import express, { Request, Response } from "express";
import axios from "axios";
import qs from "querystring";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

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

export default router;
