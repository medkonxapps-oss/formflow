import { Template } from "./index";

export const CONTACT_TEMPLATES: Template[] = [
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
  }
];
