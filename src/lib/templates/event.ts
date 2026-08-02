import { Template } from "./index";

export const EVENT_TEMPLATES: Template[] = [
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
  }
];
