import { PolicyModel } from "../models/hrPolicies";
import { parseError } from "../utils/helper";
import { IPolicy } from "../types/IHr";

export const createPolicy = async (payload: IPolicy) => {
  try {
    const { policyTitle, policyDescription, priority } = payload;
    const policy = await PolicyModel.create({ policyTitle, policyDescription, priority });
    return policy;
  } catch (error) {
    throw parseError(error);
  }
};

export const getPolicies = async () => {
  try {
    const policies = await PolicyModel.find().sort({ priority: 1 });
    return policies;
  } catch (error) {
    throw parseError(error);
  }
};

export const getPolicyById = async (payload: IPolicy) => {
  try {
    const policy = await PolicyModel.findById(payload.policyId);
    if (!policy) throw new Error("Policy not found");
    return policy;
  } catch (error) {
    throw parseError(error);
  }
};

export const updatePolicy = async (payload: IPolicy) => {
  try {
    const { policyTitle, policyDescription, policyId, priority } = payload;

    const policy = await PolicyModel.findByIdAndUpdate(policyId, { policyTitle, policyDescription, priority }, { new: true });
    if (!policy) throw new Error("Policy not found");
    return policy;
  } catch (error) {
    throw parseError(error);
  }
};

export const deletePolicy = async (payload: IPolicy) => {
  try {
    const policy = await PolicyModel.findByIdAndDelete(payload.policyId);
    if (!policy) throw new Error("Policy not found");
    return { message: "Policy deleted successfully" };
  } catch (error) {
    throw parseError(error);
  }
};

export const updatePoliciesOrder = async (payload: IPolicy[]) => {
  const bulkOperations = payload.map(({ policyId, priority }) => ({
    updateOne: {
      filter: { _id: policyId },
      update: { $set: { priority } },
    },
  }));

  if (bulkOperations.length > 0) {
    await PolicyModel.bulkWrite(bulkOperations);
  }

  const updatedPolicies = await PolicyModel.find().sort({ priority: 1 });

  return updatedPolicies;
};
