import { Template } from "./index";

export const JOB_TEMPLATES: Template[] = [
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
  }
];
