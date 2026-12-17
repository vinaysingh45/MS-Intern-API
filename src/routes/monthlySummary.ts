import express, { Request, Response } from "express";
import * as monthlySummary from "../controllers/monthlySummary";
import { authVerfiy } from "../middleware";
import { IResponse } from "../types/IResponse";
import { parseError } from "../utils/helper";

const router = express.Router();

router.post("/monthlySummary", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      userId: req.user._id,
      ...req.body,
    };
    ApiResponse.data = await monthlySummary.monthlySummary(payload);
  } catch (error: any) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/getFullAttendanceSummary", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const user = req.user;
    const userIdFromQuery = req.query.userId as string;
    const payload = {
      userId: userIdFromQuery || user._id,
      ...req.body,
    };
    ApiResponse.data = await monthlySummary.getFullAttendanceSummary(payload);
  } catch (error: any) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

export default router;
