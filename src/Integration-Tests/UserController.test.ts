import request from "supertest";
import { app } from "../index";
import { UserService } from "../service/user-service";
import { dbConnection } from "../../db";
import jwt from "jsonwebtoken";

jest.mock("../service/user-service", () => ({
  UserService: jest.fn().mockImplementation(() => ({
    getFile: jest.fn(),
  })),
}));

describe("File Download Controller Tests", () => {
  let userService: UserService;
  const validToken = jwt.sign(
    { role: "student" },
    process.env.SECRET_KEY || "secret"
  );

  beforeEach(() => {
    const UserServiceMock = UserService as jest.MockedClass<typeof UserService>;
    userService = new UserServiceMock(dbConnection);
    (userService.getFile as jest.Mock).mockClear();
  });

  it("should download a file successfully", async () => {
    (userService.getFile as jest.Mock).mockResolvedValue("/path/to/file.txt");

    const res = await request(app)
      .post("/get_file")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ email: "test@example.com" })
      .expect("Content-Type", /application\/octet-stream/);
    expect(res.statusCode).toEqual(200);
  });

  it("should return forbidden error for unauthorized access", async () => {
    const res = await request(app)
      .post("/get_file")
      .send({ email: "test@example.com" })
      .expect("Content-Type", /application\/json/);

    expect(res.statusCode).toEqual(403);
    expect(res.body.message).toEqual("FORBIDDEN");
  });

  it("should handle non-existent file gracefully", async () => {
    (userService.getFile as jest.Mock).mockResolvedValue(null);

    const res = await request(app)
      .post("/get_file")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ email: "test@example.com" })
      .expect("Content-Type", /application\/json/);

    expect(res.statusCode).toEqual(404);
    expect(res.body.message).toEqual("File not found");
  });
});
