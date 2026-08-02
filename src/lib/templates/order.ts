import { Template } from "./index";

export const ORDER_TEMPLATES: Template[] = [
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
  }
];
