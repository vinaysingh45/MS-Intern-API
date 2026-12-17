import { getTokens } from "../services/googleAuthService";
import { LoginModel } from "../models/integration";
import { IGoogleLogin, IUserId } from "../types/ILogin";
import { oAuth2Client } from "../config/googeAuthConfig";
import { google } from "googleapis";

export const callback = async (payload: IGoogleLogin) => {
  const { code, userId } = payload;
  try {
    if (!code) {
      throw new Error("Code is required.");
    }
    const tokens = await getTokens(code);

    if (!tokens) {
      throw new Error("Access token not received.");
    }
    let Oauth2 = google.oauth2({
      auth: oAuth2Client,
      version: "v2",
    });
    const userRes = await Oauth2.userinfo.get({ auth: oAuth2Client });

    if (!userRes.data) {
      throw new Error("User Data not Found.");
    }

    const googleData = {
      tokens,
      profile: userRes.data,
    };

    const existingUser = await LoginModel.findOne({ userId });

    if (existingUser) {
      existingUser.google = googleData;
      await existingUser.save();
      return { message: "User updated", data: existingUser.google };
    } else {
      const newUser = await LoginModel.create({
        userId,
        google: googleData,
      });
      return { message: "New user created", data: newUser.google };
    }
  } catch (error: any) {
    console.error("Error in callback:", error.message || error);
  }
};

export const sendMessage = async (payload: IGoogleLogin) => {
  const { userId, messageText } = payload;
  try {
    const user = await LoginModel.findOne({ userId }).populate<{
      userId: IUserId;
    }>({ path: "userId" });
    if (!user) {
      throw new Error("User not found");
    }
    oAuth2Client.setCredentials(user.google.tokens);

    const chatClient = await google.chat({ auth: oAuth2Client, version: "v1" });

    const spaceId = user?.userId?.internshipDetails?.spaceId;

    const request = {
      parent: `spaces/${spaceId}`,
      requestBody: { text: messageText },
    };

    const response = await chatClient.spaces.messages.create(request);

    return {
      response: response?.data,
      message: "Task sent successfully",
    };
  } catch (error: any) {
    if (error.code == 403) {
      console.error("You are not a member:", error.message || error);
      throw new Error("You are not a member of the google chat group. Please join the group.");
    }
    throw new Error(`Error while Sending Task to Google Chat ${error.message}`);
  }
};

export const sendTimeLogToSheet = async (payload: IGoogleLogin) => {
  const { userId, messageText } = payload;
  try {
    const user = await LoginModel.findOne({ userId }).populate<{
      userId: IUserId;
    }>({ path: "userId" });
    if (!user || !user.google?.tokens?.access_token) {
      throw new Error("User or access token not found.");
    }

    oAuth2Client.setCredentials(user.google.tokens);

    const service = google.sheets({ version: "v4", auth: oAuth2Client });

    const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID;
    const SHEET_ID = `${user?.userId?.internshipDetails?.spreadId}`;

    if (!SHEET_ID) {
      return {
        code: 400,
        message: "Sheet ID is missing. Please check your database.",
      };
    }
    const spreadsheetMetadata = await service.spreadsheets.get({
      spreadsheetId: SPREADSHEET_ID,
    });

    const sheet = spreadsheetMetadata.data.sheets?.find((s) => s.properties?.sheetId?.toString() === SHEET_ID);

    if (!sheet || !sheet.properties?.title) {
      throw new Error("Sheet name not found for the given SHEET_ID.");
    }

    const sheetName = sheet.properties.title;

    const RANGE = `${sheetName}`;

    if (!Array.isArray(messageText) || !Array.isArray(messageText[0])) {
      throw new Error("Invalid `messageText` format: must be a 2D array.");
    }

    const values = [["", "", "", "", ""]].concat(messageText);

    const resource = { values };

    const response = await service.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: RANGE,
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: resource,
    });

    return {
      response: response?.statusText,
      message: "TimeLog sent successfully",
    };
  } catch (error: any) {
    console.error("Error in sending Timelog on google Sheet:", error.message || error);
  }
};

export const VerifyRevokedToken = async (payload: IGoogleLogin) => {
  const { userId } = payload;

  const user = await LoginModel.findOne({ userId });
  if (!user) {
    throw new Error("User not found");
  }
  oAuth2Client.setCredentials(user.google.tokens);

  try {
    await google.oauth2({ auth: oAuth2Client, version: "v2" }).userinfo.get();
    return { status: 200, message: "Access token is valid" };
  } catch (error: any) {
    await LoginModel.updateOne({ userId }, { $unset: { "google.tokens": 1 } });
    throw new Error(`Error in verify google token ${error.message}`);
  }
};

export const getSpaces = async (payload: IGoogleLogin) => {
  const { userId } = payload;
  const user = await LoginModel.findOne({ userId });
  if (!user || !user.google?.tokens?.access_token) {
    throw new Error("User or access token not found.");
  }
  oAuth2Client.setCredentials(user.google.tokens);
  const chatClient = await google.chat({ auth: oAuth2Client, version: "v1" });
  const response = await chatClient.spaces.list();
  const spaces = response.data.spaces?.map((space) => ({
    id: space.name?.replace("spaces/", ""), // Space ID
    name: space.displayName, // Space Name
  })) || [];

  return spaces;
};

export const googleLogout = async () => {
  await LoginModel.updateMany({ "google.tokens.access_token": { $exists: true } }, { $unset: { "google.tokens": 1 } });
  return { message: "Logged out successfully" };
};
