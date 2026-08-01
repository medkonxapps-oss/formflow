// ─── Built-in Form Templates ──────────────────────────────────────────────────
// No DB needed — these are hardcoded and always available.
// Each template has a unique id, metadata, and a `fields` array
// that mirrors the FormField shape used in the builder.

export type TemplateField = {
  id: string
  type: string
  label: string
  placeholder?: string
  required?: boolean
  width?: "full" | "half"
  options?: string[]
  step?: number
  [key: string]: any
}

export type Template = {
  id: string
  name: string
  description: string
  category: string
  icon: string          // emoji icon
  fieldCount: number
  fields: TemplateField[]
  plan: "free" | "paid" // "free" = available on all plans
  tags?: string[]
  [key: string]: any
}

// ─── Category definitions ─────────────────────────────────────────────────────

export const TEMPLATE_CATEGORIES = [
  { id: "all",         label: "All Templates",    emoji: "FolderArchive" },
  { id: "contact",     label: "Contact & Leads",  emoji: "Mail" },
  { id: "survey",      label: "Surveys",          emoji: "BarChart2" },
  { id: "event",       label: "Events",           emoji: "Ticket" },
  { id: "job",         label: "Jobs & HR",        emoji: "Briefcase" },
  { id: "order",       label: "Orders",           emoji: "ShoppingCart" },
  { id: "feedback",    label: "Feedback",         emoji: "Star" },
  { id: "healthcare",  label: "Healthcare",       emoji: "Activity" },
]

// ─── Templates ────────────────────────────────────────────────────────────────

export const TEMPLATES: Template[] = [
  {
    "id": "contact-us",
    "name": "Contact Us",
    "description": "Simple contact form for your website visitors to get in touch.",
    "category": "contact",
    "icon": "Mail",
    "plan": "free",
    "tags": [
      "basic",
      "popular"
    ],
    "fieldCount": 4,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "Full Name",
        "placeholder": "John Doe",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f2",
        "type": "email",
        "label": "Email Address",
        "placeholder": "john@example.com",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f3",
        "type": "text",
        "label": "Subject",
        "placeholder": "How can we help?",
        "required": false,
        "width": "full",
        "step": 1
      },
      {
        "id": "f4",
        "type": "textarea",
        "label": "Message",
        "placeholder": "Write your message here...",
        "required": true,
        "width": "full",
        "step": 1
      }
    ]
  },
  {
    "id": "lead-gen",
    "name": "Lead Generation",
    "description": "Capture warm leads with name, email, phone, and company info.",
    "category": "contact",
    "icon": "Target",
    "plan": "free",
    "tags": [
      "popular",
      "marketing"
    ],
    "fieldCount": 6,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "First Name",
        "placeholder": "First name",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f2",
        "type": "text",
        "label": "Last Name",
        "placeholder": "Last name",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f3",
        "type": "email",
        "label": "Work Email",
        "placeholder": "you@company.com",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f4",
        "type": "phone",
        "label": "Phone Number",
        "placeholder": "+1 (555) 000-0000",
        "required": false,
        "width": "half",
        "step": 1
      },
      {
        "id": "f5",
        "type": "text",
        "label": "Company Name",
        "placeholder": "Your company",
        "required": false,
        "width": "half",
        "step": 1
      },
      {
        "id": "f6",
        "type": "dropdown",
        "label": "Company Size",
        "required": false,
        "width": "full",
        "step": 1,
        "options": [
          "1–10",
          "11–50",
          "51–200",
          "201–1000",
          "1000+"
        ]
      }
    ]
  },
  {
    "id": "newsletter",
    "name": "Newsletter Signup",
    "description": "Minimal signup form to grow your email list.",
    "category": "contact",
    "icon": "Mail",
    "plan": "free",
    "tags": [
      "marketing"
    ],
    "fieldCount": 2,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "Your Name",
        "placeholder": "Jane Smith",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f2",
        "type": "email",
        "label": "Email Address",
        "placeholder": "jane@email.com",
        "required": true,
        "width": "half",
        "step": 1
      }
    ]
  },
  {
    "id": "website-feedback",
    "name": "Website Feedback",
    "description": "Get quick feedback on your website's design and usability.",
    "category": "feedback",
    "icon": "Globe",
    "plan": "free",
    "tags": [
      "ux"
    ],
    "fieldCount": 5,
    "fields": [
      {
        "id": "f1",
        "type": "rating",
        "label": "How would you rate your experience?",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f2",
        "type": "radio",
        "label": "Did you find what you were looking for?",
        "required": true,
        "width": "full",
        "step": 1,
        "options": [
          "Yes, easily",
          "Yes, but it took a while",
          "Partially",
          "No"
        ]
      },
      {
        "id": "f3",
        "type": "textarea",
        "label": "What did you come here for?",
        "placeholder": "Tell us your goal...",
        "required": false,
        "width": "full",
        "step": 1
      },
      {
        "id": "f4",
        "type": "textarea",
        "label": "What would make this site better?",
        "placeholder": "Your suggestions...",
        "required": false,
        "width": "full",
        "step": 1
      },
      {
        "id": "f5",
        "type": "email",
        "label": "Email (optional)",
        "placeholder": "you@email.com",
        "required": false,
        "width": "full",
        "step": 1
      }
    ]
  },
  {
    "id": "patient-intake",
    "name": "Patient Intake Form",
    "description": "Collect new patient information before their first appointment.",
    "category": "healthcare",
    "icon": "Activity",
    "plan": "free",
    "tags": [
      "medical"
    ],
    "fieldCount": 8,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "Full Name",
        "placeholder": "As on insurance card",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f2",
        "type": "date",
        "label": "Date of Birth",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f3",
        "type": "radio",
        "label": "Gender",
        "required": false,
        "width": "full",
        "step": 1,
        "options": [
          "Male",
          "Female",
          "Non-binary",
          "Prefer not to say"
        ]
      },
      {
        "id": "f4",
        "type": "phone",
        "label": "Phone Number",
        "placeholder": "+1 (555) 000-0000",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f5",
        "type": "email",
        "label": "Email Address",
        "placeholder": "you@email.com",
        "required": false,
        "width": "half",
        "step": 1
      },
      {
        "id": "f6",
        "type": "textarea",
        "label": "Reason for Visit",
        "placeholder": "Describe your symptoms or reason for appointment",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f7",
        "type": "textarea",
        "label": "Current Medications",
        "placeholder": "List any medications you're currently taking",
        "required": false,
        "width": "full",
        "step": 1
      },
      {
        "id": "f8",
        "type": "textarea",
        "label": "Known Allergies",
        "placeholder": "Food, drug, or environmental allergies",
        "required": false,
        "width": "full",
        "step": 1
      }
    ]
  },
  {
    "id": "tpl-sales-lead-gen-adv",
    "name": "Enterprise Lead Generation",
    "category": "all",
    "description": "A highly detailed, multi-step lead generation form designed to qualify high-value prospects, capture their budget, and schedule a demo.",
    "settings": {
      "buttonText": "Request Demo",
      "successMessage": "We've received your request! A specialist will contact you shortly."
    },
    "fields": [
      {
        "id": "f_1",
        "type": "heading",
        "label": "Step 1: Your Information",
        "step": 1
      },
      {
        "id": "f_2",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_3",
        "type": "email",
        "label": "Work Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_4",
        "type": "phone",
        "label": "Direct Phone Number",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_5",
        "type": "text",
        "label": "Job Title",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_6",
        "type": "text",
        "label": "Company Name",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_7",
        "type": "heading",
        "label": "Step 2: Company Needs",
        "step": 2
      },
      {
        "id": "f_8",
        "type": "dropdown",
        "label": "Company Size",
        "options": [
          "1-50 employees",
          "51-200 employees",
          "201-1000 employees",
          "1000+ employees"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_9",
        "type": "dropdown",
        "label": "Industry",
        "options": [
          "Technology",
          "Healthcare",
          "Finance",
          "Retail",
          "Manufacturing",
          "Other"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_10",
        "type": "multi_select",
        "label": "What challenges are you trying to solve?",
        "options": [
          "Low Conversion Rates",
          "High Churn",
          "Inefficient Processes",
          "Lack of Data Insights",
          "Scaling Infrastructure"
        ],
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_11",
        "type": "button_group",
        "label": "Estimated Timeline to Implement",
        "options": [
          "ASAP",
          "Within 3 Months",
          "3-6 Months",
          "Just exploring"
        ],
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_12",
        "type": "dropdown",
        "label": "Annual Budget Allocated",
        "options": [
          "Under $10,000",
          "$10,000 - $50,000",
          "$50,000 - $100,000",
          "$100,000+"
        ],
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_13",
        "type": "heading",
        "label": "Step 3: Schedule Demo",
        "step": 3
      },
      {
        "id": "f_14",
        "type": "date",
        "label": "Preferred Demo Date",
        "required": true,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_15",
        "type": "time",
        "label": "Preferred Time",
        "required": true,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_16",
        "type": "textarea",
        "label": "Specific topics you'd like to cover during the demo",
        "required": false,
        "width": "full",
        "step": 3
      }
    ],
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 16
  },
  {
    "id": "customer-satisfaction",
    "name": "Customer Satisfaction Survey",
    "description": "NPS + CSAT survey to measure customer happiness.",
    "category": "survey",
    "icon": "Smile",
    "plan": "paid",
    "tags": [
      "popular",
      "nps"
    ],
    "fieldCount": 6,
    "fields": [
      {
        "id": "f1",
        "type": "rating",
        "label": "Overall satisfaction (1–5 stars)",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f2",
        "type": "dropdown",
        "label": "How did you hear about us?",
        "required": false,
        "width": "full",
        "step": 1,
        "options": [
          "Google Search",
          "Social Media",
          "Friend / Referral",
          "Advertisement",
          "Other"
        ]
      },
      {
        "id": "f3",
        "type": "radio",
        "label": "Would you recommend us to a friend?",
        "required": true,
        "width": "full",
        "step": 1,
        "options": [
          "Definitely yes",
          "Probably yes",
          "Not sure",
          "Probably not",
          "Definitely not"
        ]
      },
      {
        "id": "f4",
        "type": "textarea",
        "label": "What did you like most?",
        "placeholder": "Tell us what worked well...",
        "required": false,
        "width": "full",
        "step": 1
      },
      {
        "id": "f5",
        "type": "textarea",
        "label": "What could we improve?",
        "placeholder": "Any suggestions are welcome...",
        "required": false,
        "width": "full",
        "step": 1
      },
      {
        "id": "f6",
        "type": "email",
        "label": "Email (optional, for follow-up)",
        "placeholder": "you@email.com",
        "required": false,
        "width": "full",
        "step": 1
      }
    ]
  },
  {
    "id": "product-feedback",
    "name": "Product Feedback",
    "description": "Collect detailed feedback on specific product features.",
    "category": "survey",
    "icon": "Microscope",
    "plan": "paid",
    "tags": [
      "product"
    ],
    "fieldCount": 5,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "Which product did you use?",
        "placeholder": "Product name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f2",
        "type": "rating",
        "label": "Rate the product (1–5)",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f3",
        "type": "multi_select",
        "label": "What features did you use?",
        "required": false,
        "width": "full",
        "step": 1,
        "options": [
          "Dashboard",
          "Reports",
          "Integrations",
          "Mobile App",
          "API",
          "Support"
        ]
      },
      {
        "id": "f4",
        "type": "textarea",
        "label": "What feature is missing?",
        "placeholder": "Describe your ideal feature...",
        "required": false,
        "width": "full",
        "step": 1
      },
      {
        "id": "f5",
        "type": "radio",
        "label": "How often do you use this product?",
        "required": true,
        "width": "full",
        "step": 1,
        "options": [
          "Daily",
          "Weekly",
          "Monthly",
          "Rarely"
        ]
      }
    ]
  },
  {
    "id": "event-registration",
    "name": "Event Registration",
    "description": "Register attendees for workshops, webinars, or conferences.",
    "category": "event",
    "icon": "Ticket",
    "plan": "paid",
    "tags": [
      "popular",
      "event"
    ],
    "fieldCount": 7,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "Full Name",
        "placeholder": "Your full name",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f2",
        "type": "email",
        "label": "Email Address",
        "placeholder": "you@email.com",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f3",
        "type": "phone",
        "label": "Phone Number",
        "placeholder": "+1 (555) 000-0000",
        "required": false,
        "width": "half",
        "step": 1
      },
      {
        "id": "f4",
        "type": "text",
        "label": "Organization",
        "placeholder": "Your company / school",
        "required": false,
        "width": "half",
        "step": 1
      },
      {
        "id": "f5",
        "type": "dropdown",
        "label": "Which session?",
        "required": true,
        "width": "full",
        "step": 1,
        "options": [
          "Morning (9 AM – 12 PM)",
          "Afternoon (1 PM – 4 PM)",
          "Evening (5 PM – 8 PM)",
          "Full Day"
        ]
      },
      {
        "id": "f6",
        "type": "dropdown",
        "label": "Dietary requirements",
        "required": false,
        "width": "full",
        "step": 1,
        "options": [
          "No restriction",
          "Vegetarian",
          "Vegan",
          "Gluten-free",
          "Halal",
          "Kosher"
        ]
      },
      {
        "id": "f7",
        "type": "textarea",
        "label": "Questions / special requirements",
        "placeholder": "Anything we should know?",
        "required": false,
        "width": "full",
        "step": 1
      }
    ]
  },
  {
    "id": "rsvp",
    "name": "RSVP Form",
    "description": "Quick RSVP for parties, dinners, and private events.",
    "category": "event",
    "icon": "GlassWater",
    "plan": "paid",
    "tags": [
      "event"
    ],
    "fieldCount": 4,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "Your Name",
        "placeholder": "Full name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f2",
        "type": "email",
        "label": "Email Address",
        "placeholder": "you@email.com",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f3",
        "type": "radio",
        "label": "Will you attend?",
        "required": true,
        "width": "full",
        "step": 1,
        "options": [
          "Yes, I'll be there!",
          "No, I can't make it",
          "Maybe"
        ]
      },
      {
        "id": "f4",
        "type": "number",
        "label": "Number of guests",
        "placeholder": "0",
        "required": false,
        "width": "half",
        "step": 1
      }
    ]
  },
  {
    "id": "job-application",
    "name": "Job Application",
    "description": "Collect resumes and application info for open positions.",
    "category": "job",
    "icon": "Briefcase",
    "plan": "paid",
    "tags": [
      "hr",
      "popular"
    ],
    "fieldCount": 8,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "Full Name",
        "placeholder": "Your full name",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f2",
        "type": "email",
        "label": "Email Address",
        "placeholder": "you@email.com",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f3",
        "type": "phone",
        "label": "Phone Number",
        "placeholder": "+1 (555) 000-0000",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f4",
        "type": "text",
        "label": "LinkedIn Profile",
        "placeholder": "linkedin.com/in/yourname",
        "required": false,
        "width": "half",
        "step": 1
      },
      {
        "id": "f5",
        "type": "dropdown",
        "label": "Position Applied For",
        "required": true,
        "width": "full",
        "step": 1,
        "options": [
          "Software Engineer",
          "Product Manager",
          "Designer",
          "Marketing",
          "Sales",
          "Operations",
          "Other"
        ]
      },
      {
        "id": "f6",
        "type": "dropdown",
        "label": "Years of Experience",
        "required": true,
        "width": "half",
        "step": 1,
        "options": [
          "0–1 years",
          "1–3 years",
          "3–5 years",
          "5–10 years",
          "10+ years"
        ]
      },
      {
        "id": "f7",
        "type": "dropdown",
        "label": "Notice Period",
        "required": false,
        "width": "half",
        "step": 1,
        "options": [
          "Immediately",
          "2 weeks",
          "1 month",
          "2 months",
          "3 months"
        ]
      },
      {
        "id": "f8",
        "type": "textarea",
        "label": "Cover Letter",
        "placeholder": "Tell us why you're the perfect fit...",
        "required": false,
        "width": "full",
        "step": 1
      }
    ]
  },
  {
    "id": "tpl-sales-partner-adv",
    "name": "B2B Partnership Inquiry",
    "category": "all",
    "description": "A professional form to evaluate potential strategic partners, affiliates, or resellers. Captures business metrics and alignment.",
    "settings": {
      "buttonText": "Submit Inquiry",
      "successMessage": "Thank you for your interest in partnering with us. Our business development team will review your application."
    },
    "fields": [
      {
        "id": "f_17",
        "type": "name",
        "label": "Primary Contact Name",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_18",
        "type": "email",
        "label": "Business Email",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_19",
        "type": "text",
        "label": "Company Legal Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_20",
        "type": "url",
        "label": "Company Website",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_21",
        "type": "address",
        "label": "Headquarters Address",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_22",
        "type": "radio",
        "label": "Partnership Type",
        "options": [
          "Affiliate/Referral",
          "Reseller",
          "Technology Integration",
          "Strategic Alliance"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_23",
        "type": "textarea",
        "label": "Please describe how our companies mutually benefit from this partnership",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_24",
        "type": "slider",
        "label": "Expected Number of Joint Customers (Year 1)",
        "min": 0,
        "max": 1000,
        "stepSize": 50,
        "required": true,
        "width": "full"
      },
      {
        "id": "f_25",
        "type": "file",
        "label": "Upload Company Deck or Proposal (Optional)",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_26",
        "type": "checkbox",
        "label": "I confirm that I am an authorized representative of the company.",
        "required": true,
        "width": "full"
      }
    ],
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 10
  },
  {
    "id": "tpl-hr-job-app-adv",
    "name": "Detailed Employment Application",
    "category": "all",
    "description": "A robust, multi-step job application form capturing personal details, extensive employment history, education, and portfolio materials.",
    "settings": {
      "buttonText": "Submit Application",
      "successMessage": "Your application has been successfully submitted."
    },
    "fields": [
      {
        "id": "f_27",
        "type": "heading",
        "label": "1. Personal Details",
        "step": 1
      },
      {
        "id": "f_28",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_29",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_30",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_31",
        "type": "address",
        "label": "Home Address",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_32",
        "type": "url",
        "label": "LinkedIn Profile URL",
        "required": false,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_33",
        "type": "url",
        "label": "Personal Website / Portfolio",
        "required": false,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_34",
        "type": "heading",
        "label": "2. Position & Qualifications",
        "step": 2
      },
      {
        "id": "f_35",
        "type": "dropdown",
        "label": "Position Applied For",
        "options": [
          "Software Engineer",
          "Product Manager",
          "UX Designer",
          "Marketing Specialist",
          "Sales Representative",
          "Other"
        ],
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_36",
        "type": "radio",
        "label": "Employment Type Desired",
        "options": [
          "Full-Time",
          "Part-Time",
          "Contract",
          "Internship"
        ],
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_37",
        "type": "dropdown",
        "label": "Highest Level of Education",
        "options": [
          "High School",
          "Associate Degree",
          "Bachelor's Degree",
          "Master's Degree",
          "Doctorate"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_38",
        "type": "number",
        "label": "Years of Relevant Experience",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_39",
        "type": "multi_select",
        "label": "Key Skills",
        "options": [
          "JavaScript",
          "Python",
          "Project Management",
          "UI/UX Design",
          "Data Analysis",
          "Salesforce",
          "SEO",
          "Agile/Scrum"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_40",
        "type": "heading",
        "label": "3. Documents & Legal",
        "step": 3
      },
      {
        "id": "f_41",
        "type": "file",
        "label": "Upload Resume/CV (PDF preferred)",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_42",
        "type": "file",
        "label": "Upload Cover Letter (Optional)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_43",
        "type": "checkbox",
        "label": "Are you legally authorized to work in the country you are applying in?",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_44",
        "type": "checkbox",
        "label": "Will you now or in the future require sponsorship for an employment visa?",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_45",
        "type": "signature",
        "label": "Applicant Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 19
  },
  {
    "id": "tpl-hr-perf-review-adv",
    "name": "360-Degree Performance Review",
    "category": "all",
    "description": "An in-depth performance evaluation form utilizing rating scales, sliders, and open-ended feedback for managers and peers.",
    "settings": {
      "buttonText": "Submit Evaluation",
      "successMessage": "Thank you for submitting your evaluation."
    },
    "fields": [
      {
        "id": "f_46",
        "type": "heading",
        "label": "Review Details",
        "step": 1
      },
      {
        "id": "f_47",
        "type": "text",
        "label": "Employee Name (Being Reviewed)",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_48",
        "type": "text",
        "label": "Reviewer Name",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_49",
        "type": "dropdown",
        "label": "Relationship to Employee",
        "options": [
          "Direct Manager",
          "Peer/Colleague",
          "Direct Report",
          "Self-Evaluation"
        ],
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_50",
        "type": "heading",
        "label": "Core Competencies",
        "step": 2
      },
      {
        "id": "f_51",
        "type": "slider",
        "label": "Quality of Work (1-10)",
        "min": 1,
        "max": 10,
        "stepSize": 1,
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_52",
        "type": "slider",
        "label": "Communication Skills (1-10)",
        "min": 1,
        "max": 10,
        "stepSize": 1,
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_53",
        "type": "slider",
        "label": "Teamwork & Collaboration (1-10)",
        "min": 1,
        "max": 10,
        "stepSize": 1,
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_54",
        "type": "slider",
        "label": "Initiative & Problem Solving (1-10)",
        "min": 1,
        "max": 10,
        "stepSize": 1,
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_55",
        "type": "heading",
        "label": "Qualitative Feedback",
        "step": 3
      },
      {
        "id": "f_56",
        "type": "textarea",
        "label": "What are the employee's greatest strengths?",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_57",
        "type": "textarea",
        "label": "What are the areas for improvement?",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_58",
        "type": "rating",
        "label": "Overall Performance Rating",
        "starCount": 5,
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 13
  },
  {
    "id": "tpl-event-conf-adv",
    "name": "Mega Conference Registration",
    "category": "all",
    "description": "A complete end-to-end registration flow for a multi-day conference. Includes attendee details, ticket selection, session choices, and dietary constraints.",
    "settings": {
      "buttonText": "Complete Registration",
      "successMessage": "You are registered! Your tickets and itinerary will be emailed to you."
    },
    "fields": [
      {
        "id": "f_59",
        "type": "heading",
        "label": "Attendee Information",
        "step": 1
      },
      {
        "id": "f_60",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_61",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_62",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_63",
        "type": "text",
        "label": "Company",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_64",
        "type": "text",
        "label": "Job Title",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_65",
        "type": "address",
        "label": "Billing Address",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_66",
        "type": "heading",
        "label": "Ticket Selection",
        "step": 2
      },
      {
        "id": "f_67",
        "type": "radio",
        "label": "Pass Type",
        "options": [
          "1-Day Pass ($299)",
          "Full Conference Pass ($799)",
          "VIP All-Access Pass ($1,299)"
        ],
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_68",
        "type": "multi_select",
        "label": "Which breakout sessions are you interested in?",
        "options": [
          "Future of AI",
          "Marketing Trends 2027",
          "Scaling Remote Teams",
          "Cybersecurity Basics",
          "Venture Capital Q&A"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_69",
        "type": "dropdown",
        "label": "Dietary Requirements",
        "options": [
          "None",
          "Vegetarian",
          "Vegan",
          "Gluten-Free",
          "Halal",
          "Kosher",
          "Nut Allergy"
        ],
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_70",
        "type": "textarea",
        "label": "Special Accessibility Needs",
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_71",
        "type": "heading",
        "label": "Terms & Conditions",
        "step": 3
      },
      {
        "id": "f_72",
        "type": "checkbox",
        "label": "I agree to the Event Code of Conduct",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_73",
        "type": "checkbox",
        "label": "I consent to receiving event updates via SMS",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_74",
        "type": "signature",
        "label": "Digital Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 16
  },
  {
    "id": "tpl-support-tech-adv",
    "name": "Technical Support Escalation",
    "category": "all",
    "description": "An advanced support form for technical issues. Collects detailed diagnostics, device information, and file uploads for logs/screenshots.",
    "settings": {
      "buttonText": "Open Ticket",
      "successMessage": "Your support ticket has been opened. Our technical team is investigating."
    },
    "fields": [
      {
        "id": "f_75",
        "type": "heading",
        "label": "Account Information",
        "step": 1
      },
      {
        "id": "f_76",
        "type": "email",
        "label": "Account Email Address",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_77",
        "type": "text",
        "label": "Customer/Account ID",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_78",
        "type": "heading",
        "label": "System Information",
        "step": 2
      },
      {
        "id": "f_79",
        "type": "dropdown",
        "label": "Operating System",
        "options": [
          "Windows 11",
          "Windows 10",
          "macOS",
          "Linux",
          "iOS",
          "Android"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_80",
        "type": "text",
        "label": "Software Version",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_81",
        "type": "dropdown",
        "label": "Severity Level",
        "options": [
          "Low (General Question)",
          "Medium (Feature not working)",
          "High (System crash/Data loss)",
          "Critical (Complete Outage)"
        ],
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_82",
        "type": "heading",
        "label": "Issue Details",
        "step": 3
      },
      {
        "id": "f_83",
        "type": "text",
        "label": "Issue Summary",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_84",
        "type": "textarea",
        "label": "Steps to Reproduce (Please be specific)",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_85",
        "type": "textarea",
        "label": "Expected vs. Actual Behavior",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_86",
        "type": "file",
        "label": "Upload Screenshots or Log Files",
        "required": false,
        "width": "full",
        "step": 3
      }
    ],
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 12
  },
  {
    "id": "tpl-health-intake-adv",
    "name": "Comprehensive Patient Intake",
    "category": "all",
    "description": "A HIPAA-style comprehensive patient intake form capturing medical history, emergency contacts, insurance info, and consent.",
    "settings": {
      "buttonText": "Submit Intake Form",
      "successMessage": "Thank you. Your records have been securely submitted to our clinic."
    },
    "fields": [
      {
        "id": "f_87",
        "type": "heading",
        "label": "Patient Demographics",
        "step": 1
      },
      {
        "id": "f_88",
        "type": "name",
        "label": "Patient Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_89",
        "type": "date",
        "label": "Date of Birth",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_90",
        "type": "dropdown",
        "label": "Sex at Birth",
        "options": [
          "Male",
          "Female",
          "Other",
          "Prefer not to say"
        ],
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_91",
        "type": "address",
        "label": "Residential Address",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_92",
        "type": "phone",
        "label": "Primary Phone Number",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_93",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_94",
        "type": "heading",
        "label": "Insurance & Emergency",
        "step": 2
      },
      {
        "id": "f_95",
        "type": "text",
        "label": "Primary Insurance Provider",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_96",
        "type": "text",
        "label": "Policy / Member ID",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_97",
        "type": "text",
        "label": "Emergency Contact Name",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_98",
        "type": "phone",
        "label": "Emergency Contact Phone",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_99",
        "type": "heading",
        "label": "Medical History",
        "step": 3
      },
      {
        "id": "f_100",
        "type": "multi_select",
        "label": "Do you have a history of any of the following?",
        "options": [
          "Diabetes",
          "Hypertension",
          "Heart Disease",
          "Asthma",
          "Cancer",
          "Thyroid Disorders",
          "None"
        ],
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_101",
        "type": "textarea",
        "label": "Please list any known allergies (Food, Drug, or Environmental)",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_102",
        "type": "textarea",
        "label": "Please list all current medications and supplements",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_103",
        "type": "heading",
        "label": "Consent & Signature",
        "step": 4
      },
      {
        "id": "f_104",
        "type": "checkbox",
        "label": "I authorize the release of my medical records for treatment purposes.",
        "required": true,
        "width": "full",
        "step": 4
      },
      {
        "id": "f_105",
        "type": "checkbox",
        "label": "I acknowledge receipt of the Notice of Privacy Practices.",
        "required": true,
        "width": "full",
        "step": 4
      },
      {
        "id": "f_106",
        "type": "signature",
        "label": "Patient (or Guardian) Signature",
        "required": true,
        "width": "full",
        "step": 4
      }
    ],
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 20
  },
  {
    "id": "tpl-gen-122",
    "name": "Client Project Brief 2",
    "category": "all",
    "description": "A highly detailed, comprehensive client project brief 2 template.",
    "fields": [
      {
        "id": "f_107",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_108",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_109",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_110",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_111",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_112",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_113",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_114",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_115",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_116",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_117",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_118",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_119",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_120",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_121",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-138",
    "name": "Freelancer Onboarding 2",
    "category": "all",
    "description": "A highly detailed, comprehensive freelancer onboarding 2 template.",
    "fields": [
      {
        "id": "f_123",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_124",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_125",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_126",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_127",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_128",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_129",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_130",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_131",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_132",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_133",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_134",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_135",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_136",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_137",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-154",
    "name": "Corporate Retreat Preferences 2",
    "category": "all",
    "description": "A highly detailed, comprehensive corporate retreat preferences 2 template.",
    "fields": [
      {
        "id": "f_139",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_140",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_141",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_142",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_143",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_144",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_145",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_146",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_147",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_148",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_149",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_150",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_151",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_152",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_153",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-164",
    "name": "Service Level Agreement (SLA) Upgrade 3",
    "category": "all",
    "description": "A highly detailed, comprehensive service level agreement (sla) upgrade 3 template.",
    "fields": [
      {
        "id": "f_155",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_156",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_157",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_158",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_159",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_160",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_161",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_162",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_163",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-180",
    "name": "Vaccination Consent Form 3",
    "category": "all",
    "description": "A highly detailed, comprehensive vaccination consent form 3 template.",
    "fields": [
      {
        "id": "f_165",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_166",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_167",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_168",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_169",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_170",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_171",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_172",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_173",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_174",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_175",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_176",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_177",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_178",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_179",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-190",
    "name": "Comprehensive Customer Satisfaction 3",
    "category": "all",
    "description": "A highly detailed, comprehensive comprehensive customer satisfaction 3 template.",
    "fields": [
      {
        "id": "f_181",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_182",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_183",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_184",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_185",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_186",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_187",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_188",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_189",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-206",
    "name": "Managerial Review Form 3",
    "category": "all",
    "description": "A highly detailed, comprehensive managerial review form 3 template.",
    "fields": [
      {
        "id": "f_191",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_192",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_193",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_194",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_195",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_196",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_197",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_198",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_199",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_200",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_201",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_202",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_203",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_204",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_205",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-222",
    "name": "Exhibitor Booth Application 3",
    "category": "all",
    "description": "A highly detailed, comprehensive exhibitor booth application 3 template.",
    "fields": [
      {
        "id": "f_207",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_208",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_209",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_210",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_211",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_212",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_213",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_214",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_215",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_216",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_217",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_218",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_219",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_220",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_221",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-238",
    "name": "Software Bug Triage 4",
    "category": "all",
    "description": "A highly detailed, comprehensive software bug triage 4 template.",
    "fields": [
      {
        "id": "f_223",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_224",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_225",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_226",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_227",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_228",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_229",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_230",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_231",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_232",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_233",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_234",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_235",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_236",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_237",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-254",
    "name": "Dental History Questionnaire 4",
    "category": "all",
    "description": "A highly detailed, comprehensive dental history questionnaire 4 template.",
    "fields": [
      {
        "id": "f_239",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_240",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_241",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_242",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_243",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_244",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_245",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_246",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_247",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_248",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_249",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_250",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_251",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_252",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_253",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-264",
    "name": "Enterprise Vendor Assessment 4",
    "category": "all",
    "description": "A highly detailed, comprehensive enterprise vendor assessment 4 template.",
    "fields": [
      {
        "id": "f_255",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_256",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_257",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_258",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_259",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_260",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_261",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_262",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_263",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-274",
    "name": "Annual Employee Engagement 4",
    "category": "all",
    "description": "A highly detailed, comprehensive annual employee engagement 4 template.",
    "fields": [
      {
        "id": "f_265",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_266",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_267",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_268",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_269",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_270",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_271",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_272",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_273",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-290",
    "name": "Virtual Summit Registration 4",
    "category": "all",
    "description": "A highly detailed, comprehensive virtual summit registration 4 template.",
    "fields": [
      {
        "id": "f_275",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_276",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_277",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_278",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_279",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_280",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_281",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_282",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_283",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_284",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_285",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_286",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_287",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_288",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_289",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-300",
    "name": "Service Level Agreement (SLA) Upgrade 5",
    "category": "all",
    "description": "A highly detailed, comprehensive service level agreement (sla) upgrade 5 template.",
    "fields": [
      {
        "id": "f_291",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_292",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_293",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_294",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_295",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_296",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_297",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_298",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_299",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-316",
    "name": "Mental Health Intake 5",
    "category": "all",
    "description": "A highly detailed, comprehensive mental health intake 5 template.",
    "fields": [
      {
        "id": "f_301",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_302",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_303",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_304",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_305",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_306",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_307",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_308",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_309",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_310",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_311",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_312",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_313",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_314",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_315",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-332",
    "name": "B2B SaaS Inquiry 5",
    "category": "all",
    "description": "A highly detailed, comprehensive b2b saas inquiry 5 template.",
    "fields": [
      {
        "id": "f_317",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_318",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_319",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_320",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_321",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_322",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_323",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_324",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_325",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_326",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_327",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_328",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_329",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_330",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_331",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-342",
    "name": "Managerial Review Form 5",
    "category": "all",
    "description": "A highly detailed, comprehensive managerial review form 5 template.",
    "fields": [
      {
        "id": "f_333",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_334",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_335",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_336",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_337",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_338",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_339",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_340",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_341",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-352",
    "name": "Gala Dinner RSVP 5",
    "category": "all",
    "description": "A highly detailed, comprehensive gala dinner rsvp 5 template.",
    "fields": [
      {
        "id": "f_343",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_344",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_345",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_346",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_347",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_348",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_349",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_350",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_351",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-368",
    "name": "Customer Churn Exit Survey 6",
    "category": "all",
    "description": "A highly detailed, comprehensive customer churn exit survey 6 template.",
    "fields": [
      {
        "id": "f_353",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_354",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_355",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_356",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_357",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_358",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_359",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_360",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_361",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_362",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_363",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_364",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_365",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_366",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_367",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-384",
    "name": "Vaccination Consent Form 6",
    "category": "all",
    "description": "A highly detailed, comprehensive vaccination consent form 6 template.",
    "fields": [
      {
        "id": "f_369",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_370",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_371",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_372",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_373",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_374",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_375",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_376",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_377",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_378",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_379",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_380",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_381",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_382",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_383",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-394",
    "name": "Software RFP Submission 6",
    "category": "all",
    "description": "A highly detailed, comprehensive software rfp submission 6 template.",
    "fields": [
      {
        "id": "f_385",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_386",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_387",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_388",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_389",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_390",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_391",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_392",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_393",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-410",
    "name": "Workplace Incident Report 6",
    "category": "all",
    "description": "A highly detailed, comprehensive workplace incident report 6 template.",
    "fields": [
      {
        "id": "f_395",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_396",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_397",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_398",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_399",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_400",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_401",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_402",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_403",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_404",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_405",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_406",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_407",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_408",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_409",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-420",
    "name": "Exhibitor Booth Application 6",
    "category": "all",
    "description": "A highly detailed, comprehensive exhibitor booth application 6 template.",
    "fields": [
      {
        "id": "f_411",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_412",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_413",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_414",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_415",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_416",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_417",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_418",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_419",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-436",
    "name": "VIP Concierge Request 7",
    "category": "all",
    "description": "A highly detailed, comprehensive vip concierge request 7 template.",
    "fields": [
      {
        "id": "f_421",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_422",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_423",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_424",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_425",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_426",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_427",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_428",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_429",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_430",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_431",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_432",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_433",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_434",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_435",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-446",
    "name": "Mental Health Intake 7",
    "category": "all",
    "description": "A highly detailed, comprehensive mental health intake 7 template.",
    "fields": [
      {
        "id": "f_437",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_438",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_439",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_440",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_441",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_442",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_443",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_444",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_445",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-462",
    "name": "B2B SaaS Inquiry 7",
    "category": "all",
    "description": "A highly detailed, comprehensive b2b saas inquiry 7 template.",
    "fields": [
      {
        "id": "f_447",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_448",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_449",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_450",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_451",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_452",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_453",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_454",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_455",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_456",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_457",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_458",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_459",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_460",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_461",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-472",
    "name": "Diversity & Inclusion Survey 7",
    "category": "all",
    "description": "A highly detailed, comprehensive diversity & inclusion survey 7 template.",
    "fields": [
      {
        "id": "f_463",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_464",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_465",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_466",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_467",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_468",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_469",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_470",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_471",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-488",
    "name": "Trade Show Lead Capture 7",
    "category": "all",
    "description": "A highly detailed, comprehensive trade show lead capture 7 template.",
    "fields": [
      {
        "id": "f_473",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_474",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_475",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_476",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_477",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_478",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_479",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_480",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_481",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_482",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_483",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_484",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_485",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_486",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_487",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-498",
    "name": "Service Level Agreement (SLA) Upgrade 8",
    "category": "all",
    "description": "A highly detailed, comprehensive service level agreement (sla) upgrade 8 template.",
    "fields": [
      {
        "id": "f_489",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_490",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_491",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_492",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_493",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_494",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_495",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_496",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_497",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-508",
    "name": "Mental Health Intake 8",
    "category": "all",
    "description": "A highly detailed, comprehensive mental health intake 8 template.",
    "fields": [
      {
        "id": "f_499",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_500",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_501",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_502",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_503",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_504",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_505",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_506",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_507",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-524",
    "name": "Ad Campaign Feedback 8",
    "category": "all",
    "description": "A highly detailed, comprehensive ad campaign feedback 8 template.",
    "fields": [
      {
        "id": "f_509",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_510",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_511",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_512",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_513",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_514",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_515",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_516",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_517",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_518",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_519",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_520",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_521",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_522",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_523",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-540",
    "name": "New Hire Benefits Enrollment 8",
    "category": "all",
    "description": "A highly detailed, comprehensive new hire benefits enrollment 8 template.",
    "fields": [
      {
        "id": "f_525",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_526",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_527",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_528",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_529",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_530",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_531",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_532",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_533",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_534",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_535",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_536",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_537",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_538",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_539",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-556",
    "name": "Speaker Call for Papers 8",
    "category": "all",
    "description": "A highly detailed, comprehensive speaker call for papers 8 template.",
    "fields": [
      {
        "id": "f_541",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_542",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_543",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_544",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_545",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_546",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_547",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_548",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_549",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_550",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_551",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_552",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_553",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_554",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_555",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-572",
    "name": "Service Level Agreement (SLA) Upgrade 9",
    "category": "all",
    "description": "A highly detailed, comprehensive service level agreement (sla) upgrade 9 template.",
    "fields": [
      {
        "id": "f_557",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_558",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_559",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_560",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_561",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_562",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_563",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_564",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_565",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_566",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_567",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_568",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_569",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_570",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_571",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-588",
    "name": "Telehealth Pre-Screening 9",
    "category": "all",
    "description": "A highly detailed, comprehensive telehealth pre-screening 9 template.",
    "fields": [
      {
        "id": "f_573",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_574",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_575",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_576",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_577",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_578",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_579",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_580",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_581",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_582",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_583",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_584",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_585",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_586",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_587",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-598",
    "name": "Enterprise Vendor Assessment 9",
    "category": "all",
    "description": "A highly detailed, comprehensive enterprise vendor assessment 9 template.",
    "fields": [
      {
        "id": "f_589",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_590",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_591",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_592",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_593",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_594",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_595",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_596",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_597",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-614",
    "name": "Workplace Incident Report 9",
    "category": "all",
    "description": "A highly detailed, comprehensive workplace incident report 9 template.",
    "fields": [
      {
        "id": "f_599",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_600",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_601",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_602",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_603",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_604",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_605",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_606",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_607",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_608",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_609",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_610",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_611",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_612",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_613",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-624",
    "name": "Exhibitor Booth Application 9",
    "category": "all",
    "description": "A highly detailed, comprehensive exhibitor booth application 9 template.",
    "fields": [
      {
        "id": "f_615",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_616",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_617",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_618",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_619",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_620",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_621",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_622",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_623",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-640",
    "name": "Customer Churn Exit Survey 10",
    "category": "all",
    "description": "A highly detailed, comprehensive customer churn exit survey 10 template.",
    "fields": [
      {
        "id": "f_625",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_626",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_627",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_628",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_629",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_630",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_631",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_632",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_633",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_634",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_635",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_636",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_637",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_638",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_639",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-656",
    "name": "Dietary Habit Tracker 10",
    "category": "all",
    "description": "A highly detailed, comprehensive dietary habit tracker 10 template.",
    "fields": [
      {
        "id": "f_641",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_642",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_643",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_644",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_645",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_646",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_647",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_648",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_649",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_650",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_651",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_652",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_653",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_654",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_655",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-672",
    "name": "Ad Campaign Feedback 10",
    "category": "all",
    "description": "A highly detailed, comprehensive ad campaign feedback 10 template.",
    "fields": [
      {
        "id": "f_657",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_658",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_659",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_660",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_661",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_662",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_663",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_664",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_665",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_666",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_667",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_668",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_669",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_670",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_671",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "TrendingUp",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "tpl-gen-682",
    "name": "New Hire Benefits Enrollment 10",
    "category": "all",
    "description": "A highly detailed, comprehensive new hire benefits enrollment 10 template.",
    "fields": [
      {
        "id": "f_673",
        "type": "name",
        "label": "Full Name",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_674",
        "type": "email",
        "label": "Email Address",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_675",
        "type": "phone",
        "label": "Phone Number",
        "required": true,
        "width": "half"
      },
      {
        "id": "f_676",
        "type": "address",
        "label": "Full Address",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_677",
        "type": "dropdown",
        "label": "Select an Option",
        "options": [
          "Option A",
          "Option B",
          "Option C"
        ],
        "required": true,
        "width": "full"
      },
      {
        "id": "f_678",
        "type": "multi_select",
        "label": "Select Multiple Features",
        "options": [
          "Feature 1",
          "Feature 2",
          "Feature 3",
          "Feature 4"
        ],
        "required": false,
        "width": "full"
      },
      {
        "id": "f_679",
        "type": "textarea",
        "label": "Additional Context",
        "required": true,
        "width": "full"
      },
      {
        "id": "f_680",
        "type": "file",
        "label": "Upload Relevant Files",
        "required": false,
        "width": "full"
      },
      {
        "id": "f_681",
        "type": "checkbox",
        "label": "Terms and Conditions Agreement",
        "required": true,
        "width": "full"
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "Users",
    "plan": "paid",
    "fieldCount": 9
  },
  {
    "id": "tpl-gen-698",
    "name": "Trade Show Lead Capture 10",
    "category": "all",
    "description": "A highly detailed, comprehensive trade show lead capture 10 template.",
    "fields": [
      {
        "id": "f_683",
        "type": "heading",
        "label": "Section 1: Basic Information",
        "step": 1
      },
      {
        "id": "f_684",
        "type": "name",
        "label": "Primary Name",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f_685",
        "type": "email",
        "label": "Contact Email",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_686",
        "type": "phone",
        "label": "Contact Phone",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f_687",
        "type": "heading",
        "label": "Section 2: Details & Specifics",
        "step": 2
      },
      {
        "id": "f_688",
        "type": "dropdown",
        "label": "Priority Level",
        "options": [
          "Standard",
          "Urgent",
          "Critical"
        ],
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_689",
        "type": "date",
        "label": "Relevant Date",
        "required": true,
        "width": "half",
        "step": 2
      },
      {
        "id": "f_690",
        "type": "textarea",
        "label": "Detailed Description or Requirements",
        "required": true,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_691",
        "type": "multi_select",
        "label": "Applicable Categories",
        "options": [
          "Option Alpha",
          "Option Beta",
          "Option Gamma",
          "Option Delta"
        ],
        "required": false,
        "width": "full",
        "step": 2
      },
      {
        "id": "f_692",
        "type": "heading",
        "label": "Section 3: Attachments & Review",
        "step": 3
      },
      {
        "id": "f_693",
        "type": "file",
        "label": "Supporting Documentation (Upload)",
        "required": false,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_694",
        "type": "rating",
        "label": "How would you rate the urgency?",
        "starCount": 5,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_695",
        "type": "slider",
        "label": "Budget/Impact Scale (0-100)",
        "min": 0,
        "max": 100,
        "stepSize": 10,
        "required": false,
        "width": "half",
        "step": 3
      },
      {
        "id": "f_696",
        "type": "checkbox",
        "label": "I agree to the processing of this data.",
        "required": true,
        "width": "full",
        "step": 3
      },
      {
        "id": "f_697",
        "type": "signature",
        "label": "Authorization Signature",
        "required": true,
        "width": "full",
        "step": 3
      }
    ],
    "settings": {
      "buttonText": "Submit Document",
      "successMessage": "Your submission has been recorded securely."
    },
    "icon": "FileText",
    "plan": "paid",
    "fieldCount": 15
  },
  {
    "id": "employee-onboarding",
    "name": "Employee Onboarding",
    "description": "Collect info from new hires to set up their accounts and access.",
    "category": "job",
    "icon": "Handshake",
    "plan": "paid",
    "tags": [
      "hr"
    ],
    "fieldCount": 7,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "Full Legal Name",
        "placeholder": "As on government ID",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f2",
        "type": "text",
        "label": "Preferred Name",
        "placeholder": "What should we call you?",
        "required": false,
        "width": "half",
        "step": 1
      },
      {
        "id": "f3",
        "type": "email",
        "label": "Personal Email",
        "placeholder": "you@personal.com",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f4",
        "type": "phone",
        "label": "Mobile Number",
        "placeholder": "+1 (555) 000-0000",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f5",
        "type": "date",
        "label": "Date of Joining",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f6",
        "type": "dropdown",
        "label": "T-shirt Size",
        "required": false,
        "width": "half",
        "step": 1,
        "options": [
          "XS",
          "S",
          "M",
          "L",
          "XL",
          "XXL"
        ]
      },
      {
        "id": "f7",
        "type": "textarea",
        "label": "Anything we should know?",
        "placeholder": "Dietary needs, accessibility requirements, etc.",
        "required": false,
        "width": "full",
        "step": 1
      }
    ]
  },
  {
    "id": "order-form",
    "name": "Product Order Form",
    "description": "Take product orders online with quantity and delivery details.",
    "category": "order",
    "icon": "ShoppingCart",
    "plan": "paid",
    "tags": [
      "ecommerce"
    ],
    "fieldCount": 7,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "Full Name",
        "placeholder": "Your name",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f2",
        "type": "email",
        "label": "Email Address",
        "placeholder": "you@email.com",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f3",
        "type": "phone",
        "label": "Phone Number",
        "placeholder": "+1 (555) 000-0000",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f4",
        "type": "dropdown",
        "label": "Product",
        "required": true,
        "width": "half",
        "step": 1,
        "options": [
          "Product A",
          "Product B",
          "Product C",
          "Custom Order"
        ]
      },
      {
        "id": "f5",
        "type": "number",
        "label": "Quantity",
        "placeholder": "1",
        "required": true,
        "width": "half",
        "step": 1
      },
      {
        "id": "f6",
        "type": "textarea",
        "label": "Delivery Address",
        "placeholder": "Full address including city, state, ZIP",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f7",
        "type": "textarea",
        "label": "Special Instructions",
        "placeholder": "Any specific instructions for your order?",
        "required": false,
        "width": "full",
        "step": 1
      }
    ]
  },
  {
    "id": "bug-report",
    "name": "Bug Report",
    "description": "Let users report bugs and issues in a structured way.",
    "category": "feedback",
    "icon": "Bug",
    "plan": "paid",
    "tags": [
      "tech",
      "support"
    ],
    "fieldCount": 6,
    "fields": [
      {
        "id": "f1",
        "type": "text",
        "label": "Bug Title",
        "placeholder": "Short description of the bug",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f2",
        "type": "dropdown",
        "label": "Severity",
        "required": true,
        "width": "half",
        "step": 1,
        "options": [
          "Critical (app crash)",
          "High (major feature broken)",
          "Medium (minor issue)",
          "Low (cosmetic)"
        ]
      },
      {
        "id": "f3",
        "type": "dropdown",
        "label": "Which browser / device?",
        "required": false,
        "width": "half",
        "step": 1,
        "options": [
          "Chrome / Windows",
          "Chrome / Mac",
          "Safari / Mac",
          "Safari / iOS",
          "Firefox",
          "Edge",
          "Android / Chrome",
          "Other"
        ]
      },
      {
        "id": "f4",
        "type": "textarea",
        "label": "Steps to reproduce",
        "placeholder": "1. Go to...\n2. Click on...\n3. See error",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f5",
        "type": "textarea",
        "label": "Expected vs. Actual",
        "placeholder": "What did you expect? What happened instead?",
        "required": true,
        "width": "full",
        "step": 1
      },
      {
        "id": "f6",
        "type": "email",
        "label": "Your email (for updates)",
        "placeholder": "you@email.com",
        "required": false,
        "width": "full",
        "step": 1
      }
    ]
  }
]
// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getTemplate(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id)
}
