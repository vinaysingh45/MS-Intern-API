export const TELEGRAM_CONFIG = {
  apiId:Number(process.env.TELEGRAM_API_ID),
  apiHash:String(process.env.TELEGRAM_API_HASH),
  connectionOptions: {
    connectionRetries: 5,
    requestTimeout: 10000,
  },
};
