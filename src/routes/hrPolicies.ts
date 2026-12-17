import express, { Request, Response } from "express";
import * as policyController from "../controllers/hrPolicies";
import { authVerfiy, verifyAdmin } from "../middleware";
import { IResponse } from "../types/IResponse";
import { parseError } from "../utils/helper";

const router = express.Router();

router.post("/addPolicy", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      ...req.body,
    };
    ApiResponse.data = await policyController.createPolicy(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/policy", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    ApiResponse.data = await policyController.getPolicies();
  } catch (error: any) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.put("/policy/:id", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      ...req.body,
      policyId: req.params.id,
    };

    ApiResponse.data = await policyController.updatePolicy(payload);
  } catch (error: any) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.delete("/policy/:id", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      policyId: req.params.id as string,
    };
    ApiResponse.data = await policyController.deletePolicy(payload);
  } catch (error: any) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});


router.put("/updateOrderOfPolicy", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };

  try {
    ApiResponse.data = await policyController.updatePoliciesOrder(req.body);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

export default router;
