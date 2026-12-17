import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { Api } from "telegram";
import { TELEGRAM_CONFIG } from "../config/telegramConfig";

const codeStore: Record<string, (code: string) => void> = {};

export async function createClient(
  sessionString: string = ""
): Promise<TelegramClient> {
  const client = new TelegramClient(
    new StringSession(sessionString),
    TELEGRAM_CONFIG.apiId,
    TELEGRAM_CONFIG.apiHash,
    TELEGRAM_CONFIG.connectionOptions
  );
  await client.connect();
  return client;
}

export function storeCodeResolver(
  phone: string,
  resolver: (code: string) => void
): void {
  codeStore[phone] = resolver;
}

export function getCodeResolver(
  phone: string
): ((code: string) => void) | undefined {
  return codeStore[phone];
}

export function removeCodeResolver(phone: string): void {
  delete codeStore[phone];
}
export async function sendTaskMessage(
  client: TelegramClient,
  task: string
) {
  const groupId = String(process.env.TELEGRAM_GROUP_ID);
  try {
    await client.sendMessage(groupId, {
      message: `${task}`,
    });
  } catch (error: any) {
    if (error.code === 401 && error.errorMessage === "AUTH_KEY_UNREGISTERED") {
      throw new Error("Session expired. Please re-login.");
    } else if (error.code === 403) {
      throw new Error(
        "You are not a member of the Telegram group. Please join the group."
      );
    }
    throw new Error(`Error while sending task: ${error.message || error}`);
  }
}

export async function logout(client: TelegramClient): Promise<void> {
  await client.invoke(new Api.auth.LogOut());
}
export const validateTelegramSession = async (
  sessionString: string
): Promise<boolean> => {
  try {
    const client = new TelegramClient(
      new StringSession(sessionString),
      TELEGRAM_CONFIG.apiId,
      TELEGRAM_CONFIG.apiHash,
      TELEGRAM_CONFIG.connectionOptions
    );
    await client.connect();

    // Attempt to get basic user info to check if the session is valid
    const user = await client.getMe();
    if (!user) {
      throw new Error("Failed to retrieve user info. Session may be invalid.");
    }

    return true;
  } catch (error) {
    console.error("Session validation failed:", error);
    return false;
  }
};
