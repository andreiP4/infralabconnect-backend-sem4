import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import userController from "./controller/user-controller";
import teacherController from "./controller/teacher-controller";
import authController from "./controller/auth-controller";
import swaggerjsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import helmet from "helmet";

dotenv.config();

export const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL!,
    credentials: true,
  })
);

app.use((req, res, next) => {
  res.header("Content-Type", "application/json");
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use("/user", userController);
app.use("/teacher", teacherController);
app.use("/auth", authController);

const swaggerOptions = {
  swaggerDefinition: {
    openapi: "3.0.0",
    info: {
      title: "Infralab Connect API",
      description:
        "This API allows Fontys students and teachers to manage their OpenVPN config files.",
      version: "latest",
    },
    servers: [
      {
        url: "https://infralab.fontysict.nl/api",
      },
    ],
  },
  apis: ["./src/controller/*.ts"],
};

const swaggerDocs = swaggerjsdoc(swaggerOptions);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

app.use((req, res, next) => {
  res.status(404).send("Not Found");
});

app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack);
    res.status(500).send("Something broke!");
  }
);

const port = process.env.PORT || "3000";

app.listen(port, () => console.log(`Listening on ${port}...`));
