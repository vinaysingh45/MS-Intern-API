import express, { Request, response, Response } from "express";
import { authVerfiy, verifyAdmin } from "../middleware/index";
import { generateAuthUrl } from "../services/googleAuthService";
import { IResponse } from "../types/IResponse";
import { parseError } from "../utils/helper";
import * as GoogleController from "../controllers/googleAuth";

const router = express.Router();

router.get("/G_login", (_req: Request, res: Response) => {
  const authUrl = generateAuthUrl();
  res.redirect(authUrl);
});
router.get("/oauth2callback", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const user = req.user;
    const code = req.query.code as string;

    if (!user) {
      res.status(401).send({ error: "Invalid Access Token" });
      return;
    }

    if (!code) {
      res.status(400).json({ error: "Authorization code not provided." });
      return;
    }
    const payload = {
      code,
      userId: user._id,
    };
    ApiResponse.code = 200;
    const result = await GoogleController.callback(payload);
    ApiResponse.data = {
      message: result?.message,
      response: result?.data,
    };
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.post("/send-message", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const { messageText } = req.body;
    const user = req.user;

    if (!messageText) {
      res.status(400).json({ error: "Missing messageText parameter." });
      return;
    }

    if (!user) {
      res.status(401).send({ error: "Invalid Access Token" });
      return;
    }

    const payload = {
      messageText,
      userId: user._id,
    };
    ApiResponse.code = 200;
    const result = await GoogleController.sendMessage(payload);
    ApiResponse.data = {
      response: result?.response,
      message: result?.message,
    };
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.put("/verifyRevoked-token", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const user = req.user;
    if (!user) {
      res.status(401).send({ error: "Invalid Access Token" });
      return;
    }
    const payload = { userId: user._id };
    const result = await GoogleController.VerifyRevokedToken(payload);
    ApiResponse.code = result.status;
    ApiResponse.data = { message: result.message };
  } catch (error) {
    console.error("Error in verifying revoked token:", error);
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.post("/sendTimelogToSheet", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const user = req.user;
    if (!user) {
      res.status(401).send({ error: "Invalid Access Token" });
      return;
    }

    const payload = {
      ...req.body,
      userId: user._id,
    };
    ApiResponse.code = 200;
    const result = await GoogleController.sendTimeLogToSheet(payload);
    ApiResponse.data = {
      response: result?.response,
      message: result?.message,
    };
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/getSpaces", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = { userId: req.user._id };
    const result = await GoogleController.getSpaces(payload);
    ApiResponse.code = 200;
    ApiResponse.data = { data: result };
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.post("/googleLogout", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const result = await GoogleController.googleLogout();
    ApiResponse.code = 200;
    ApiResponse.data = { message: result?.message };
  } catch (error) {
    console.error("Error in google logout:", error);
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});
export default router;
