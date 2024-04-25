import express, { Request, Response } from "express";
import axios from "axios";
import qs from "querystring";
import dotenv from "dotenv";
import { UserService } from "../service/user-service";
dotenv.config();
const router = express.Router();

const userService = new UserService();

router.get("/verify-email", async (req: Request, res: Response) => {
  let email = req.query.email;
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  if (Array.isArray(email)) {
    email = email[0];
  } else if (typeof email === "object") {
    email = Object.values(email)[0];
  }

  try {
    const exists = await userService.checkEmailExists(email as string);
    if (exists) {
      res.status(200).json({ exists: true });
    } else {
      res.status(404).json({ exists: false });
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

    try {
      const response = await axios.post(tokenUrl, data, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      const email = response.data.email;

      const hardcodedEmails = [
        "a.stanica@student.fontys.nl",
        "i.hutupas@student.fontys.nl",
        "a.niculescu@student.fontys.nl",
        "e.ciociu@student.fontys.nl",
        "m.benissa@student.fontys.nl",
        "a.alhamwi@student.fontys.nl",
      ];

      if (hardcodedEmails.includes(email)) {
        res.send(response.data);
      } else {
        const verifyResponse = await axios.get(`/verify-email?email=${email}`);

        if (verifyResponse.data.exists) {
          res.send(response.data);
        } else {
          res
            .status(404)
            .send({ error: "Email of the user is not in database!" });
        }
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Error exchanging code for token" });
    }
  } else {
    res.status(400).json({ error: "No authorization code provided" });
  }
});

export default router;
