import express, { Request, Response } from "express";
import * as leaveController from "../controllers/leave";
import { authVerfiy } from "../middleware";
import { IResponse } from "../types/IResponse";
import { parseError } from "../utils/helper";

const router = express.Router();

router.post("/leaveRequest", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      fullName: req.user.fullName,
      ...req.body,
    };
    ApiResponse.data = await leaveController.generateEmail(payload);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to generate email" });
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});
router.post("/sendEmail", authVerfiy, async (req: Request, res: Response) => {

  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      ...req.body,
      userId: req.user._id,
      mentorEmail: req.user.internshipDetails.mentor.email,
    };
    ApiResponse.data = await leaveController.sendEmail(payload);
  } catch (error: any) {
    ApiResponse = parseError(error);
  } finally {

    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});
export default router;

router.post("/applyLeave", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      userId: req.user._id,
      ...req.body,
    };
    ApiResponse.data = await leaveController.addLeave(payload)
  } catch (error: any) {
    res.status(500).json({ error: "Failed to generate email" });
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
})

router.get("/getLeave", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const user = req.user;
    const userIdFromQuery = req.query.userId as string;

    const payload = {
      userId: userIdFromQuery || user._id,
      month: req.query.month,
      year: req.query.year
    };
    ApiResponse.data = await leaveController.getLeaves(payload)
  } catch (error: any) {
    res.status(500).json({ error: "Failed to generate email" });
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
})

router.get("/getAllLeaves", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const user = req.user;
    const userIdFromQuery = req.query.userId as string;

    const payload = {
      userId: userIdFromQuery || user._id,
    };
    ApiResponse.data = await leaveController.getAllLeaves(payload)
  } catch (error: any) {
    res.status(500).json({ error: "Failed to generate email" });
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
})