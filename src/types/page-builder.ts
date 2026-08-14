export type ElementType = "section" | "column" | string; // Widget types are strings like "w_heading"

export interface PageNode {
  id: string;
  type: ElementType;
  // Node-specific properties (could be broken out by Content, Style, Advanced)
  [key: string]: any;
  children?: PageNode[]; // Columns belong to sections, widgets belong to columns
}

export interface PageData {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived" | "scheduled";
  content: {
    sections: PageNode[]; // The root nodes
    theme?: any;
    seo?: any;
  };
}

export type ViewportDevice = "desktop" | "tablet" | "mobile";

// A utility type for breaking up widget props across tabs if we want to store them cleanly later.
// Currently we store everything flat on the node, but this allows for future expansion.
export interface WidgetSchema {
  id: string;
  type: string;
  content: any;
  style: any;
  advanced: any;
  responsive: any;
}
