import mongoose, { Schema } from "mongoose";
import { IPolicy } from "../types/IHr";

const PolicySchema: Schema = new Schema({
  policyTitle: {
    type: String,
    required: true,
    trim: true,
  },
  policyDescription: {
    type: String,
    required: true,
    trim: true,
  },
  priority: {
    type: Number,
    required: true,
    default: 0,
  },
}, { timestamps: true }
);

PolicySchema.pre("save", async function (next) {
  if (this.isNew) {
    const lastPolicy = await mongoose.model("hrPolicy").findOne().sort({ priority: -1 });

    this.priority = lastPolicy ? lastPolicy.priority + 1 : 0;
  }
  next();
});

export const PolicyModel = mongoose.model<IPolicy>("hrPolicy", PolicySchema);
