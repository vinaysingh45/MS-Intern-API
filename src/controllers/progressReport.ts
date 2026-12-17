import { ProgressReportModel } from "../models/progressReport";
import { generateResult } from "../services/GemniAi";
import { IProgressReport, Task } from "../types/IReport";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { getHolidays } from "./monthlySummary";
import { LeaveModel } from "../models/leave";
import { timelog } from "../models/timelog";
dayjs.extend(isSameOrBefore);

export const saveProgressReport = async (payload: IProgressReport) => {
  const { userId, studentName, companyName, enrollmentNo, projectTitle, course, division, mentorFullName, mentorId, duration, status } = payload;
  const newReport = new ProgressReportModel({
    userId,
    studentName,
    companyName,
    enrollmentNo,
    projectTitle,
    course,
    division,
    mentorFullName,
    mentorId,
    duration,
    status,
  });
  await newReport.save();
  return { message: "Progress report created successfully", report: newReport };
};

export const getAllProgressReport = async (userId: string) => {
  const report = await ProgressReportModel.find({ userId });
  if (!report) {
    throw new Error("Progress report not found");
  }
  return report;
};

export const getProgressReport = async (payload: Partial<IProgressReport>) => {
  const { reportId } = payload;
  const report = await ProgressReportModel.findById(reportId);
  if (!report) {
    throw new Error("Progress report not found");
  }
  return report;
};

export const deleteProgressReport = async (payload: { reportId: string }) => {
  const { reportId } = payload;
  const report = await ProgressReportModel.findByIdAndDelete(reportId);
  if (!report) {
    throw new Error("Progress report not found");
  }
  return { message: "Progress report deleted successfully" };
};

export const updateProgressReport = async (payload: IProgressReport) => {
  const { reportId, studentName, enrollmentNo, course, projectTitle, division, duration } = payload;
  const existingReport = await ProgressReportModel.findById(reportId);
  if (!existingReport) {
    throw new Error("Report not found");
  }

  const report = await ProgressReportModel.findByIdAndUpdate(
    reportId,
    {
      studentName,
      enrollmentNo,
      course,
      projectTitle,
      division,
      duration,
      tasks: existingReport.tasks,
    },
    { new: true }
  );
  if (!report) {
    throw new Error("Failed to update Progress Report");
  }
  return { message: "Progress report Updated successfully", report };
};

export const addTasksToProgressReport = async (payload: IProgressReport) => {
  const { reportId, tasks } = payload;
  const updatedReport = await ProgressReportModel.findByIdAndUpdate(reportId, { $push: { tasks: { $each: tasks } } }, { new: true });

  if (!updatedReport) {
    throw new Error("Progress report not found");
  }
  return { message: "Tasks added successfully", updatedReport };
};

export const updateTaskInProgressReport = async (payload: IProgressReport) => {
  const { reportId, taskId, tasks } = payload;

  const updatedTasks = await ProgressReportModel.findOneAndUpdate(
    { _id: reportId, "tasks._id": taskId },
    {
      "tasks.$.taskDescription": tasks[0].taskDescription,
      "tasks.$.assignedDate": tasks[0].assignedDate,
      "tasks.$.expectedCompletionDate": tasks[0].expectedCompletionDate,
      "tasks.$.actualCompletionDate": tasks[0].actualCompletionDate,
    },
    { new: true }
  );

  return { message: "Task updated successfully", updatedTasks };
};

export const deleteTaskFromProgressReport = async (payload: { reportId: string; taskId: string }) => {
  const { reportId, taskId } = payload;

  const report = await ProgressReportModel.findOneAndUpdate({ _id: reportId, "tasks._id": taskId }, { $pull: { tasks: { _id: taskId } } });

  if (!report) {
    throw new Error("Report not found or Task does not exist");
  }

  return { message: "Task deleted successfully", report };
};

export const updateStatus = async (payload: IProgressReport) => {
  const { reportId, status } = payload;
  const report = await ProgressReportModel.findByIdAndUpdate(reportId, { status }, { new: true });
  if (!report) {
    throw new Error("Report not found");
  }
  return { message: "Status updated successfully", report };
};

export const addSelfEvaluation = async (payload: IProgressReport) => {
  const { reportId, selfEvaluation, externalGuideRemarks } = payload;
  const report = await ProgressReportModel.findByIdAndUpdate(reportId, { selfEvaluation, externalGuideRemarks, status: "approved" }, { new: true });
  if (!report) {
    throw new Error("Report not found");
  }
  return { message: "Self evaluation added successfully", report };
};

export const addRegularity = async (payload: { reportId: string }) => {
  const { reportId } = payload;
  const report = await ProgressReportModel.findById(reportId);
  if (!report) throw new Error("Report not found");
  if (!report.duration) throw new Error("Duration is required to calculate regularity");

  const { from, to } = report.duration;
  const userId = report.userId;

  const years = [new Date(from).getFullYear(), new Date(to).getFullYear()];
  const holidays = (await Promise.all(years.map(getHolidays))).flat();
  const holidaySet = new Set(holidays.map((h) => h.date));

  const userLeaves = await LeaveModel.find({
    userId,
    from: { $lte: to },
    to: { $gte: from },
    leaveType: { $ne: "half leave" },
  });

  const leaveDates = new Set<string>();
  userLeaves.forEach((leave) => {
    const start = dayjs(leave.from),
      end = dayjs(leave.to);
    for (let date = start; date.isSameOrBefore(end, "day"); date = date.add(1, "day")) {
      leaveDates.add(date.format("YYYY-MM-DD"));
    }
  });

  let workingDays = 0,
    absentDays = 0;
  const startDate = dayjs(from),
    endDate = dayjs(to);

  for (let date = startDate; date.isSameOrBefore(endDate, "day"); date = date.add(1, "day")) {
    const dateStr = date.format("YYYY-MM-DD");

    if (date.day() === 0 || date.day() === 6) continue;
    if (holidaySet.has(dateStr)) continue;

    if (leaveDates.has(dateStr)) {
      absentDays++;
    } else {
      workingDays++;
    }
  }

  const totalDays = workingDays + absentDays;
  const regularity = totalDays > 0 ? (workingDays / totalDays) * 100 : 0;

  report.selfEvaluation = report.selfEvaluation || {};
  report.selfEvaluation.regularity = Number(regularity.toFixed(2));
  await report.save();

  return { message: "Regularity calculated", regularity: report.selfEvaluation.regularity };
};
export const generateRemark = async (payload: { regularity: number; punctuality: string }) => {
  const { regularity, punctuality } = payload;

  const prompt = `Generate two concise, one-line external guide remarks in valid JSON format based on the following report. 
Focus specifically on the student's regularity and punctuality.

Use the given regularity and punctuality to generate the remarks.

Return format strictly:
{
  "remarks": [
    "remark 1",  // based on regularity
    "remark 2"   // based on punctuality
  ]
}

Report: Regularity - ${regularity}, Punctuality - ${punctuality}`;

  const result = await generateResult(prompt);
  const cleanedResult = result.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleanedResult);
  return { remarks: parsed.remarks };
};

export const evaluatePunctuality = async (payload: { reportId: string }) => {
  const { reportId } = payload;
  const report = await ProgressReportModel.findById(reportId);
  if (!report) throw new Error("Report not found");

  const { userId, duration } = report;
  const { from, to } = duration || {};
  const timeLogs = await timelog.find({ userId, date: { $gte: from, $lte: to } });

  const logsByDate: { [date: string]: { startTime: string; endTime: string }[] } = {};
  for (const log of timeLogs) {
    const dateStr = log.date;
    const startTime = log.startTime;
    const endTime = log.endTime;
    if (!logsByDate[dateStr]) logsByDate[dateStr] = [];
    logsByDate[dateStr].push({ startTime, endTime });
  }

  const dateWiseLogins: {
    [date: string]: {
      loginTime: string;
      logoutTime: string;
    };
  } = {};

  for (const date in logsByDate) {
    const sortedTimes = logsByDate[date].sort((a, b) => a.startTime.localeCompare(b.startTime));
    dateWiseLogins[date] = {
      loginTime: sortedTimes[0].startTime,
      logoutTime: sortedTimes[sortedTimes.length - 1].endTime,
    };
  }

  const prompt = `You are evaluating an employee's punctuality based on login/logout times over several days.
                  Office timing: 9 AM to 6 PM (flexible). Lunch break: 1 hour (exclude from total work hours).
                  Rule:
                    - "good": Login before 9:15 AM and worked ≥8 hrs/day.
                    - "average": Login before 10:00 AM and worked ≥8 hrs/day.
                    - "poor": Login after 10:00 AM or worked <8 hrs/day.
                  Based on the data below, calculate day-wise status internally and then return ONLY the overall status (good / average / poor) for the entire period.
                   Return format strictly as valid JSON:
                  {
                   "punctuality": "good"
                  }
                  Data: ${JSON.stringify(dateWiseLogins)}`;

  const result = await generateResult(prompt);
  const match = result.match(/\{[\s\S]*?\}/);
  if (!match) throw new Error("Invalid Gemini response format");
  const parsedResult = JSON.parse(match[0]);
  report.selfEvaluation = report.selfEvaluation || {};
  report.selfEvaluation.punctuality = parsedResult.punctuality;
  await report.save();
  
  return {
    punctuality: parsedResult.punctuality,
  };
};
