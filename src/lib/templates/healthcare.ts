import { Template } from "./index";

export const HEALTHCARE_TEMPLATES: Template[] = [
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
  }
];
