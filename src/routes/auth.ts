import { Request, Response, Router } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import * as AuthController from "../controllers/auth";
import { IResponse } from "../types/IResponse";
import { parseError } from "../utils/helper";
import { authVerfiy, verifyAdmin } from "../middleware/index";

const router: Router = Router();

router.post("/auth/signin", async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  if (!req.body.email || !req.body.password) res.status(500).send({ error: "Email and Password are required!" });

  try {
    const result = await AuthController.signin(req.body);
    res.cookie("ms_intern_jwt", result.token);

    ApiResponse.code = 200;
    ApiResponse.data = {
      message: result.message,
      user: result.user,
      token: result.token,
    };
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.post("/auth/signup", async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  if (!req.body.email || !req.body.password) res.status(500).send({ error: "Email and Password are required!" });
  try {
    ApiResponse.code = 200;
    ApiResponse.data = await AuthController.signup(req.body);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});
router.post("/auth/logout", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    res.clearCookie("ms_intern_jwt").status(200).json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error) {
    ApiResponse = parseError(error);
  }
});

router.get("/auth/getCurrentUser", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const user = req.user;
    const userIdFromQuery = req.query.userId as string;
    const userId = userIdFromQuery || user._id;
    ApiResponse.code = 200;
    const result = await AuthController.getCurrentUser(userId);

    ApiResponse.data = result;
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.put("/auth/updateUser", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      userId: req.user._id,
      updates: req.body,
    };
    ApiResponse.code = 200;
    const result = await AuthController.updateUserDetails(payload);

    ApiResponse.data = result;
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.put("/auth/updateAllUsersDetails", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      userId: req.user._id,
      updates: {
        ...req.body,
      },
    };
    ApiResponse.code = 200;
    const result = await AuthController.updateAllUsersDetails(payload);

    ApiResponse.data = result;
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/callApi", async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: "success" };
  res.status(ApiResponse.code).send(ApiResponse.data);
});

router.get("/auth/getAllUsers", async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };

  const { page, limit, pagination } = req.query;

  try {
    const result = await AuthController.getAllUsers({
      page: Number(page) || undefined,
      limit: Number(limit) || undefined,
      pagination: pagination === "true",
    });

    ApiResponse.code = 200;
    ApiResponse.data = result;
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.post("/auth/changePassword", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };

  const payload = {
    userId: req.body.userId || req.user._id,
    oldPassword: req.body.oldPassword,
    newPassword: req.body.newPassword,
  };

  try {
    const result = await AuthController.changeCurrentPassword(payload);

    ApiResponse.code = 200;
    ApiResponse.data = result;
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

export default router;
