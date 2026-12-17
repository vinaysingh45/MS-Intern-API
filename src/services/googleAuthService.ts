import { oAuth2Client } from "../config/googeAuthConfig";

export const generateAuthUrl = () => {
  return oAuth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/chat.messages.create",
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/gmail.send",
      "https://www.googleapis.com/auth/chat.spaces.readonly",
    ],
  });
};

export const getTokens = async (code: string) => {
  try {
    const { tokens } = await oAuth2Client.getToken(code);
    oAuth2Client.setCredentials(tokens);

    if (!tokens.access_token) {
      throw new Error("Access token not received.");
    }
    return tokens;
  } catch (error: any) {
    throw new Error(`Error while fetching tokens: ${error.message}`);
  }
};

