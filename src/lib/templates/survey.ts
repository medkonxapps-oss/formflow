import { Template } from "./index";

export const SURVEY_TEMPLATES: Template[] = [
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
  }
];
