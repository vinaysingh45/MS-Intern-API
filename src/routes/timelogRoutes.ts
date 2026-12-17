import { Request, Response, Router } from "express";
import { IResponse } from "../types/IResponse";
import * as TimelogController from "../controllers/timelog";
import { parseError } from "../utils/helper";
import { authVerfiy } from "../middleware/index";

const router: Router = Router();

router.post("/addTimelog", authVerfiy, async (req: Request, res: Response) => {
	let ApiResponse: IResponse = { code: 200, data: null };
	try {
		if (!req.body.startTime || !req.body.endTime || !req.body.description || !req.body.category || !req.body.date) {
			res.status(400).send({ error: "Missing required fields: userId, startTime, endTime, description, category, date" });
		}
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
		ApiResponse.data = await TimelogController.sendTimeLog(payload);
	} catch (error) {
		ApiResponse = parseError(error);
	} finally {
		res.status(ApiResponse.code).send(ApiResponse.data);
	}
})

router.put("/updateTimelog/:id", authVerfiy, async (req: Request, res: Response) => {
	let ApiResponse: IResponse = { code: 200, data: null };

	if (!req.body.startTime || !req.body.endTime || !req.body.description || !req.body.category) {
		res.status(400).send({ error: "Missing required fields:  startTime, endTime, description, category" });
		return
	}

	try {
		const timelogId = req.params.id;

		const payload = {
			...req.body,
			timelogId: timelogId,
		};
		ApiResponse.code = 200;
		ApiResponse.data = await TimelogController.updatedTimeLog(payload);
	} catch (error) {
		ApiResponse = parseError(error);
	}
	finally {
		res.status(ApiResponse.code).send(ApiResponse.data);
	}

});

router.delete("/deleteTimelog/:timelogId", authVerfiy, async (req: Request, res: Response) => {
	let ApiResponse: IResponse = { code: 200, data: null };
	try {
		const timelogId = Array.isArray(req.params.timelogId) ? req.params.timelogId[0] : req.params.timelogId;
		const deletedTimelog = await TimelogController.deleteTimelog(timelogId);
		ApiResponse.code = 200;
		ApiResponse.data = deletedTimelog;
	} catch (error) {
		ApiResponse = parseError(error);
	} finally {
		res.status(ApiResponse.code).send(ApiResponse.data);
	}
})
router.get("/getTimelog", authVerfiy, async (req: Request, res: Response) => {
	let ApiResponse: IResponse = { code: 200, data: null };
	try {
		const user = req.user;
		const date = req.query.date
		const userIdFromQuery = req.query.userId as string;

		if (!user) {
			res.status(401).send({ error: "Invalid Access Token" });
			return;
		}
		const payload = {
			date: date as string,
			userId: userIdFromQuery || user._id,
		};
		ApiResponse.code = 200;
		ApiResponse.data = await TimelogController.getTimeLogById(payload);
	} catch (error) {
		ApiResponse = parseError(error);
	} finally {
		res.status(ApiResponse.code).send(ApiResponse.data);
	}
});

router.get("/getAllTimelog", async (req: Request, res: Response) => {
	let ApiResponse: IResponse = { code: 200, data: null };

	try {
		const timeLogs = await TimelogController.getAllTimeLogs();
		ApiResponse.code = 200;
		ApiResponse.data = timeLogs;
	} catch (error) {
		ApiResponse = parseError(error);
	} finally {
		res.status(ApiResponse.code).send(ApiResponse.data);
	}
});

router.get("/getTotalHours", authVerfiy, async (req: Request, res: Response) => {
	let ApiResponse: IResponse = { code: 200, data: null };
	try {

		const payload = {
			userId: req.user._id,
			from: req.query.from as string,
		};
		ApiResponse.code = 200;
		ApiResponse.data = await TimelogController.getTotalHours(payload);
	} catch (error) {
		ApiResponse = parseError(error);
	} finally {
		res.status(ApiResponse.code).send(ApiResponse.data);
	}
});

export default router;
