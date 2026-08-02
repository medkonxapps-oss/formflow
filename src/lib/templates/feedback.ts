import { Template } from "./index";

export const FEEDBACK_TEMPLATES: Template[] = [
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
];
