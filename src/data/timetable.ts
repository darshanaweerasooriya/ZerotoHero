// Edit this file to change the timetable shown on the site.
// These times are shown to a student after they register (for their own grade only).
// (Group links are NOT here – they live in the "Groups" tab of your Google Sheet.)

export interface Session {
  day: string;
  time: string;
  topic: string;
}

export interface GradeTimetable {
  grade: number;
  sessions: Session[];
}

export const timetable: GradeTimetable[] = [
  { grade: 9, sessions: [{ day: 'Sunday', time: '5:00 – 6:30 PM', topic: 'Basics' }] },
  { grade: 10, sessions: [{ day: 'Sunday', time: '5:00 – 6:30 PM', topic: 'Basics' }] },
  {
    grade: 11,
    sessions: [
      { day: 'Saturday', time: '2:30 – 4:30 PM', topic: 'Syllabus and theory' },
      { day: 'Sunday', time: '7:00 – 8:30 PM', topic: 'Past papers' },
    ],
  },
  { grade: 12, sessions: [{ day: 'Saturday', time: '5:00 – 7:00 PM', topic: 'Theory and practicals' }] },
  {
    grade: 13,
    sessions: [
      { day: 'Saturday', time: '7:30 – 9:00 PM', topic: 'Past paper discussion' },
      { day: 'Sunday', time: '2:30 – 4:30 PM', topic: 'Syllabus and notes' },
    ],
  },
];
