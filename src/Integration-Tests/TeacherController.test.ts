import request from "supertest";
import express, { Express } from "express";
import jwt from "jsonwebtoken";
import path from "path";
import fs from "fs";
import teacherRouter from "../controller/teacher-controller";
import { TeacherService } from "../service/teacher-service";
import { dbConnection } from "../../db";

jest.mock("../service/teacher-service");

const app: Express = express();
app.use(express.json());
app.use("/api", teacherRouter);

const SECRET_KEY = process.env.SECRET_KEY || "";

describe("Teacher Controller Integration Tests", () => {
  let teacherService: jest.Mocked<TeacherService>;
  const validToken = jwt.sign(
    { role: "teacher", email: "test@example.com" },
    SECRET_KEY
  );

  beforeAll(() => {
    teacherService = new TeacherService(
      dbConnection
    ) as jest.Mocked<TeacherService>;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  //   it("should update a user successfully", async () => {
  //     teacherService.updateUser.mockResolvedValue();

  //     const res = await request(app)
  //       .put("/api/users")
  //       .set("Authorization", `Bearer ${validToken}`)
  //       .send({
  //         email: "new@example.com",
  //         vpnid: "newvpn",
  //         oldEmail: "old@example.com",
  //         oldVpnId: "oldvpn",
  //       })
  //       .expect(200);

  //     expect(res.text).toBe("User updated successfully");
  //     expect(teacherService.updateUser).toHaveBeenCalledWith(
  //       "new@example.com",
  //       "newvpn",
  //       "old@example.com",
  //       "oldvpn"
  //     );
  //   });

  it("should fetch the teacher table successfully", async () => {
    const fakeData = [{ id: 1, name: "test" }];
    teacherService.teacherTable.mockResolvedValue(JSON.stringify(fakeData));

    const res = await request(app)
      .get("/api/main/test/filter/order")
      .set("Authorization", `Bearer ${validToken}`)
      .expect(200);
  });

  it("should run scripts successfully", async () => {
    teacherService.runScript.mockResolvedValue("Script executed");

    const res = await request(app)
      .get("/api/run-scripts")
      .set("Authorization", `Bearer ${validToken}`)
      .expect(200);

    expect(res.text).toBe("Scripts executed successfully");
  });

  it("should create a teacher successfully", async () => {
    teacherService.createTeacher.mockResolvedValue(
      "New teacher created with email: newteacher@example.com"
    );

    const res = await request(app)
      .post("/api/teachers")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ email: "newteacher@example.com" })
      .expect(201);
  });

  it("should fetch all teachers successfully", async () => {
    const fakeTeachers = [{ id: 1, email: "teacher1@example.com" }];
    teacherService.getAllTeachers.mockResolvedValue(fakeTeachers);

    const res = await request(app)
      .get("/api/teachers")
      .set("Authorization", `Bearer ${validToken}`)
      .expect(200);
  });

  it("should update teacher email successfully", async () => {
    teacherService.updateTeacherEmail.mockResolvedValue(
      "Teacher email updated."
    );

    const res = await request(app)
      .put("/api/teachers")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ newEmail: "new@example.com", oldEmail: "old@example.com" })
      .expect(200);
  });

  it("should delete a teacher by email successfully", async () => {
    teacherService.deleteTeacherByEmail.mockResolvedValue(
      "Teacher deleted with email: teacher@example.com"
    );

    const res = await request(app)
      .delete("/api/teachers/teacher@example.com")
      .set("Authorization", `Bearer ${validToken}`)
      .expect(200);
  });

  //   it("should export CSV successfully", async () => {
  //     const filePath = path.join(__dirname, "teachers.csv");
  //     teacherService.exportCSV.mockResolvedValue(filePath);
  //     fs.writeFileSync(filePath, "dummy content");

  //     const res = await request(app)
  //       .get("/api/export-csv")
  //       .set("Authorization", `Bearer ${validToken}`)
  //       .expect(200);

  //     expect(res.header["content-disposition"]).toContain(
  //       `attachment; filename="teachers.csv"`
  //     );
  //     expect(teacherService.exportCSV).toHaveBeenCalled();

  //     fs.unlinkSync(filePath);
  //   });

  it("should create a student successfully", async () => {
    teacherService.createStudent.mockResolvedValue(
      "New student created with email: newstudent@example.com"
    );

    const res = await request(app)
      .post("/api/student")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ email: "newstudent@example.com", vpnId: 123 })
      .expect(201);
  });

  it("should delete a student by email successfully", async () => {
    teacherService.deleteStudentByEmail.mockResolvedValue(
      "Student deleted with email: student@example.com"
    );

    const res = await request(app)
      .delete("/api/student/student@example.com")
      .set("Authorization", `Bearer ${validToken}`)
      .expect(200);
  });

  it("should fetch VPN IDs successfully", async () => {
    const fakeVpnIds = [
      { id: 1, vpnid: "vpn1" },
      { id: 2, vpnid: "vpn2" },
    ];
    teacherService.getVpnIds.mockResolvedValue(fakeVpnIds);

    const res = await request(app)
      .get("/api/vpnids")
      .set("Authorization", `Bearer ${validToken}`)
      .expect(200);
  });

  //   it("should fetch a student successfully", async () => {
  //     const student = { id: 1, email: "student@example.com", vpnId: "vpn1" };
  //     teacherService.getUser.mockResolvedValue([student]);

  //     const res = await request(app)
  //       .get("/api/student/student@example.com/vpn1")
  //       .set("Authorization", `Bearer ${validToken}`)
  //       .expect(200);

  //     expect(res.body).toEqual([student]);
  //     expect(teacherService.getUser).toHaveBeenCalledWith(
  //       "student@example.com",
  //       "vpn1"
  //     );
  //   });

  it("should return unauthorized error for missing authorization header", async () => {
    const res = await request(app).put("/api/users").send().expect(401);
    expect(res.text).toBe("UNAUTHORIZED");
  });

  it("should return forbidden error for invalid token", async () => {
    const invalidToken = jwt.sign(
      { role: "teacher", email: "test@example.com" },
      "invalid-secret-key"
    );

    const res = await request(app)
      .put("/api/users")
      .set("Authorization", `Bearer ${invalidToken}`)
      .send()
      .expect(403);

    expect(res.text).toBe("Invalid token");
  });
});
