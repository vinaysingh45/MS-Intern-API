import dayjs from "dayjs";
import axios from "axios";
import { getTotalHours } from "./timelog";
import { getAllLeaves, getLeaves } from "./leave";
import { Holiday, ISummary } from "../types/ISummary";
import { getCurrentUser } from "./auth";

export const getHolidays = async (year: number): Promise<Holiday[]> => {
  try {
    const { data } = await axios.get(`https://toshal-ms-app-api.toshalinfotech.com/api/holiday?year=${year}`);
    return data;
  } catch (error) {
    console.error("Failed to fetch holidays:", error);
    return [];
  }
}

const generateLeaveMap = (leaves: any[]): Map<string, { leaveType: string }> => {
  const leaveMap = new Map<string, { leaveType: string }>();
  leaves.forEach((leave) => {
    let start = dayjs(leave.from);
    let end = dayjs(leave.to);
    while (start.isBefore(end, "day") || start.isSame(end, "day")) {
      leaveMap.set(start.format("YYYY-MM-DD"), { leaveType: leave.leaveType });
      start = start.add(1, "day");
    }
  });
  return leaveMap;
};

const processDay = async (date: dayjs.Dayjs, leaveMap: Map<string, { leaveType: string }>, holidayMap: Map<string, Holiday>, userId: string) => {
  const formattedDate = date.format("YYYY-MM-DD");
  const holiday = holidayMap.get(formattedDate);
  const leaveForDay = leaveMap.get(formattedDate);
  const result = await getTotalHours({ userId, from: formattedDate });
  let totalHours = result?.totalHours || 0;

  if (holiday) {
    return {
      date: formattedDate,
      holiday: holiday.halfDay ? `Half Holiday: ${holiday.title}` : `${holiday.title}`,
    };
  }

  if (leaveForDay) {
    if (leaveForDay.leaveType === "half leave") {
      totalHours = totalHours >= 4 ? 8 : totalHours;
      return { date: formattedDate, leaveType: leaveForDay.leaveType, totalHours };
    }
    return { date: formattedDate, leaveType: leaveForDay.leaveType };
  }

  return { date: formattedDate, totalHours };
};

export const monthlySummary = async (payload: ISummary) => {
  const { userId, month, year } = payload;
  const [leaves, holidays] = await Promise.all([getLeaves({ userId, month, year }), getHolidays(year)]);
  const leaveMap = generateLeaveMap(leaves);
  const holidayMap = new Map(holidays.map((h) => [h.date, h]));
  const totalDays = dayjs(`${year}-${month}`).daysInMonth();

  let daysArray = [];
  let totalWorkingDays = 0,
    totalWorkingHours = 0,
    totalLeaves = 0;

  for (let i = 1; i <= totalDays; i++) {
    const date = dayjs(`${year}-${month}-${i}`);
    if (date.isAfter(dayjs(), "day") && !holidayMap.has(date.format("YYYY-MM-DD"))) continue;

    if (date.day() === 0 || date.day() === 6) continue;
    const dayData = await processDay(date, leaveMap, holidayMap, userId);
    daysArray.push(dayData);

    if (date.isSame(dayjs(), "day")) {
      if (dayData.totalHours && dayData.totalHours > 0) {
        totalWorkingDays++;

        totalWorkingHours += dayData.totalHours;
      }
    } else {
      if (dayData.totalHours) {
        totalWorkingDays++;

        totalWorkingHours += dayData.totalHours;
      } else if (dayData.leaveType === "half leave") {
        totalWorkingDays++;
        totalLeaves++;
      } else if (!dayData.leaveType && !dayData.holiday) {
        totalWorkingDays++;
      } else if (dayData.leaveType === "casual leave" || dayData.leaveType === "sick leave") {
        totalLeaves++;
      }
    }
  }

  const requiredHours = totalWorkingDays * 8;
  const shortage = requiredHours - totalWorkingHours;
  const attendanceRate = (daysArray.length - totalLeaves) / daysArray.length * 100;

  return { daysArray, totalWorkingDays, totalWorkingHours, requiredHours, shortage, attendanceRate, totalLeaves };
};

const generateLeavesMap = (leaves: any[]): Map<string, { leaveType: string }> => {
  const leaveMap = new Map<string, { leaveType: string }>();
  leaves.forEach((leave) => {
    let start = dayjs(leave.from);
    let end = dayjs(leave.to);
    while (start.isBefore(end, "day") || start.isSame(end, "day")) {
      leaveMap.set(start.format("YYYY-MM-DD"), { leaveType: leave.leaveType });
      start = start.add(1, "day");
    }
  });
  return leaveMap;
};

export const getFullAttendanceSummary = async (payload: ISummary) => {
  const { userId } = payload;

  if (!userId) {
    throw new Error("User ID is required to fetch the current user.");
  }
  const user = await getCurrentUser({ _id: userId });
  const joiningDate = dayjs(user.user?.internsDetails?.joiningDate, "DD-MM-YYYY");
  const today = dayjs();

  let holidays: Holiday[] = [];
  for (let year = joiningDate.year(); year <= today.year(); year++) {
    const yearHolidays = await getHolidays(year);
    holidays = holidays.concat(yearHolidays);
  }

  const holidayMap = new Map(holidays.map((h) => [h.date, h]));

  const leaves = await getAllLeaves({ userId });
  const leaveMap = generateLeavesMap(leaves);

  let currentDate = joiningDate;
  let workingDays = 0;
  let workingHours = 0;
  let totalLeaves = 0;
  let halfLeaves = 0;
  let daysArray: any[] = [];

  while (currentDate.isBefore(today) || currentDate.isSame(today)) {
    const day = currentDate.day();

    if (day === 0 || day === 6) {
      currentDate = currentDate.add(1, "day");
      continue;
    }

    const dayData = await processDay(currentDate, leaveMap, holidayMap, userId);
    daysArray.push(dayData);

    if (!dayData.leaveType && !dayData.holiday) {
      workingDays++;
    }

    if (dayData.leaveType === "half leave") {
      workingDays++;
      halfLeaves++;
    }

    if (dayData.leaveType === "sick leave" || dayData.leaveType === "casual leave") {
      totalLeaves++;
    }

    if (dayData.totalHours && dayData.totalHours > 0) {
      workingHours += dayData.totalHours;
      workingDays++;
    }

    currentDate = currentDate.add(1, "day");
  }

  const requiredHours = workingDays * 8;
  const shortage = requiredHours - workingHours;
  const attendanceRate = (workingDays / (workingDays + totalLeaves)) * 100;

  return {
    userId,
    from: joiningDate.format("YYYY-MM-DD"),
    to: today.format("YYYY-MM-DD"),
    workingDays,
    workingHours,
    requiredHours,
    shortage,
    totalLeaves,
    halfLeaves,
    attendanceRate,
  };
};
