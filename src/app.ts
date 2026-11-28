import express from "express";
import cors from "cors";
import type { Request, Response } from "express";
import { authRouter } from "./modules/auth/auth.route";
import globalErrorHandler from "./middleware/error.middleware";

const app = express();

//* Middlewares
app.use(express.json());
app.use(cors({ origin: "http://localhost:5000" }));

app.use("/api/v1/auth", authRouter);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Server is Running!!!",
  });
});

app.use(globalErrorHandler);

export default app;
