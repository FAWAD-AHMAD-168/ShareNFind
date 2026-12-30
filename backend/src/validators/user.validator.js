import { body } from "express-validator";

const NAME = /^[\p{L} .'-]+$/u; // letters in any language, spaces, . ' -
const PK_MOBILE = /^(\+92|0)3\d{9}$/; // 03001234567 or +923001234567
const UNIVERSITY_ID = /^[A-Z0-9/-]+$/; // e.g. 21011519-001

// Students and academic employees (teachers, lab staff, department clerks)
export const ACADEMIC_DEPARTMENTS = [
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

// Employees only
export const NON_ACADEMIC_DEPARTMENTS = [
  "Administration Office", // includes the treasurer's office
  "Registrar Office",
  "Examinations",
  "Library",
  "IT Services",
  "Transport",
  "Security",
  "Hostels",
  "Other Office",
];

export const ALL_DEPARTMENTS = [...ACADEMIC_DEPARTMENTS, ...NON_ACADEMIC_DEPARTMENTS];

export const PROGRAMS = ["BS", "MS", "MPhil", "PhD"];

const text = (field, label, { min = 2, max = 100 } = {}) =>
  body(field)
    .optional()
    .isString()
    .withMessage(`${label} must be text`)
    .bail()
    .trim()
    .isLength({ min, max })
    .withMessage(`${label} must be ${min} to ${max} characters`);

// Allows a field only for the given affiliation ("STUDENT" or "EMPLOYEE").
// Needs req.user, so run auth middleware first.
const onlyFor =
  (affiliation, label) =>
  (_value, { req }) => {
    if (req.user?.affiliation !== affiliation) {
      throw new Error(`${label} is only for ${affiliation.toLowerCase()} accounts`);
    }
    return true;
  };

export const updateProfileValidator = [
  text("fullName", "Full name")
    .bail()
    .matches(NAME)
    .withMessage("Full name can only contain letters, spaces, dots, apostrophes and hyphens"),

  // Employees can choose any department, students only academic ones
  text("department", "Department")
    .bail()
    .isIn(ALL_DEPARTMENTS)
    .withMessage("Please choose a valid department")
    .bail()
    .custom((value, { req }) => req.user?.affiliation === "EMPLOYEE" || ACADEMIC_DEPARTMENTS.includes(value))
    .withMessage("Students must choose an academic department"),

  text("universityIdNumber", "University ID number", { min: 3, max: 30 })
    .bail()
    .toUpperCase()
    .matches(UNIVERSITY_ID)
    .withMessage("University ID number can only contain letters, numbers, - and /"),

  // Student fields
  text("program", "Program")
    .bail()
    .isIn(PROGRAMS)
    .withMessage("Please choose a valid program")
    .bail()
    .custom(onlyFor("STUDENT", "Program")),

  body("semester")
    .optional()
    .isInt({ min: 1, max: 8 })
    .withMessage("Semester must be a number from 1 to 8")
    .bail()
    .toInt()
    .custom(onlyFor("STUDENT", "Semester")),

  // Employee field
  text("designation", "Designation").bail().custom(onlyFor("EMPLOYEE", "Designation")),

  // Optional fields
  body("phone")
    .optional()
    .isString()
    .withMessage("Phone must be text")
    .bail()
    .customSanitizer((value) => value.replace(/[\s-]/g, ""))
    .custom((value) => value === "" || PK_MOBILE.test(value))
    .withMessage("Enter a valid mobile number, e.g. 03001234567"),

  body("bio")
    .optional()
    .isString()
    .withMessage("Bio must be text")
    .bail()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Bio can be at most 300 characters"),
];
