import { Request, Response, Router } from "express";
import * as progressReportController from "../controllers/progressReport";
import { IResponse } from "../types/IResponse";
import { parseError } from "../utils/helper";
import { authVerfiy, verifyAdmin } from "../middleware";
import { IProgressReport } from "../types/IReport";

const router: Router = Router();
router.post("/progressReport", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      userId: req.user._id,
      ...req.body,
    };
    ApiResponse.data = await progressReportController.saveProgressReport(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.put("/progressReport/tasks", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      ...req.body,
    };
    ApiResponse.data = await progressReportController.addTasksToProgressReport(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/allProgressReport", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const userId = req.user._id;
    ApiResponse.data = await progressReportController.getAllProgressReport(userId);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.delete("/progressReport/:reportId", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      reportId: req.params.reportId as string,
    };
    ApiResponse.data = await progressReportController.deleteProgressReport(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.put("/updateProgressReport/:reportId", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      reportId: req.params.reportId,
      ...req.body,
    };
    ApiResponse.data = await progressReportController.updateProgressReport(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/progressReport/:reportId", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      reportId: req.params.reportId as string,
    };
    ApiResponse.data = await progressReportController.getProgressReport(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.put("/progressReport/tasks/:taskId", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload: IProgressReport = {
      taskId: req.params.taskId,
      ...req.body,
    };
    ApiResponse.data = await progressReportController.updateTaskInProgressReport(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});
router.delete("/progressReport/tasks/:taskId", authVerfiy, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      reportId: req.query.reportId as string,
      taskId: req.params.taskId as string,
    };
    ApiResponse.data = await progressReportController.deleteTaskFromProgressReport(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.put("/progressReport/status/:reportId", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      reportId: req.params.reportId,
      ...req.body,
    };
    ApiResponse.data = await progressReportController.updateStatus(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.post("/progressReport/remark", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      ...req.body,
    };
    ApiResponse.data = await progressReportController.generateRemark(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/progressReport/punctuality/:reportId", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      reportId: req.params.reportId as string,
    };
    ApiResponse.data = await progressReportController.evaluatePunctuality(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.get("/progressReport/regularity/:reportId", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      reportId: req.params.reportId as string,
    };
    ApiResponse.data = await progressReportController.addRegularity(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});

router.put("/progressReport/selfEvaluation/:reportId", authVerfiy, verifyAdmin, async (req: Request, res: Response) => {
  let ApiResponse: IResponse = { code: 200, data: null };
  try {
    const payload = {
      reportId: req.params.reportId,
      ...req.body,
    };
    ApiResponse.data = await progressReportController.addSelfEvaluation(payload);
  } catch (error) {
    ApiResponse = parseError(error);
  } finally {
    res.status(ApiResponse.code).send(ApiResponse.data);
  }
});
export default router;
