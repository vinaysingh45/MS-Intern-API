export interface ILogin {
  _id?: string;
  userId?: string | IUserId;
  google?: any;
  telegram?: {
    phone?: string;
    session_id?: string | null | void;
    telegramData?: {
      username?: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
    };
  };
}
export interface IUserId {
  _id: string;
  internshipDetails: {
    spaceId?: string;
    spreadId?: string;
  }
}
export interface CodeSubmissionRequest {
  phone: string;
  code: string;
}
export interface TaskRequest {
  userId: any;
  phone: string;
  task: string;
}
export interface LogoutRequest {
  phone: string;
}

export interface IGoogleLogin {
  userId: string;
  code?: string;
  messageText?: string;
}