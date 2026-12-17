import mongoose, { Schema } from "mongoose";
import { ILeave } from "../types/ILeave";

const leaveSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "auth",
    required: true,
  },
  from: {
    type: String,
    required: true,
  },
  to: {
    type: String,
    required: true,
  },
  noOfDays: {
    type: Number,
  },
  leaveType: {
    type: String,
    enum: ["sick leave", "casual leave", "half leave"],
  },
  reason: {
    type: String,
  },
  startTime: {
    type: String,
  },
  endTime: {
    type: String,
  },
});
export const LeaveModel = mongoose.model<ILeave>("leave", leaveSchema);
