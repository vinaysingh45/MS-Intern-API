import mongoose, { Schema } from "mongoose";
import { ITodo } from "../types/ITodo";

const TodoSchema: Schema = new Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "auth", required: true, },
    description: { type: Schema.Types.String, required: true},
    date: { type: Schema.Types.Date },
    status: { type: Schema.Types.String, enum: ['done', 'inProgress'], default: "inProgress" }

}, { timestamps: true })

export default mongoose.model<ITodo>("todo", TodoSchema);
