import { Request, Response, Router } from "express";
import { IResponse } from "../types/IResponse";
import * as AdminController from "../controllers/admin";
import { parseError } from "../utils/helper";
import { authVerfiy, verifyAdmin } from "../middleware";
const router: Router = Router();

router.get("/getMentorList", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {  
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    ApiResponse.data = await AdminController.getMentorList();
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/getInterns/:mentorId", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      mentorId: req.params.mentorId as string,
    };
    ApiResponse.data = await AdminController.getInternsByMentorId(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/getInternReport/:internId", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      internId: req.params.internId as string,
    };
    ApiResponse.data = await AdminController.getInternReport(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});


router.put("/changeMentor", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = { ...req.body };
    ApiResponse.data = await AdminController.changeMentor(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/internState/:internId", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      internId: req.params.internId as string,
    };  
    ApiResponse.data = await AdminController.changeStatus(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

export default router;

