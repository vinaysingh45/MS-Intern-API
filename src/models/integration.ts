import mongoose, { Schema } from "mongoose";
import { ILogin } from "../types/ILogin";

const loginSchema: Schema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "auth", required: true },
    google: {
      type: Schema.Types.Mixed,
    },
    telegram: {
      phone: {
        type: Schema.Types.String,
      },
      session_id: {
        type: Schema.Types.String,
      },
      telegramData: {
        type: Schema.Types.Mixed,
        default: null,
      },
    },
  },
  { timestamps: true }
);

export const LoginModel = mongoose.model<ILogin>("integration", loginSchema);
