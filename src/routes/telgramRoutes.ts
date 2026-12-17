import { Request, Response, Router } from "express";
import * as telegramController from "../controllers/telegram";
import { parseError } from "../utils/helper";
import { IResponse } from "../types/IResponse";
import { authVerfiy } from "../middleware/index";
const router: Router = Router();

router.post("/login", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  if (req.body.phone === "")
    res.status(400).send({ error: "Phone number is required!" });
  try {
    const user = req.user;

    const payload = {
      ...req.body,
      userId: user._id,
    };

    const result = await telegramController.loginController(payload);
    ApiResponse.code = 200;
    ApiResponse.data = {
      message: result.message,
      telegramUser: result.telegramUser,
    };
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.post("/submit-otp", async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };

  try {
    const result = await telegramController.submitOtp(req.body);
    ApiResponse.code = 200;
    ApiResponse.data = {
      message: result.message,
    };
  } catch (error) {
    console.error("Error in OTP submission:", error);
    ApiResponse.code = 500;
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});
router.post(
  "/sendTask",
  authVerfiy,
  async (req: Request, res: Response): Promise<void> => {
    let ApiResponse: IResponse = { code: 200, data: null };
    const payload={
      ...req.body,
      userId:req.user._id
    }
   
    try {
      const result = await telegramController.sendTask(payload);
      ApiResponse.code = 200;
      ApiResponse.data = {
        message: result.message,
      };
    } catch (error) {
      ApiResponse = parseError(error);
    } finally {
      res.status(ApiResponse.code).send(ApiResponse.data);
    }
  }
);
router.post("/logout", async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  if (req.body.phone === "")
    res.status(400).send({ error: "Phone number is required!" });

  try {
    const result = await telegramController.logout(req.body);
    ApiResponse.code = 200;
    ApiResponse.data = {
      message: result.message,
    };
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/getTelegram", authVerfiy, async (req: Request, res: Response) => {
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
    ApiResponse.data = await telegramController.getTelegramByUserId(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get(
  "/check-Session-id",
  authVerfiy,
  async (req: Request, res: Response) => {
    let ApiResponse: IResponse = { code: 200, data: null };
    try {
      const user = req.user;

      if (!user) {
        res.status(401).send({ error: "Invalid Access Token" });
        return;
      }

      const payload = {
        userId: user._id,
      };
      const result = await telegramController.validateAndClearSession(payload);
      ApiResponse.code = 200;
    } catch (error) {
      ApiResponse = parseError(error);
    } finally {
      res.status(ApiResponse.code).send(ApiResponse.data);
    }
  }
);

export default router;
