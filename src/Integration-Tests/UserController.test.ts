import request from "supertest";
import express, { Express } from "express";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import { UserService } from "../service/user-service";
import { dbConnection } from "../../db";
import fileDownloadRouter from "../controller/user-controller"; // Ajustează calea de import conform structurii tale de proiect

// Funcție pentru a inițializa aplicația Express pentru testare
const initializeApp = () => {
  const app: Express = express();
  app.use(express.json());
  app.use("/api", fileDownloadRouter); // Montarea router-ului în cadrul aplicației

  return app;
};
const UserServiceMock = jest.fn().mockImplementation(() => {
  return {
    getFile: jest.fn(), // Mock the getFile method
    // Add other methods you want to mock here
  };
});
// Teste automatizate pentru fileDownloadController
describe("File Download Controller Integration Tests", () => {
  let app: Express;
  let userService: UserService;
  const validToken = jwt.sign(
    { role: "student", email: "test@example.com" },
    process.env.SECRET_KEY || "secret"
  );

  beforeAll(() => {
    app = initializeApp(); // Initialize the Express application
    userService = new UserServiceMock(dbConnection); // Create a new instance of UserService
  });

  beforeEach(() => {
    (userService.getFile as jest.Mock).mockClear();
  });

  it("should download a file successfully", async () => {
    const filePath = "/path/to/file.txt";
    (userService.getFile as jest.Mock).mockResolvedValue(filePath);

    const res = await request(app)
      .post("/api/get_file")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ email: "test@example.com" })
      .expect(200)
      .expect("Content-Type", "text/plain; charset=utf-8");

    expect(res.text).toContain(`attachment; filename="${filePath}"`);
    // Optionally check content disposition header

    // Clean up: Delete the created file if needed
    const absoluteFilePath = path.join(__dirname, filePath); // Ajustează calea dacă este necesar
    if (fs.existsSync(absoluteFilePath)) {
      fs.unlinkSync(absoluteFilePath);
    }
  });

  it("should return forbidden error for unauthorized access", async () => {
    const res = await request(app)
      .post("/api/get_file")
      .send({ email: "test@example.com" })
      .expect(403)
      .expect("Content-Type", "text/plain; charset=utf-8");

    expect(res.text).toBe("FORBIDDEN");
  });

  it("should handle non-existent file gracefully", async () => {
    (userService.getFile as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .post("/api/get_file")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ email: "test@example.com" })
      .expect(404)
      .expect("Content-Type", "text/plain; charset=utf-8");

    expect(res.text).toBe("File not found");
  });
});
