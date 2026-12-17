export interface sendTimelog {
    timelogId:string;
    userId:string;
    startTime:string;
    endTime:string;
    description:string;
    category: string;
    date:string;
    hours:string;
}
export interface IsendTimelog {
    userId:string;
    date:string;
}

export interface ITotalHours{
    userId:string;
    from:string;
}