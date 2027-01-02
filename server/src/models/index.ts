import mongoose, { Schema } from 'mongoose';

const ServiceSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true, maxlength: 100 },
    category: { type: String, required: true, maxlength: 60 },
    badge: { type: String, default: '', maxlength: 80 },
    price: { type: Number, required: true, min: 0 },
    priceMax: { type: Number, default: 0, min: 0 },
    bdtMin: { type: Number, default: 0, min: 0 },
    bdtMax: { type: Number, default: 0, min: 0 },
    customQuote: { type: Boolean, default: false },
    deliveryDays: { type: String, default: '7–14 Days', maxlength: 40 },
    summary: { type: String, required: true, maxlength: 350 },
    description: { type: String, default: '', maxlength: 1500 },
    features: { type: [String], default: [] },
    popular: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const GallerySlideSchema = new Schema(
  {
    url: { type: String, required: true, maxlength: 500 },
    title: { type: String, default: '', maxlength: 120 },
    description: { type: String, default: '', maxlength: 600 },
  },
  { _id: false }
);

const ProjectLinkSchema = new Schema(
  {
    label: { type: String, required: true, maxlength: 50 },
    url: { type: String, required: true, maxlength: 300 },
    type: {
      type: String,
      enum: ['live', 'github-client', 'github-server', 'github', 'demo', 'docs', 'other'],
      default: 'other',
    },
  },
  { _id: false }
);

const PortfolioSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true, maxlength: 120 },
    client: { type: String, required: true, maxlength: 100 },
    category: { type: String, required: true, maxlength: 60 },
    year: { type: String, default: '2026', maxlength: 10 },
    imageUrl: { type: String, required: true, maxlength: 500 },
    liveUrl: { type: String, default: '', maxlength: 300 },
    links: { type: [ProjectLinkSchema], default: [] },
    gallery: { type: [GallerySlideSchema], default: [] },
    summary: { type: String, required: true, maxlength: 450 },
    challenge: { type: String, default: '', maxlength: 1000 },
    solution: { type: String, default: '', maxlength: 1000 },
    impact: { type: String, default: '', maxlength: 160 },
    deliverables: { type: [String], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const TeamMemberSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true, maxlength: 80 },
    role: { type: String, required: true, maxlength: 100 },
    bio: { type: String, required: true, maxlength: 500 },
    imageUrl: { type: String, required: true, maxlength: 500 },
    portfolioUrl: { type: String, default: '', maxlength: 300 },
    githubUrl: { type: String, default: '', maxlength: 300 },
    linkedinUrl: { type: String, default: '', maxlength: 300 },
    skills: { type: [String], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const ClientSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true, maxlength: 80 },
    industry: { type: String, required: true, maxlength: 80 },
    websiteUrl: { type: String, default: '', maxlength: 300 },
    testimonial: { type: String, default: '', maxlength: 450 },
    contactName: { type: String, default: '', maxlength: 80 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const FaqSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    category: { type: String, required: true, maxlength: 60 },
    question: { type: String, required: true, maxlength: 240 },
    answer: { type: String, required: true, maxlength: 1500 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const SettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    brandName: { type: String, default: 'Musafir Tech', maxlength: 80 },
    contactEmail: { type: String, default: 'musaafir.tech@gmail.com', maxlength: 160 },
    notificationEmail: { type: String, default: 'musaafir.tech@gmail.com', maxlength: 160 },
    whatsappNumber: { type: String, default: '+880 1779-326282', maxlength: 40 },
    location: { type: String, default: 'Dhaka, Bangladesh — Serving Clients Worldwide', maxlength: 120 },
    responseTime: { type: String, default: 'Replies within 2 business hours', maxlength: 80 },
  },
  { timestamps: true }
);

const OrderItemSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    deliveryDays: { type: String, default: '' },
  },
  { _id: false }
);

const OrderSchema = new Schema(
  {
    orderCode: { type: String, required: true, unique: true },
    type: { type: String, enum: ['order', 'inquiry'], default: 'order' },
    customerName: { type: String, required: true, maxlength: 120 },
    email: { type: String, required: true, maxlength: 160 },
    phone: { type: String, required: true, maxlength: 40 },
    whatsapp: { type: String, default: '', maxlength: 40 },
    company: { type: String, default: '', maxlength: 120 },
    items: { type: [OrderItemSchema], default: [] },
    serviceInterest: { type: String, default: '', maxlength: 160 },
    total: { type: Number, default: 0, min: 0 },
    paymentMethod: { type: String, default: 'Cash on Delivery / Invoice' },
    message: { type: String, default: '', maxlength: 2000 },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Progress', 'Completed', 'Archived'],
      default: 'New',
    },
  },
  { timestamps: true }
);

const EmailLogSchema = new Schema(
  {
    orderCode: { type: String, required: true },
    to: { type: String, required: true },
    subject: { type: String, required: true },
    preview: { type: String, required: true },
    deliveryMode: { type: String, enum: ['smtp', 'formsubmit', 'in-app-log', 'failed'], default: 'in-app-log' },
    status: { type: String, enum: ['sent', 'logged', 'failed'], default: 'logged' },
  },
  { timestamps: true }
);

// Mirror collection for RBAC-managed user profiles alongside Better Auth
const RbacUserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String, default: 'Admin' },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'editor', 'user'], default: 'user' },
  },
  { timestamps: true }
);

export const ServiceModel: mongoose.Model<any> = mongoose.models.Service || mongoose.model('Service', ServiceSchema);
export const PortfolioModel: mongoose.Model<any> = mongoose.models.PortfolioItem || mongoose.model('PortfolioItem', PortfolioSchema);
export const TeamMemberModel: mongoose.Model<any> = mongoose.models.TeamMember || mongoose.model('TeamMember', TeamMemberSchema);
export const ClientModel: mongoose.Model<any> = mongoose.models.ClientCompany || mongoose.model('ClientCompany', ClientSchema);
export const FaqModel: mongoose.Model<any> = mongoose.models.FaqItem || mongoose.model('FaqItem', FaqSchema);
export const SettingsModel: mongoose.Model<any> = mongoose.models.SiteSettings || mongoose.model('SiteSettings', SettingsSchema);
export const OrderModel: mongoose.Model<any> = mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const EmailLogModel: mongoose.Model<any> = mongoose.models.EmailLog || mongoose.model('EmailLog', EmailLogSchema);
export const RbacUserModel: mongoose.Model<any> = mongoose.models.RbacUser || mongoose.model('RbacUser', RbacUserSchema);
