import mongoose, { Schema } from "mongoose";
import { sendTimelog } from "../types/ITimelog";

const timelogSchema: Schema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
      required: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    hours: {
      type: Number,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["coding", "learning", "management"],
      required: true,
    },
    date: {
      type: String,
      required: true,
    }
  },
  { timestamps: true }
);

export const timelog = mongoose.model<sendTimelog>("TimeLog", timelogSchema);
