const fs = require('fs');
const path = require('path');

let idCounter = 1;
const genId = (prefix) => `${prefix}_${idCounter++}`;

// Advanced, multi-step templates for 5 industries
const templates = [];

// -------------------------------------------------------------------------
// 1. Sales & Marketing
// -------------------------------------------------------------------------

// Comprehensive Lead Gen
templates.push({
  id: "tpl-sales-lead-gen-adv",
  name: "Enterprise Lead Generation",
  category: "Sales & Marketing",
  description: "A highly detailed, multi-step lead generation form designed to qualify high-value prospects, capture their budget, and schedule a demo.",
  settings: { buttonText: "Request Demo", successMessage: "We've received your request! A specialist will contact you shortly." },
  fields: [
    // Step 1: Personal Info
    { id: genId('f'), type: "heading", label: "Step 1: Your Information", step: 1 },
    { id: genId('f'), type: "name", label: "Full Name", required: true, width: "full", step: 1 },
    { id: genId('f'), type: "email", label: "Work Email", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "phone", label: "Direct Phone Number", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "text", label: "Job Title", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "text", label: "Company Name", required: true, width: "half", step: 1 },
    // Step 2: Qualification
    { id: genId('f'), type: "heading", label: "Step 2: Company Needs", step: 2 },
    { id: genId('f'), type: "dropdown", label: "Company Size", options: ["1-50 employees", "51-200 employees", "201-1000 employees", "1000+ employees"], required: true, width: "half", step: 2 },
    { id: genId('f'), type: "dropdown", label: "Industry", options: ["Technology", "Healthcare", "Finance", "Retail", "Manufacturing", "Other"], required: true, width: "half", step: 2 },
    { id: genId('f'), type: "multi_select", label: "What challenges are you trying to solve?", options: ["Low Conversion Rates", "High Churn", "Inefficient Processes", "Lack of Data Insights", "Scaling Infrastructure"], required: true, width: "full", step: 2 },
    { id: genId('f'), type: "button_group", label: "Estimated Timeline to Implement", options: ["ASAP", "Within 3 Months", "3-6 Months", "Just exploring"], required: true, width: "full", step: 2 },
    { id: genId('f'), type: "dropdown", label: "Annual Budget Allocated", options: ["Under $10,000", "$10,000 - $50,000", "$50,000 - $100,000", "$100,000+"], required: true, width: "full", step: 2 },
    // Step 3: Scheduling
    { id: genId('f'), type: "heading", label: "Step 3: Schedule Demo", step: 3 },
    { id: genId('f'), type: "date", label: "Preferred Demo Date", required: true, width: "half", step: 3 },
    { id: genId('f'), type: "time", label: "Preferred Time", required: true, width: "half", step: 3 },
    { id: genId('f'), type: "textarea", label: "Specific topics you'd like to cover during the demo", required: false, width: "full", step: 3 }
  ]
});

// Advanced B2B Partnership Inquiry
templates.push({
  id: "tpl-sales-partner-adv",
  name: "B2B Partnership Inquiry",
  category: "Sales & Marketing",
  description: "A professional form to evaluate potential strategic partners, affiliates, or resellers. Captures business metrics and alignment.",
  settings: { buttonText: "Submit Inquiry", successMessage: "Thank you for your interest in partnering with us. Our business development team will review your application." },
  fields: [
    { id: genId('f'), type: "name", label: "Primary Contact Name", required: true, width: "half" },
    { id: genId('f'), type: "email", label: "Business Email", required: true, width: "half" },
    { id: genId('f'), type: "text", label: "Company Legal Name", required: true, width: "full" },
    { id: genId('f'), type: "url", label: "Company Website", required: true, width: "full" },
    { id: genId('f'), type: "address", label: "Headquarters Address", required: true, width: "full" },
    { id: genId('f'), type: "radio", label: "Partnership Type", options: ["Affiliate/Referral", "Reseller", "Technology Integration", "Strategic Alliance"], required: true, width: "full" },
    { id: genId('f'), type: "textarea", label: "Please describe how our companies mutually benefit from this partnership", required: true, width: "full" },
    { id: genId('f'), type: "slider", label: "Expected Number of Joint Customers (Year 1)", min: 0, max: 1000, stepSize: 50, required: true, width: "full" },
    { id: genId('f'), type: "file", label: "Upload Company Deck or Proposal (Optional)", required: false, width: "full" },
    { id: genId('f'), type: "checkbox", label: "I confirm that I am an authorized representative of the company.", required: true, width: "full" }
  ]
});

// -------------------------------------------------------------------------
// 2. HR & Recruiting
// -------------------------------------------------------------------------

// Comprehensive Job Application
templates.push({
  id: "tpl-hr-job-app-adv",
  name: "Detailed Employment Application",
  category: "HR & Recruiting",
  description: "A robust, multi-step job application form capturing personal details, extensive employment history, education, and portfolio materials.",
  settings: { buttonText: "Submit Application", successMessage: "Your application has been successfully submitted." },
  fields: [
    // Step 1
    { id: genId('f'), type: "heading", label: "1. Personal Details", step: 1 },
    { id: genId('f'), type: "name", label: "Full Name", required: true, width: "full", step: 1 },
    { id: genId('f'), type: "email", label: "Email Address", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "phone", label: "Phone Number", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "address", label: "Home Address", required: true, width: "full", step: 1 },
    { id: genId('f'), type: "url", label: "LinkedIn Profile URL", required: false, width: "half", step: 1 },
    { id: genId('f'), type: "url", label: "Personal Website / Portfolio", required: false, width: "half", step: 1 },
    // Step 2
    { id: genId('f'), type: "heading", label: "2. Position & Qualifications", step: 2 },
    { id: genId('f'), type: "dropdown", label: "Position Applied For", options: ["Software Engineer", "Product Manager", "UX Designer", "Marketing Specialist", "Sales Representative", "Other"], required: true, width: "full", step: 2 },
    { id: genId('f'), type: "radio", label: "Employment Type Desired", options: ["Full-Time", "Part-Time", "Contract", "Internship"], required: true, width: "full", step: 2 },
    { id: genId('f'), type: "dropdown", label: "Highest Level of Education", options: ["High School", "Associate Degree", "Bachelor's Degree", "Master's Degree", "Doctorate"], required: true, width: "half", step: 2 },
    { id: genId('f'), type: "number", label: "Years of Relevant Experience", required: true, width: "half", step: 2 },
    { id: genId('f'), type: "multi_select", label: "Key Skills", options: ["JavaScript", "Python", "Project Management", "UI/UX Design", "Data Analysis", "Salesforce", "SEO", "Agile/Scrum"], required: false, width: "full", step: 2 },
    // Step 3
    { id: genId('f'), type: "heading", label: "3. Documents & Legal", step: 3 },
    { id: genId('f'), type: "file", label: "Upload Resume/CV (PDF preferred)", required: true, width: "full", step: 3 },
    { id: genId('f'), type: "file", label: "Upload Cover Letter (Optional)", required: false, width: "full", step: 3 },
    { id: genId('f'), type: "checkbox", label: "Are you legally authorized to work in the country you are applying in?", required: true, width: "full", step: 3 },
    { id: genId('f'), type: "checkbox", label: "Will you now or in the future require sponsorship for an employment visa?", required: true, width: "full", step: 3 },
    { id: genId('f'), type: "signature", label: "Applicant Signature", required: true, width: "full", step: 3 }
  ]
});

// Employee Performance Review
templates.push({
  id: "tpl-hr-perf-review-adv",
  name: "360-Degree Performance Review",
  category: "HR & Recruiting",
  description: "An in-depth performance evaluation form utilizing rating scales, sliders, and open-ended feedback for managers and peers.",
  settings: { buttonText: "Submit Evaluation", successMessage: "Thank you for submitting your evaluation." },
  fields: [
    { id: genId('f'), type: "heading", label: "Review Details", step: 1 },
    { id: genId('f'), type: "text", label: "Employee Name (Being Reviewed)", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "text", label: "Reviewer Name", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "dropdown", label: "Relationship to Employee", options: ["Direct Manager", "Peer/Colleague", "Direct Report", "Self-Evaluation"], required: true, width: "full", step: 1 },
    
    { id: genId('f'), type: "heading", label: "Core Competencies", step: 2 },
    { id: genId('f'), type: "slider", label: "Quality of Work (1-10)", min: 1, max: 10, stepSize: 1, required: true, width: "half", step: 2 },
    { id: genId('f'), type: "slider", label: "Communication Skills (1-10)", min: 1, max: 10, stepSize: 1, required: true, width: "half", step: 2 },
    { id: genId('f'), type: "slider", label: "Teamwork & Collaboration (1-10)", min: 1, max: 10, stepSize: 1, required: true, width: "half", step: 2 },
    { id: genId('f'), type: "slider", label: "Initiative & Problem Solving (1-10)", min: 1, max: 10, stepSize: 1, required: true, width: "half", step: 2 },
    
    { id: genId('f'), type: "heading", label: "Qualitative Feedback", step: 3 },
    { id: genId('f'), type: "textarea", label: "What are the employee's greatest strengths?", required: true, width: "full", step: 3 },
    { id: genId('f'), type: "textarea", label: "What are the areas for improvement?", required: true, width: "full", step: 3 },
    { id: genId('f'), type: "rating", label: "Overall Performance Rating", starCount: 5, required: true, width: "full", step: 3 }
  ]
});

// -------------------------------------------------------------------------
// 3. Events & Registration
// -------------------------------------------------------------------------

// Mega Conference Registration
templates.push({
  id: "tpl-event-conf-adv",
  name: "Mega Conference Registration",
  category: "Events & Registration",
  description: "A complete end-to-end registration flow for a multi-day conference. Includes attendee details, ticket selection, session choices, and dietary constraints.",
  settings: { buttonText: "Complete Registration", successMessage: "You are registered! Your tickets and itinerary will be emailed to you." },
  fields: [
    // Step 1: Attendee Info
    { id: genId('f'), type: "heading", label: "Attendee Information", step: 1 },
    { id: genId('f'), type: "name", label: "Full Name", required: true, width: "full", step: 1 },
    { id: genId('f'), type: "email", label: "Email Address", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "phone", label: "Phone Number", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "text", label: "Company", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "text", label: "Job Title", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "address", label: "Billing Address", required: true, width: "full", step: 1 },
    // Step 2: Tickets & Preferences
    { id: genId('f'), type: "heading", label: "Ticket Selection", step: 2 },
    { id: genId('f'), type: "radio", label: "Pass Type", options: ["1-Day Pass ($299)", "Full Conference Pass ($799)", "VIP All-Access Pass ($1,299)"], required: true, width: "full", step: 2 },
    { id: genId('f'), type: "multi_select", label: "Which breakout sessions are you interested in?", options: ["Future of AI", "Marketing Trends 2027", "Scaling Remote Teams", "Cybersecurity Basics", "Venture Capital Q&A"], required: false, width: "full", step: 2 },
    { id: genId('f'), type: "dropdown", label: "Dietary Requirements", options: ["None", "Vegetarian", "Vegan", "Gluten-Free", "Halal", "Kosher", "Nut Allergy"], required: true, width: "full", step: 2 },
    { id: genId('f'), type: "textarea", label: "Special Accessibility Needs", required: false, width: "full", step: 2 },
    // Step 3: Terms
    { id: genId('f'), type: "heading", label: "Terms & Conditions", step: 3 },
    { id: genId('f'), type: "checkbox", label: "I agree to the Event Code of Conduct", required: true, width: "full", step: 3 },
    { id: genId('f'), type: "checkbox", label: "I consent to receiving event updates via SMS", required: false, width: "full", step: 3 },
    { id: genId('f'), type: "signature", label: "Digital Signature", required: true, width: "full", step: 3 }
  ]
});

// -------------------------------------------------------------------------
// 4. Customer Support
// -------------------------------------------------------------------------

// Technical Support Escalation
templates.push({
  id: "tpl-support-tech-adv",
  name: "Technical Support Escalation",
  category: "Customer Support",
  description: "An advanced support form for technical issues. Collects detailed diagnostics, device information, and file uploads for logs/screenshots.",
  settings: { buttonText: "Open Ticket", successMessage: "Your support ticket has been opened. Our technical team is investigating." },
  fields: [
    { id: genId('f'), type: "heading", label: "Account Information", step: 1 },
    { id: genId('f'), type: "email", label: "Account Email Address", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "text", label: "Customer/Account ID", required: true, width: "half", step: 1 },
    
    { id: genId('f'), type: "heading", label: "System Information", step: 2 },
    { id: genId('f'), type: "dropdown", label: "Operating System", options: ["Windows 11", "Windows 10", "macOS", "Linux", "iOS", "Android"], required: true, width: "half", step: 2 },
    { id: genId('f'), type: "text", label: "Software Version", required: true, width: "half", step: 2 },
    { id: genId('f'), type: "dropdown", label: "Severity Level", options: ["Low (General Question)", "Medium (Feature not working)", "High (System crash/Data loss)", "Critical (Complete Outage)"], required: true, width: "full", step: 2 },
    
    { id: genId('f'), type: "heading", label: "Issue Details", step: 3 },
    { id: genId('f'), type: "text", label: "Issue Summary", required: true, width: "full", step: 3 },
    { id: genId('f'), type: "textarea", label: "Steps to Reproduce (Please be specific)", required: true, width: "full", step: 3 },
    { id: genId('f'), type: "textarea", label: "Expected vs. Actual Behavior", required: true, width: "full", step: 3 },
    { id: genId('f'), type: "file", label: "Upload Screenshots or Log Files", required: false, width: "full", step: 3 }
  ]
});

// -------------------------------------------------------------------------
// 5. Healthcare & Wellness
// -------------------------------------------------------------------------

// Advanced Patient Intake
templates.push({
  id: "tpl-health-intake-adv",
  name: "Comprehensive Patient Intake",
  category: "Healthcare & Wellness",
  description: "A HIPAA-style comprehensive patient intake form capturing medical history, emergency contacts, insurance info, and consent.",
  settings: { buttonText: "Submit Intake Form", successMessage: "Thank you. Your records have been securely submitted to our clinic." },
  fields: [
    // Step 1
    { id: genId('f'), type: "heading", label: "Patient Demographics", step: 1 },
    { id: genId('f'), type: "name", label: "Patient Name", required: true, width: "full", step: 1 },
    { id: genId('f'), type: "date", label: "Date of Birth", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "dropdown", label: "Sex at Birth", options: ["Male", "Female", "Other", "Prefer not to say"], required: true, width: "half", step: 1 },
    { id: genId('f'), type: "address", label: "Residential Address", required: true, width: "full", step: 1 },
    { id: genId('f'), type: "phone", label: "Primary Phone Number", required: true, width: "half", step: 1 },
    { id: genId('f'), type: "email", label: "Email Address", required: true, width: "half", step: 1 },
    // Step 2
    { id: genId('f'), type: "heading", label: "Insurance & Emergency", step: 2 },
    { id: genId('f'), type: "text", label: "Primary Insurance Provider", required: true, width: "half", step: 2 },
    { id: genId('f'), type: "text", label: "Policy / Member ID", required: true, width: "half", step: 2 },
    { id: genId('f'), type: "text", label: "Emergency Contact Name", required: true, width: "half", step: 2 },
    { id: genId('f'), type: "phone", label: "Emergency Contact Phone", required: true, width: "half", step: 2 },
    // Step 3
    { id: genId('f'), type: "heading", label: "Medical History", step: 3 },
    { id: genId('f'), type: "multi_select", label: "Do you have a history of any of the following?", options: ["Diabetes", "Hypertension", "Heart Disease", "Asthma", "Cancer", "Thyroid Disorders", "None"], required: true, width: "full", step: 3 },
    { id: genId('f'), type: "textarea", label: "Please list any known allergies (Food, Drug, or Environmental)", required: true, width: "full", step: 3 },
    { id: genId('f'), type: "textarea", label: "Please list all current medications and supplements", required: true, width: "full", step: 3 },
    // Step 4
    { id: genId('f'), type: "heading", label: "Consent & Signature", step: 4 },
    { id: genId('f'), type: "checkbox", label: "I authorize the release of my medical records for treatment purposes.", required: true, width: "full", step: 4 },
    { id: genId('f'), type: "checkbox", label: "I acknowledge receipt of the Notice of Privacy Practices.", required: true, width: "full", step: 4 },
    { id: genId('f'), type: "signature", label: "Patient (or Guardian) Signature", required: true, width: "full", step: 4 }
  ]
});


// -------------------------------------------------------------------------
// Fill the rest up to 50 with highly detailed variations
// -------------------------------------------------------------------------

const industryPool = [
  { cat: "Sales & Marketing", names: ["B2B SaaS Inquiry", "Enterprise Vendor Assessment", "Comprehensive Customer Satisfaction", "Market Research Survey", "Ad Campaign Feedback", "Software RFP Submission", "Client Project Brief"] },
  { cat: "HR & Recruiting", names: ["Background Check Authorization", "New Hire Benefits Enrollment", "Annual Employee Engagement", "Managerial Review Form", "Freelancer Onboarding", "Diversity & Inclusion Survey", "Workplace Incident Report"] },
  { cat: "Events & Registration", names: ["Exhibitor Booth Application", "Speaker Call for Papers", "Gala Dinner RSVP", "Corporate Retreat Preferences", "Trade Show Lead Capture", "Virtual Summit Registration", "Post-Event Feedback Survey"] },
  { cat: "Customer Support", names: ["Warranty Claim Submission", "Hardware Repair Request", "Service Level Agreement (SLA) Upgrade", "Data Subject Access Request (GDPR)", "Software Bug Triage", "Customer Churn Exit Survey", "VIP Concierge Request"] },
  { cat: "Healthcare & Wellness", names: ["Dental History Questionnaire", "Telehealth Pre-Screening", "Physical Therapy Assessment", "Mental Health Intake", "Clinical Trial Application", "Vaccination Consent Form", "Dietary Habit Tracker"] }
];

function generateDetailedGeneric(category, name) {
  const isMulti = Math.random() > 0.3; // 70% chance of being multi-step
  const fields = [];
  
  if (isMulti) {
    fields.push(
      { id: genId('f'), type: "heading", label: "Section 1: Basic Information", step: 1 },
      { id: genId('f'), type: "name", label: "Primary Name", required: true, width: "full", step: 1 },
      { id: genId('f'), type: "email", label: "Contact Email", required: true, width: "half", step: 1 },
      { id: genId('f'), type: "phone", label: "Contact Phone", required: true, width: "half", step: 1 },
      
      { id: genId('f'), type: "heading", label: "Section 2: Details & Specifics", step: 2 },
      { id: genId('f'), type: "dropdown", label: "Priority Level", options: ["Standard", "Urgent", "Critical"], required: true, width: "half", step: 2 },
      { id: genId('f'), type: "date", label: "Relevant Date", required: true, width: "half", step: 2 },
      { id: genId('f'), type: "textarea", label: "Detailed Description or Requirements", required: true, width: "full", step: 2 },
      { id: genId('f'), type: "multi_select", label: "Applicable Categories", options: ["Option Alpha", "Option Beta", "Option Gamma", "Option Delta"], required: false, width: "full", step: 2 },
      
      { id: genId('f'), type: "heading", label: "Section 3: Attachments & Review", step: 3 },
      { id: genId('f'), type: "file", label: "Supporting Documentation (Upload)", required: false, width: "full", step: 3 },
      { id: genId('f'), type: "rating", label: "How would you rate the urgency?", starCount: 5, required: false, width: "half", step: 3 },
      { id: genId('f'), type: "slider", label: "Budget/Impact Scale (0-100)", min: 0, max: 100, stepSize: 10, required: false, width: "half", step: 3 },
      { id: genId('f'), type: "checkbox", label: "I agree to the processing of this data.", required: true, width: "full", step: 3 },
      { id: genId('f'), type: "signature", label: "Authorization Signature", required: true, width: "full", step: 3 }
    );
  } else {
    fields.push(
      { id: genId('f'), type: "name", label: "Full Name", required: true, width: "full" },
      { id: genId('f'), type: "email", label: "Email Address", required: true, width: "half" },
      { id: genId('f'), type: "phone", label: "Phone Number", required: true, width: "half" },
      { id: genId('f'), type: "address", label: "Full Address", required: false, width: "full" },
      { id: genId('f'), type: "dropdown", label: "Select an Option", options: ["Option A", "Option B", "Option C"], required: true, width: "full" },
      { id: genId('f'), type: "multi_select", label: "Select Multiple Features", options: ["Feature 1", "Feature 2", "Feature 3", "Feature 4"], required: false, width: "full" },
      { id: genId('f'), type: "textarea", label: "Additional Context", required: true, width: "full" },
      { id: genId('f'), type: "file", label: "Upload Relevant Files", required: false, width: "full" },
      { id: genId('f'), type: "checkbox", label: "Terms and Conditions Agreement", required: true, width: "full" }
    );
  }

  return {
    id: `tpl-gen-${idCounter++}`,
    name: name,
    category: category,
    description: `A highly detailed, comprehensive ${name.toLowerCase()} template.`,
    fields: fields,
    settings: { buttonText: "Submit Document", successMessage: "Your submission has been recorded securely." }
  };
}

let poolIdx = 0;
while (templates.length < 50) {
  const pool = industryPool[poolIdx % industryPool.length];
  const nameSuffix = Math.floor(templates.length / 5);
  let name = pool.names[Math.floor(Math.random() * pool.names.length)];
  if (nameSuffix > 0) name += ` ${nameSuffix + 1}`;
  
  templates.push(generateDetailedGeneric(pool.cat, name));
  poolIdx++;
}

// Slice to exactly 50
const finalTemplates = templates.slice(0, 50);

const fileContent = `export type Template = {
  id: string;
  name: string;
  category: string;
  description: string;
  fields: any[];
  settings: any;
};

export const TEMPLATES: Template[] = ${JSON.stringify(finalTemplates, null, 2)};
`;

const dir = path.join(__dirname, '../src/data');
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
}

fs.writeFileSync(path.join(dir, 'templates.ts'), fileContent, 'utf-8');
console.log('Advanced Templates generated successfully!');
