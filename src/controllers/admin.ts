import AuthModel from "../models/auth";
import { ProgressReportModel } from "../models/progressReport";

export const getMentorList = async () => {
  const mentors = await AuthModel.find({ admin: true })
    .select("fullName email")
    .lean();


  return { message: "Successfully fetched MentorList", data: mentors };
};

export const getInternsByMentorId = async (payload: { mentorId: string }) => {
  const { mentorId } = payload;

  const interns = await AuthModel.find({
    "internshipDetails.mentor": mentorId,
  }).sort({ createdAt: -1 });

  if (!interns || interns.length === 0) {
    return { message: "No interns found for this mentor" };
  }

  return { message: "Successfully fetched InternList", data: interns };
};

export const getInternReport = async (payload: { internId: string }) => {
  const { internId } = payload;

  const report = await ProgressReportModel.find({ userId: internId });

  if (!report || report.length === 0) {
    return { data: [] };
  }

  return { message: "Successfully fetched InternReport", data: report };
};

export const changeMentor = async (payload: { oldMentorId: string, newMentorId: string }) => {
  const { oldMentorId, newMentorId } = payload;
  const result = await AuthModel.updateMany(
    { "internshipDetails.mentor": oldMentorId },
    { $set: { "internshipDetails.mentor": newMentorId } }
  );
  if (result.matchedCount === 0) {
    return {
      message: "No interns found with the old mentor ID."
    };
  }


  return { message: "Successfully change Mentor", data: result };
}
export const changeStatus = async (payload: { internId: string }) => {
    const { internId } = payload;

    const user = await AuthModel.findOne({ _id: internId });
    if (!user) {
        throw new Error('Intern Does not exist');
    }

    const updatedUser =await AuthModel.findOneAndUpdate({ _id: internId }, {
        $set: { status: !user.status },
    },
        { new: true })
    if(!updatedUser){
        return { message: "Problem in State change"};
    }
   
   return { message: "Successfully State is changed"};
};