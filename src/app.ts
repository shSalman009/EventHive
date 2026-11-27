import express, {
  type Application,
  type Request,
  type Response,
} from "express";

import cors from "cors";
import sendResponse from "./utils/sendResponse";
const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req: Request, res: Response) => {
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Welcome to Express Server",
  });
});

export default app;
