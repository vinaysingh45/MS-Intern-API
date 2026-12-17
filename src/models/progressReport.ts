import mongoose, { Schema } from "mongoose";
import { IProgressReport } from '../types/IReport';

const ProgressReportSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "auth",
        required: true,
      },
  studentName: {
    type: String,
  },
  companyName: {
    type: String,
  },
  enrollmentNo: {
    type: String,
    required: true,
  },
  projectTitle: {
    type: String,
  },
  course: {
    type: String,
  },
  division: {
    type: String,
  },
  mentorFullName: {
    type: String,
  },
  mentorId: {
    type: String,
  },
  status: {
    type: String,
    enum: ["pending", "in preview", "approved", "rejected"],
    default: "pending",
  },
  duration: {
    from: {
      type: String,
    },
    to: {
      type: String,
  },
},
  tasks: [
    {
      taskDescription: {
        type: String,
      },
      assignedDate: {
        type: String,
      },
      expectedCompletionDate: {
        type: String,
      },
      actualCompletionDate: {
        type: String,
      },
    },
  ],
  selfEvaluation: {
    regularity: {
      type: Number,
    },
    punctuality: {
      type: String,
    },
    discipline: {
      type: String,
    },
    learningAbility: {
      type: String,
    },
    implementationAbility: {
      type: String,
    },
  },
  externalGuideRemarks: {
    type: [String],
  },
 
}, { timestamps: true });

export const ProgressReportModel = mongoose.model<IProgressReport>("ProgressReport", ProgressReportSchema);
