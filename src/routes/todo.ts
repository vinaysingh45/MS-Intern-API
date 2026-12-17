import { Request, Response, Router } from "express";
import { IResponse } from "../types/IResponse";
import * as TodoController from "../controllers/todo";
import { parseError } from "../utils/helper";
import { authVerfiy } from "../middleware/index";

const router: Router = Router();

router.post("/todo/addTodo", authVerfiy, async (req: Request, res: Response) => {
    let ApiResponse: IResponse = { code: 200, data: null };
    try {
        if (!req.body.description) res.status(500).send({ error: "Description required!" });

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
        ApiResponse.data = await TodoController.addTodo(payload);
    } catch (error) {
        ApiResponse = parseError(error);
    } finally {
        res.status(ApiResponse.code).send(ApiResponse.data);
    }

})
router.put("/todo/updateTodo/:id", authVerfiy, async (req: Request, res: Response) => {
    let ApiResponse: IResponse = { code: 200, data: null };
    try {
        const todoId = req.params.id;

        const payload = {
            ...req.body,
            todoId: todoId,
        };

        ApiResponse.code = 200;
        ApiResponse.data = await TodoController.updateTodo(payload);
    } catch (error) {
        ApiResponse = parseError(error);
    } finally {
        res.status(ApiResponse.code).send(ApiResponse.data);
    }

})
router.delete("/todo/deleteTodo/:id", authVerfiy, async (req: Request, res: Response) => {
    let ApiResponse: IResponse = { code: 200, data: null };
    try {
        const todoId = req.params.id;

        const payload = {
            ...req.body,
            todoId: todoId,
        };

        ApiResponse.code = 200;
        ApiResponse.data = await TodoController.deleteTodo(payload);
    } catch (error) {
        ApiResponse = parseError(error);
    } finally {
        res.status(ApiResponse.code).send(ApiResponse.data);
    }

})

router.get("/todo/getTodo", authVerfiy, async (req: Request, res: Response) => {
    let ApiResponse: IResponse = { code: 200, data: null };
    try {
        const user = req.user;
        const userIdFromQuery = req.query.userId as string;

        if (!user) {
            res.status(401).send({ error: "Invalid Access Token" });
            return;
        }

        const payload = {
            ...req.body,
            userId: userIdFromQuery || user._id,
        };

        ApiResponse.code = 200;
        ApiResponse.data = await TodoController.getTodos(payload);
    } catch (error) {
        ApiResponse = parseError(error);
    } finally {
        res.status(ApiResponse.code).send(ApiResponse.data);
    }

})

router.get("/todo/getAllTodos", authVerfiy, async (req: Request, res: Response) => {
    let ApiResponse: IResponse = { code: 200, data: null };
    try {
        const user = req.user;
        const userIdFromQuery = req.query.userId as string;

        if (!user) {
            res.status(401).send({ error: "Invalid Access Token" });
            return;
        }

        const userId = userIdFromQuery || user._id;

        ApiResponse.code = 200;
        ApiResponse.data = await TodoController.getAllTodos(userId);
    } catch (error) {
        ApiResponse = parseError(error);
    } finally {
        res.status(ApiResponse.code).send(ApiResponse.data);
    }

})

router.get("/todo/completionRate", authVerfiy, async (req: Request, res: Response) => {
    let ApiResponse: IResponse = { code: 200, data: null };
    try {
        const user = req.user;
        const userIdFromQuery = req.query.userId as string;

        if (!user) {
            res.status(401).send({ error: "Invalid Access Token" });
            return;
        }

        const userId = userIdFromQuery || user._id;

        const todos = await TodoController.getAllTodos(userId);

        const completionRate = TodoController.calculateCompletionRate(
            todos.map(todo => ({ ...todo, todoId: todo.todoId.toString() }))
        );

        ApiResponse.data = { completionRate };
    } catch (error) {
        ApiResponse = parseError(error);
    } finally {
        res.status(ApiResponse.code).send(ApiResponse.data);
    }
});


export default router
