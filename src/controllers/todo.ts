import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { ITodo } from "../types/ITodo";
import TodoSchema from "../models/todo"

dayjs.extend(utc);
dayjs.extend(timezone);

const APP_TIMEZONE = process.env.APP_TIMEZONE || "Asia/Kolkata";

export const addTodo = async (payload: ITodo) => {
    const { description, date, status, userId } = payload

    const todo = await TodoSchema.create({
        description,
        date,
        status,
        userId,
    })
    if (!todo) {
        throw new Error("Failed to create Todo");
    }

    return {
        message: "Added Successfully",
        todo: todo
    }

}

export const updateTodo = async (payload: ITodo) => {
    const { description, status, todoId } = payload

    const todo = await TodoSchema.findByIdAndUpdate(todoId,
        {
            description,
            status
        },
        { new: true }
    )
    if (!todo) {
        throw new Error("Failed to update Todo");
    }
    return {
        message: "Updated Successfully",
        todo: todo
    }

}

export const deleteTodo = async (payload: ITodo) => {
    const { todoId } = payload
    const todo = await TodoSchema.findByIdAndDelete({ _id: todoId })
    if (!todo) {
        throw new Error("Failed to delete Todo");
    }
    return {
        message: "Deleted Successfully",
        todo
    }
}

export const getTodos = async (payload: ITodo) => {
    const { userId } = payload
    const startOfToday = dayjs().tz(APP_TIMEZONE).startOf("day").toDate();
    const todos = await TodoSchema.find({
        $or: [
            {
                userId: userId,
                updatedAt: { $gte: startOfToday },
            },
            { userId: userId, status: "inProgress" },
        ],
    })

    if (!todos) {
        throw new Error("Failed to fetch Todos");
    }

    return todos.map((todo) => ({ description: todo.description, status: todo.status, todoId: todo._id, date: todo.date }))

}

export const getAllTodos = async (userId?: string) => {
    const todos = await TodoSchema.find({ userId })
    if (!todos) {
        throw new Error("Failed to fetch Todos");
    }
    return todos.map((todo) => ({ description: todo.description, status: todo.status, todoId: todo._id, date: todo.date }))
}

export const calculateCompletionRate = (todos: Array<{ description: string, status: string, todoId: string, date: string }>) => {
    const totalTodos = todos.length;
    const completedTodos = todos.filter(todo => todo.status === "done").length;

    const completionRate = totalTodos === 0 ? 0 : (completedTodos / totalTodos) * 100;

    return completionRate;
};

