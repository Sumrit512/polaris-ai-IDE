export type QuestionType =
  | "select"
  | "text"
  | "calendar"
  | "multi-select"
  | "budget-range";

export type AssistantQuestion = {
  id: string;
  text: string;
  type: QuestionType;

  options?: string[];

  dynamicOptionsFrom?: string;
  optionsMapFrom?: string;
  optionsMap?: Record<string, string[]>;

  allowOtherText?: boolean;

  mode?: "year" | "month-year";
};

export const assistantQuestions: AssistantQuestion[] = [
  {
    id: "highestEducation",
    text: "What is your highest level of education?",
    type: "select",
    options: ["High School", "Diploma", "Bachelor", "Master"],
  },

  {
    id: "major",
    text: "What was your main stream or major?",
    type: "select",
    dynamicOptionsFrom: "highestEducation",
    optionsMap: {
      "High School": ["Science", "Commerce", "Arts", "Other"],
      Diploma: ["Computer Engineering", "Mechanical", "Electrical", "Civil", "Other"],
      Bachelor: ["Computer Science", "IT", "Mechanical", "Electrical", "Business", "Other"],
      Master: ["Computer Science", "Data Science", "MBA", "Finance", "Other"],
    },
    allowOtherText: true,
  },

  {
    id: "completionYear",
    text: "When did you complete your highest education?",
    type: "calendar",
    mode: "year",
  },

  {
    id: "targetDegree",
    text: "Which degree are you planning to pursue?",
    type: "select",
    options: ["Bachelor", "Master", "PhD"],
  },

  {
    id: "fieldOfStudy",
    text: "Which field are you targeting?",
    type: "select",
    optionsMapFrom: "targetDegree",
    optionsMap: {
      Bachelor: ["Engineering", "Business", "Arts", "Science"],
      Master: ["Computer Science", "Data Science", "MBA", "Finance"],
      PhD: ["Computer Science", "Management", "Sciences"],
    },
  },

  {
    id: "plannedStart",
    text: "When are you planning to start your studies?",
    type: "calendar",
    mode: "month-year",
  },

  {
    id: "preferredCountries",
    text: "Which countries are you interested in?",
    type: "multi-select",
  },

 {
  id: "budgetRange",
  text: "What is your approximate budget range (in INR)?",
  type: "budget-range",
}
,

  {
    id: "fundingType",
    text: "How will you fund your education?",
    type: "select",
    options: ["Self funded", "Loan", "Scholarship"],
  },

  {
    id: "ieltsStatus",
    text: "What is your IELTS status?",
    type: "select",
    options: ["Not started", "Booked", "Completed"],
  },

  {
    id: "greStatus",
    text: "What is your GRE status?",
    type: "select",
    options: ["Not started", "Booked", "Completed", "Not required"],
  },

  {
    id: "sopStatus",
    text: "Have you started working on your SOP?",
    type: "select",
    options: ["Not started", "In progress", "Completed"],
  },
];
