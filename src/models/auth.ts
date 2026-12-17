import mongoose, { Schema } from "mongoose";
import { IAuth } from "../types/IAuth";

const AuthSchema: Schema = new Schema(
  {
    email: { type: Schema.Types.String, required: true },
    password: { type: Schema.Types.Mixed, required: true },
    fullName: { type: Schema.Types.String },
    status: { type: Schema.Types.Boolean, default: true },
    internsDetails: {
      stream: { type: Schema.Types.String },
      phoneNumber: { type: Schema.Types.String },
      address: { type: Schema.Types.String },
      collegeName: { type: Schema.Types.String },
      githubURL: { type: Schema.Types.String },
      linkedinURL: { type: Schema.Types.String },
      duration: { type: Schema.Types.String },
      joiningDate: { type: Schema.Types.Date },
    },
    internshipDetails: {
      mentor: { type: Schema.Types.ObjectId, ref: "auth" },
      spaceId: { type: Schema.Types.String },
      spreadId: { type: Schema.Types.String },
    },
    admin: {
      type: Schema.Types.Boolean,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IAuth>("auth", AuthSchema, "auth");
