export interface IAuth {
	email: string;
	password: string;
	fullName: string;
	status:boolean;
	internsDetails: {
		phoneNumber: string;
		address: string;
		joiningDate: Date;
		duration: string;
		stream: string;
		githubURL: string;
		linkedinURL: string;
		collegeName: string;
	};
	internshipDetails: {
		mentor: {
			mentorId: string;
			fullName: string;
			email: string;
		};
		spaceId: string;
		spreadId: string;
	};
	[key: string]: any;
}
