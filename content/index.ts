// Content for the documentation site
// Each section contains the full markdown content

export const sections = {
  overview: {
    title: 'Overview',
    content: `# Wyoming Trust Attorney Client Portal

## Project Overview

A secure client portal for Wyoming Trust Attorney, enabling streamlined client onboarding, document management, and ongoing trust administration.

**Portal URL:** \`app.wyomingtrustattorney.com\`

---

## Executive Summary

Wyoming Trust Attorney needs a secure client portal to streamline the client onboarding and document management process. Currently, the firm relies on manual processes for collecting client information, sharing documents for signature, and tracking client progress through the trust formation process.

### Solution

A web-based client portal that enables:

- **Secure Access** — Invitation-only client registration with email/password and Google OAuth
- **Digital Questionnaires** — DAPT and LLC intake forms with auto-save and progress tracking
- **Document Management** — Upload, storage, and e-signature via DocuSign integration
- **Billing** — Invoice creation and Stripe payment processing
- **Scheduling** — Calendly integration for appointment booking
- **Compliance** — Annual meeting tracking and automated reminders

---

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React / Next.js |
| Backend | Supabase (PostgreSQL, Auth, Storage) |
| E-Signatures | DocuSign API |
| Payments | Stripe |
| Emails | Resend |
| Scheduling | Calendly (embed) |

---

## User Roles

### Staff Users (Attorneys & Admins)

| Name | Email | Role |
|------|-------|------|
| Mark Pierce | mpierce@wyomingtrustattorney.com | Attorney |
| Matt Meuli | matt@wyomingassetprotectiontrust.com | Attorney |
| Jonathan Feniak | jnf@feniak.com | Attorney |
| Maggie Pierce | maggie@wyomingtrustattorney.com | Admin |

**Capabilities:**
- View and manage all clients
- Upload documents and request signatures
- Create invoices
- View questionnaire responses
- Access audit logs

### Client Users

- Created via invitation from staff
- Access only their own data
- Complete questionnaires
- Sign documents
- Pay invoices
- Schedule meetings

---

## Key Workflows

### 1. Client Onboarding

1. Staff creates client account (enters email, name)
2. System sends secure invitation email
3. Client clicks link → sets password
4. Client completes assigned questionnaire
5. Staff reviews responses

### 2. Document Signing

1. Staff uploads PDF to client's account
2. Staff clicks "Request Signature"
3. DocuSign envelope created
4. Client signs via embedded DocuSign in portal
5. Signed document automatically saved

### 3. Payment

1. Staff creates invoice
2. Client receives notification
3. Client clicks "Pay Now" → Stripe checkout
4. Payment confirmation sent to both parties

---

## Documentation Contents

| Document | Description |
|----------|-------------|
| **Product Requirements** | Complete feature specifications with numbered requirements |
| **Technical Architecture** | System diagrams, data flows, integration details |
| **Database Schema** | All tables, relationships, and RLS policies |
| **Screen Specifications** | UI layouts and component details |
| **Questionnaire Specs** | DAPT and LLC form fields with validation rules |
| **Email Templates** | All transactional email content and styling |
| **Development Prompt** | Complete Lovable prompt for app generation |

---

## Security Highlights

- **Invitation-only registration** — No public signup
- **Row Level Security** — Clients can only access their own data
- **Soft delete** — Documents never permanently deleted
- **Audit logging** — All actions tracked with timestamps
- **Encrypted storage** — SSN and sensitive data encrypted at rest
- **HTTPS only** — All data encrypted in transit
`
  }
};
