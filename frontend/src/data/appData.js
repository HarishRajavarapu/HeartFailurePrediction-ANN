import {
  Activity,
  BadgeCheck,
  BarChart3,
  Brain,
  Clock3,
  DatabaseZap,
  FileText,
  HeartPulse,
  History,
  LockKeyhole,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Zap,
} from "lucide-react";

export const featureCards = [
  {
    icon: HeartPulse,
    title: "Heart Disease Prediction",
    description:
      "Estimate cardiac risk from clinically relevant vitals and lifestyle indicators in seconds.",
  },
  {
    icon: Brain,
    title: "AI Analysis",
    description:
      "A no-database local scoring engine mirrors the final AI API contract for easy backend replacement.",
  },
  {
    icon: FileText,
    title: "Medical Report",
    description:
      "Each assessment creates a concise report with risk level, confidence, and care recommendations.",
  },
  {
    icon: History,
    title: "Prediction History",
    description:
      "Search, filter, paginate, and remove previous predictions directly from local browser storage.",
  },
  {
    icon: LockKeyhole,
    title: "Secure Authentication UI",
    description:
      "Production-ready auth screens are included while real JWT and database storage remain deferred.",
  },
  {
    icon: Zap,
    title: "Fast Results",
    description:
      "A responsive client-side workflow keeps demos fast without blocking on server infrastructure.",
  },
];

export const stats = [
  { icon: Activity, value: "98.2%", label: "Model target accuracy" },
  { icon: DatabaseZap, value: "10K+", label: "Prediction capacity" },
  { icon: ShieldCheck, value: "100%", label: "Local-first demo privacy" },
  { icon: Clock3, value: "24/7", label: "Availability ready" },
];

export const processSteps = [
  {
    icon: UserRound,
    title: "Patient Data",
    description:
      "Capture age, blood pressure, cholesterol, ECG, exercise response, and key cardiac markers.",
  },
  {
    icon: Brain,
    title: "AI Processing",
    description:
      "Normalize values and score the case through a backend-ready prediction contract.",
  },
  {
    icon: BarChart3,
    title: "ANN Prediction",
    description:
      "Return risk classification, probability, and confidence in a clinician-friendly format.",
  },
  {
    icon: FileText,
    title: "Prediction Report",
    description:
      "Summarize risk, trend context, and practical next steps for follow-up care.",
  },
];

export const testimonials = [
  {
    name: "Dr. Nisha Rao",
    role: "Cardiology Consultant",
    quote:
      "The interface gets the important cardiac markers in front of the user without turning the workflow into a spreadsheet.",
  },
  {
    name: "Aaron Patel",
    role: "Digital Health Founder",
    quote:
      "It feels like a real SaaS product: fast, calm, and credible enough to demo to a clinical operations team.",
  },
  {
    name: "Maya Thompson",
    role: "Care Program Lead",
    quote:
      "The local-first workflow is perfect for early validation before connecting protected data systems.",
  },
];

export const faqs = [
  {
    question: "Is this connected to a database?",
    answer:
      "Not yet. Auth state, profile details, and predictions are stored in browser localStorage so the product is usable while database work is deferred.",
  },
  {
    question: "Can the prediction API be added later?",
    answer:
      "Yes. The prediction form already uses a clean result shape: risk, probability, confidence, and recommendation.",
  },
  {
    question: "Is this a medical diagnosis?",
    answer:
      "No. It is a clinical decision-support style demo and should be reviewed by qualified healthcare professionals.",
  },
  {
    question: "Does it work on mobile?",
    answer:
      "Yes. The landing page, dashboard, forms, profile, and tables are responsive for mobile, tablet, and desktop.",
  },
];

export const predictionFields = [
  { name: "age", label: "Age", type: "number", min: 18, max: 100, defaultValue: 54 },
  {
    name: "gender",
    label: "Gender",
    type: "select",
    defaultValue: "male",
    options: [
      { value: "male", label: "Male" },
      { value: "female", label: "Female" },
      { value: "other", label: "Other" },
    ],
  },
  {
    name: "chestPain",
    label: "Chest Pain",
    type: "select",
    defaultValue: "typical",
    options: [
      { value: "typical", label: "Typical angina" },
      { value: "atypical", label: "Atypical angina" },
      { value: "non-anginal", label: "Non-anginal pain" },
      { value: "asymptomatic", label: "Asymptomatic" },
    ],
  },
  { name: "restingBp", label: "Resting BP", type: "number", min: 80, max: 220, defaultValue: 132 },
  { name: "cholesterol", label: "Cholesterol", type: "number", min: 100, max: 650, defaultValue: 218 },
  {
    name: "fastingBloodSugar",
    label: "Fasting Blood Sugar",
    type: "select",
    defaultValue: "false",
    options: [
      { value: "false", label: "Below 120 mg/dL" },
      { value: "true", label: "Above 120 mg/dL" },
    ],
  },
  {
    name: "ecg",
    label: "ECG",
    type: "select",
    defaultValue: "normal",
    options: [
      { value: "normal", label: "Normal" },
      { value: "st-t", label: "ST-T abnormality" },
      { value: "hypertrophy", label: "LV hypertrophy" },
    ],
  },
  { name: "maxHeartRate", label: "Max Heart Rate", type: "number", min: 60, max: 220, defaultValue: 154 },
  {
    name: "exerciseAngina",
    label: "Exercise Angina",
    type: "select",
    defaultValue: "false",
    options: [
      { value: "false", label: "No" },
      { value: "true", label: "Yes" },
    ],
  },
  { name: "oldPeak", label: "Old Peak", type: "number", min: 0, max: 7, step: 0.1, defaultValue: 1.1 },
  {
    name: "slope",
    label: "Slope",
    type: "select",
    defaultValue: "flat",
    options: [
      { value: "upsloping", label: "Upsloping" },
      { value: "flat", label: "Flat" },
      { value: "downsloping", label: "Downsloping" },
    ],
  },
  { name: "majorVessels", label: "Major Vessels", type: "number", min: 0, max: 4, defaultValue: 0 },
  {
    name: "thalassemia",
    label: "Thalassemia",
    type: "select",
    defaultValue: "normal",
    options: [
      { value: "normal", label: "Normal" },
      { value: "fixed", label: "Fixed defect" },
      { value: "reversible", label: "Reversible defect" },
    ],
  },
];

export const seedPredictions = [
  {
    id: "seed-1",
    patientName: "Aarav Mehta",
    createdAt: "2026-07-19T09:20:00.000Z",
    risk: "Low Risk",
    probability: 18,
    confidence: 91,
    recommendation: "Maintain routine exercise, balanced diet, and annual cardiac screening.",
  },
  {
    id: "seed-2",
    patientName: "Priya Kapoor",
    createdAt: "2026-07-21T14:35:00.000Z",
    risk: "Medium Risk",
    probability: 54,
    confidence: 86,
    recommendation: "Schedule a clinical review and monitor blood pressure and lipid markers.",
  },
  {
    id: "seed-3",
    patientName: "Michael Chen",
    createdAt: "2026-07-22T07:12:00.000Z",
    risk: "High Risk",
    probability: 79,
    confidence: 89,
    recommendation: "Seek prompt cardiology consultation and evaluate urgent diagnostic testing.",
  },
];

export const navLinks = [
  { name: "Home", href: "/" },
  { name: "Features", href: "/#features" },
  { name: "How AI Works", href: "/#process" },
  { name: "Prediction", href: "/prediction" },
  { name: "About", href: "/#about" },
  { name: "Contact", href: "/#contact" },
];

export const dashboardLinks = [
  { name: "Dashboard", href: "/dashboard", icon: BadgeCheck },
  { name: "Prediction", href: "/prediction", icon: Stethoscope },
  { name: "History", href: "/history", icon: History },
  { name: "Profile", href: "/profile", icon: UserRound },
];
