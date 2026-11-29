import { Router } from "express";
import { authController } from "./auth.controller";
import validateRequest from "../../middleware/validate.middleware";
import {
  loginValidationSchema,
  signupValidationSchema,
} from "./auth.validation";

const router = Router();

router.post(
  "/signup",
  validateRequest(signupValidationSchema),
  authController.createUser,
);
router.post(
  "/login",
  validateRequest(loginValidationSchema),
  authController.loginUser,
);

export const authRoute = router;
