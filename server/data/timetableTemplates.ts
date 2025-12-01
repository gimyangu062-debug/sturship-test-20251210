export interface TimetableSlot {
  period: string;
  startTime: string;
  endTime: string;
  isLunch?: boolean;
}

export interface TimetableTemplate {
  schoolLevel: string;
  classDuration: number;
  slots: TimetableSlot[];
  days: number[];
}

export const middleSchoolTemplate: TimetableTemplate = {
  schoolLevel: "middle",
  classDuration: 45,
  days: [1, 2, 3, 4, 5],
  slots: [
    { period: "1교시", startTime: "09:00", endTime: "09:45" },
    { period: "2교시", startTime: "09:55", endTime: "10:40" },
    { period: "3교시", startTime: "10:50", endTime: "11:35" },
    { period: "4교시", startTime: "11:45", endTime: "12:30" },
    { period: "점심", startTime: "12:30", endTime: "13:20", isLunch: true },
    { period: "5교시", startTime: "13:20", endTime: "14:05" },
    { period: "6교시", startTime: "14:15", endTime: "15:00" },
    { period: "7교시", startTime: "15:10", endTime: "15:55" },
  ],
};

export const highSchoolTemplate: TimetableTemplate = {
  schoolLevel: "high",
  classDuration: 50,
  days: [1, 2, 3, 4, 5],
  slots: [
    { period: "0교시", startTime: "08:00", endTime: "08:50" },
    { period: "1교시", startTime: "09:00", endTime: "09:50" },
    { period: "2교시", startTime: "10:00", endTime: "10:50" },
    { period: "3교시", startTime: "11:00", endTime: "11:50" },
    { period: "점심", startTime: "11:50", endTime: "12:40", isLunch: true },
    { period: "4교시", startTime: "12:40", endTime: "13:30" },
    { period: "5교시", startTime: "13:40", endTime: "14:30" },
    { period: "6교시", startTime: "14:40", endTime: "15:30" },
    { period: "7교시", startTime: "15:40", endTime: "16:30" },
    { period: "8교시", startTime: "16:40", endTime: "17:30" },
  ],
};

export const elementarySchoolTemplate: TimetableTemplate = {
  schoolLevel: "elementary",
  classDuration: 40,
  days: [1, 2, 3, 4, 5],
  slots: [
    { period: "1교시", startTime: "09:00", endTime: "09:40" },
    { period: "2교시", startTime: "09:50", endTime: "10:30" },
    { period: "3교시", startTime: "10:40", endTime: "11:20" },
    { period: "4교시", startTime: "11:30", endTime: "12:10" },
    { period: "점심", startTime: "12:10", endTime: "13:00", isLunch: true },
    { period: "5교시", startTime: "13:00", endTime: "13:40" },
    { period: "6교시", startTime: "13:50", endTime: "14:30" },
  ],
};

export function getTimetableTemplate(schoolLevel: string): TimetableTemplate {
  switch (schoolLevel) {
    case "elementary":
      return elementarySchoolTemplate;
    case "middle":
      return middleSchoolTemplate;
    case "high":
    default:
      return highSchoolTemplate;
  }
}

export const dayNames = ["월", "화", "수", "목", "금"] as const;
export type DayName = typeof dayNames[number];
