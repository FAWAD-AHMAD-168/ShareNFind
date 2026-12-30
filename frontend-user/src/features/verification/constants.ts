const ACADEMIC_DEPARTMENTS = [
  "Education",
  "English",
  "Islamic Studies",
  "Botany",
  "Chemistry",
  "Geography",
  "Mathematics",
  "Physics",
  "Psychology",
  "Physical Education and Sports Sciences",
  "Statistics",
  "Zoology",
  "Centre for Media and Communication Studies",
  "Centre for Languages and Translation Studies",
  "Sociology",
  "Computer Science",
  "Management Sciences",
  "Economics",
  "Electrical Engineering",
  "Chemical Engineering",
  "School of Law",
  "Institute of Hotel and Restaurant Management",
  "Design",
  "History & Pak Studies",
  "Biochemistry & Biotechnology",
  "Commerce",
  "Information Technology",
  "Environmental Sciences",
  "Political Science & International Relations",
  "Mechanical Engineering",
  "Architecture",
  "Fine Arts",
  "Software Engineering",
];

const NON_ACADEMIC_DEPARTMENTS = [
  "Administration Office",
  "Registrar Office",
  "Examinations",
  "Library",
  "IT Services",
  "Transport",
  "Security",
  "Hostels",
  "Other Office",
];

const toOptions = (values: string[]) => values.map((value) => ({ label: value, value }));

export const STUDENT_DEPARTMENT_OPTIONS = toOptions(ACADEMIC_DEPARTMENTS);
export const EMPLOYEE_DEPARTMENT_OPTIONS = toOptions([...ACADEMIC_DEPARTMENTS, ...NON_ACADEMIC_DEPARTMENTS]);
export const PROGRAM_OPTIONS = toOptions(["BS", "MS", "MPhil", "PhD"]);
export const SEMESTER_OPTIONS = toOptions(["1", "2", "3", "4", "5", "6", "7", "8"]);

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_IMAGE_SIZE_MB = 4;
