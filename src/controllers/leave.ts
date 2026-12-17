import { google } from "googleapis";
import { oAuth2Client } from "../config/googeAuthConfig";
import { LoginModel } from "../models/integration";
import { generateResult } from "../services/GemniAi";
import { IUserId } from "../types/ILogin";
import { ILeave } from "../types/ILeave";
import { LeaveModel } from "../models/leave";

export const generateEmail = async (payload: ILeave): Promise<string> => {
  try {
    const { fullName, from, to, reason, leaveType, startTime, endTime } = payload;
    const prompt = `Generate a professional leave request email for an intern.
                  The email should be formal, direct, and polite without excessive apologies.
                  It should clearly state the leave dates and reason.
                  The request should be simple and to the point, addressing the recipient as 'Dear Sir/Ma’am'
                  and requesting leave without unnecessary justifications or reassurances.
                  Do not include a subject line, as it is static.
                  There should be no extra space between 'Sincerely,' and the signature name,
                  and the intern's name should only be mentioned in the signature, not in the body.

                  Use the following details:
                  Intern Name: ${fullName}
                  Start Date: ${from}
                  End Date: ${to}
                  Start Time (if half-day): ${startTime}
                  End Time (if half-day): ${endTime}
                  Reason: ${reason}
                  LeaveType: ${leaveType}`;

    return generateResult(prompt);
  } catch (error: any) {
    throw new Error("Failed to generate email from Gemini AI");
  }
};
export const sendEmail = async (payload: any) => {
  const { userId, mentorEmail, emailContent } = payload;
  const hrEmail = "hr@toshalinfotech.com";

  const user = await LoginModel.findOne({ userId }).populate<{ userId: IUserId }>({ path: "userId" });
  if (!user) throw new Error("User not found.");
  oAuth2Client.setCredentials(user.google.tokens);
  const userInfo = await google.oauth2({ auth: oAuth2Client, version: "v2" }).userinfo.get();
  const senderEmail = userInfo.data.email;
  const formattedEmailContent = `
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6;">
          ${emailContent.replace(/\n/g, "<br>")}
        </body>
        </html>
      `;

  const message = [
    `From: ${senderEmail}`,
    `To: ${mentorEmail}`,
    `Cc: ${hrEmail}`,
    `Subject: Request for Internship Leave`,
    "MIME-Version: 1.0",
    "Content-Type: text/html; charset=UTF-8",
    "",
    formattedEmailContent,
  ].join("\n");

  const encodedMessage = Buffer.from(message, "utf-8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

  const gmail = google.gmail({ version: "v1", auth: oAuth2Client });
  const response = await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw: encodedMessage },
  });

  return { response: response.data };
};

export const addLeave = async (payload: ILeave) => {
  const createLeave = new LeaveModel(payload);
  await createLeave.save();
  return createLeave;
};

export const getLeaves = async (payload: any) => {
  const { userId, month, year } = payload;
  let query: any = { userId: userId };
  if (month && year) {
    const mm = month.toString().padStart(2, "0");
    query.from = { $regex: `^${year}-${mm}` };
  }

  const leaves: ILeave[] = await LeaveModel.find(query);
  return leaves;
};

export const getAllLeaves = async (payload: any) => {
  const { userId } = payload;
  const leaves: ILeave[] = await LeaveModel.find({ userId: userId });
  return leaves;
}