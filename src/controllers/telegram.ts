import { LoginModel } from "../models/integration";
import {
  createClient,
  storeCodeResolver,
  getCodeResolver,
  removeCodeResolver, 
  sendTaskMessage,
  logout as telegramLogout,
  validateTelegramSession,
} from "../services/telegramServices";
import {
  CodeSubmissionRequest,
  TaskRequest,
  ILogin,
  LogoutRequest,
} from "../types/ILogin";
import { decrypt, encrypt } from "../utils/crypto";

const getUserDataFromTelegram = async (sessionId: string) => {
  try {
    const client = await createClient(sessionId);
    const me = await client.getMe();
    return me;
  } catch (error) {
    throw new Error("Failed to fetch user data from Telegram");
  }
};

const findUserAndSession = async (userId: string) => {
  const user = await LoginModel.findOne({ userId });
  if (!user) {
    throw new Error("User not found");
  }

  const encryptedSessionString = user.telegram?.session_id;
  if (!encryptedSessionString) {
    throw new Error("User is not logged in on Telegram");
  }

  const sessionString = decrypt(encryptedSessionString);
  return { user, sessionString };
};

export const loginController = async (payload: ILogin) => {
  const phone = payload?.telegram?.phone;
  const { userId } = payload;

  if (!phone) {
    throw new Error("Phone number is required.");
  }

  let user = await LoginModel.findOne({ userId });

  if (!user) {
    user = await LoginModel.findOne({ "telegram.phone": phone });

    if (user) {
      throw new Error(
        "This phone number is already associated with another user."
      );
    }

    user = new LoginModel({ userId });
  }

  let sessionString = "";

  if (user.telegram?.session_id) {
    try {
      sessionString = decrypt(user.telegram.session_id);
    } catch (error: any) {
      throw new Error("Failed to decrypt session ID: " + error.message);
    }
  }

  const client = await createClient(sessionString);

  if (!sessionString) {
    await client.start({
      phoneNumber: phone,
      phoneCode: () =>
        new Promise<string>((resolve) => {
          storeCodeResolver(phone, resolve); // Store OTP resolver
        }),
      onError: async (err: Error) => {
        throw new Error("Error during Telegram client start: " + err.message);
      },
    });

    const newSessionString: any = client.session.save();
    const encryptedSession = encrypt(newSessionString);

    user.telegram = {
      phone,
      session_id: encryptedSession,
    };

    const userData = await getUserDataFromTelegram(newSessionString);
    user.telegram.telegramData = {
      username: userData.username,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phone: userData.phone,
    };

    await user.save();

    return {
      message:
        "Login initiated successfully. Please enter the code sent to your Telegram app.",
      telegramUser: user,
    };
  }

  return { message: "User already logged in." };
};

export const submitOtp = async (
  payload: CodeSubmissionRequest
): Promise<{ message: string }> => {
  const { phone, code } = payload;

  if (!phone || !code) {
    throw new Error("Phone number and OTP code are required");
  }

  const resolver = getCodeResolver(phone);
  if (!resolver) {
    throw new Error("Login not initiated for this phone number");
  }

  try {
    resolver(code);
    removeCodeResolver(phone);
    return { message: "Code submitted successfully. Login in progress." };
  } catch (err) {
    throw new Error("Failed to submit code");
  }
};

export const sendTask = async (payload: TaskRequest) => {
  const { userId, task } = payload;

  try {
    const { sessionString } = await findUserAndSession(userId);
    const client = await createClient(sessionString);

    await sendTaskMessage(client,  task);
    return {
      message: "Task sent successfully",
    };
  } catch (error: any) {
    throw new Error(`Failed to send task: ${error.message}`);
  }
};

export const logout = async (
  payload: LogoutRequest
): Promise<{ message: string }> => {
  const { phone } = payload;
  try {
    const user = await LoginModel.findOne({ "telegram.phone": phone });
    if (!user) {
      throw new Error("User not found");
    }

    const encryptedSessionString = user.telegram?.session_id;
    if (!encryptedSessionString) {
      throw new Error("User is not logged in on Telegram");
    }

    const sessionString = decrypt(encryptedSessionString);
    const client = await createClient(sessionString);
    await telegramLogout(client);

    if (user.telegram) {
      user.telegram.session_id = "";
      user.telegram.telegramData = undefined;
    }
    await user.save();
    return { message: "Logged out successfully" };
  } catch (error) {
    console.error("Error during logout:", error);
    throw new Error("Error logging out");
  }
};

export const getTelegramByUserId = async (payload: ILogin) => {
  const { userId } = payload;
  const telegrams = await LoginModel.findOne({ userId });
  if (!telegrams) {
    throw new Error("Telegram not found");
  }
  return telegrams;
};

export const validateAndClearSession = async (payload: { userId: string }) => {
  const { userId } = payload;

  try {
    const user = await LoginModel.findOne({ userId });
    if (!user) {
      throw new Error("User not found");
    }
    let sessionString = "";
    try {
      sessionString = decrypt(user.telegram?.session_id ?? "");
    } catch (error) {
      if (user.telegram) {
        user.telegram.session_id = "";
        user.telegram.telegramData = undefined;
        await user.save();
      }
      throw new Error(
        "Session decryption failed. The session might be tampered or unavailable."
      );
    }
    const isValid = await validateTelegramSession(sessionString);
    if (!isValid && user.telegram) {
      user.telegram.session_id = "";
      user.telegram.telegramData = undefined;
      await user.save();
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    } else {
      throw new Error("An unknown error occurred.");
    }
  }
};
