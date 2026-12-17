import { Document } from "mongoose";

export interface ILeave extends Document {
  userId?: string;
  fullName?: string;
  from?: string;
  to?: string;
  noOfDays?: number;
  leaveType?: string;
  reason?: string;
  startTime?: string;
  endTime?: string;
}
