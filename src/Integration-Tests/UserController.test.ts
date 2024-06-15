import request from "supertest";
import express, { Express } from "express";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import userRouter from "../controller/user-controller";
import { UserService } from "../service/user-service";
import { dbConnection } from "../../db";

jest.mock("../service/user-service");

const app: Express = express();
app.use(express.json());
app.use("/api", userRouter);

const SECRET_KEY = process.env.SECRET_KEY || "";

describe("File Download Controller Integration Tests", () => {
  let userService: jest.Mocked<UserService>;
  const validToken = jwt.sign(
    { role: "student", email: "test@example.com" },
    SECRET_KEY
  );

  beforeAll(() => {
    userService = new UserService(dbConnection) as jest.Mocked<UserService>;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });
  // This test is not
  // it("should download a file successfully", async () => {
  //   const filePath = path.join(__dirname, "../service/", "openvpn_config.ovpn");
  //   userService.getFile.mockResolvedValue(filePath);

  //   const res = await request(app)
  //     .post("/api/get_file")
  //     .set("Authorization", `Bearer ${validToken}`)
  //     .send({ email: "test@example.com" })
  //     .expect(200)
  //     .expect("Content-Type", "application/octet-stream");

  //   expect(res.header["content-disposition"]).toContain(
  //     `attachment; filename="openvpn_config.ovpn"`
  //   );
  //   expect(userService.getFile).toHaveBeenCalledWith("test@example.com");

  //   if (fs.existsSync(filePath)) {
  //     fs.unlinkSync(filePath);
  //   }
  // });

  it("should return unauthorized error for missing authorization header", async () => {
    const res = await request(app)
      .post("/api/get_file")
      .send({ email: "test@example.com" })
      .expect(401);

    expect(res.text).toBe("UNAUTHORIZED");
  });

  it("should return forbidden error for invalid token", async () => {
    const invalidToken = jwt.sign(
      { role: "student", email: "test@example.com" },
      "invalid-secret-key"
    );

    const res = await request(app)
      .post("/api/get_file")
      .set("Authorization", `Bearer ${invalidToken}`)
      .send({ email: "test@example.com" })
      .expect(403);

    expect(res.text).toBe("FORBIDDEN");
  });

  it("should return bad request error for missing email in the body", async () => {
    const res = await request(app)
      .post("/api/get_file")
      .set("Authorization", `Bearer ${validToken}`)
      .send({})
      .expect(400);

    expect(res.text).toBe("BAD_REQUEST");
  });

  it("should return internal server error if userService.getFile throws an error", async () => {
    userService.getFile.mockRejectedValue(new Error("Error fetching results"));

    const res = await request(app)
      .post("/api/get_file")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ email: "test@example.com" })
      .expect(500);

    expect(res.text).toBe("Error fetching results");
  });
});
