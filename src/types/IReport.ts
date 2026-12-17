export interface IProgressReport {
    reportId?: string;
    userId: string;
    taskId?: string;
    studentName?: string;
    companyName?: string;
    enrollmentNo?: string;
    projectTitle?: string;
    course?: string;
    division?: string;
    mentorFullName?: string;
    mentorId?: string;
    status?: string;
    duration?: {
        from: string;
        to: string;
    };
    tasks: Task[];
    selfEvaluation?: SelfEvaluation;
    externalGuideRemarks?: string[];
}
export interface Task {
    id?: string;
    _id: string;
    taskDescription: string;
    assignedDate: string;
    expectedCompletionDate: string;
    actualCompletionDate: string;
}

export interface SelfEvaluation {
    regularity?: number;
    punctuality?: string;
    discipline?: string;
    learningAbility?: string;
    implementationAbility?: string;
}