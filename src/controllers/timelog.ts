import mongoose from "mongoose";
import { timelog } from "../models/timelog";
import { ILeave } from "../types/ILeave";
import { IsendTimelog, ITotalHours, sendTimelog } from "../types/ITimelog";



export const sendTimeLog = async (payload: sendTimelog) => {
  const { userId, startTime, endTime, description, category, date,hours } = payload;

  const TimeLog = await timelog.create({
    userId,
    startTime,
    endTime,
    hours,
    description,
    category,
    date,
  });

  return {
    message: "Timelog Added successfully",
    timelog: TimeLog
  };
};

export const updatedTimeLog = async (payload: sendTimelog) => {
  const { startTime, endTime, description, category, timelogId ,hours} = payload;

  const updatedTimeLog = await timelog.findByIdAndUpdate(
    { _id: timelogId },
    {
      startTime,
      endTime,
      description,
      hours,
      category,
    },
    { new: true }
  );

  if (!updatedTimeLog) {
    throw new Error("Time log not found");
  }
  return {
    message: "Timelog Updated successfully",
    timelog: updatedTimeLog,
  };
};


export const deleteTimelog = async (timelogId: string) => {
  const deletedTimeLog = await timelog.findByIdAndDelete({ _id: timelogId });
  if (!deletedTimeLog) {
    throw new Error("Time log not found");
  }

  return deletedTimeLog;
};

export const getAllTimeLogs = async () => {
  const timeLogs = await timelog.find();
  return timeLogs;
};

export const getTimeLogById = async (payload: IsendTimelog) => {
  const { userId, date } = payload;
  const timeLogs = await timelog.find({
    userId,
    date: { $eq: date },
  });
  if (!timeLogs) {
    throw new Error("Time log not found");
  }
  return timeLogs.map((timelog) => ({
    description: timelog.description,
    startTime: timelog.startTime,
    _id: timelog._id,
    endTime: timelog.endTime,
    category: timelog.category,
    hours: timelog.hours,
    date: timelog.date,
  }));
};

export const getTotalHours = async (payload: ITotalHours) => {
  const { userId, from } = payload;
  const result = await timelog.aggregate([

    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId), 
        date: from,
      },
    },
    {
      $group: {
        _id: null,
        totalHours: { $sum: "$hours" }, 
      },
    },
  ]);
  

  return   result[0] || { totalHours: 0 };;
};
