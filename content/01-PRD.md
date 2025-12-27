# Product Requirements Document (PRD)
## Wyoming Trust Attorney Client Portal

**Version:** 1.0  
**Date:** December 26, 2025  
**Author:** Maggie Pierce  
**Status:** Draft

---

## 1. Executive Summary

### 1.1 Problem Statement
Wyoming Trust Attorney needs a secure client portal to streamline the client onboarding and document management process. Currently, the firm relies on manual processes for collecting client information, sharing documents for signature, and tracking client progress through the trust formation process.

### 1.2 Solution Overview
A web-based client portal at `app.wyomingtrustattorney.com` that enables:
- Secure client login with invitation-only access
- Digital questionnaire completion and submission
- Document storage and e-signature via DocuSign
- Appointment scheduling via Calendly integration
- Invoice payment via Stripe
- Annual meeting tracking and reminders

### 1.3 Success Metrics
- Reduction in manual document handling time
- Improved client experience with self-service capabilities
- Complete audit trail of all document activities
- Secure, compliant document storage

---

## 2. User Personas

### 2.1 Staff Users

#### Attorney (Mark Pierce, Matt Meuli, Jonathan Feniak)
- **Role:** Primary service provider
- **Goals:** 
  - Efficiently onboard new clients
  - Track client progress through trust formation
  - Upload documents for client review and signature
  - View completed questionnaires
  - Manage billing
- **Permissions:** Full access to all clients and all features

#### Admin (Maggie Pierce)
- **Role:** Administrative support and system management
- **Goals:**
  - Support attorneys with client management
  - Manage user accounts
  - Monitor system health
  - Access all client data for support purposes
- **Permissions:** Full access to all clients and all features (identical to Attorney)

> **Note:** Attorney and Admin have identical permissions. The distinction is purely a label for display purposes (e.g., showing "Attorney" vs "Admin" on the account). Both can perform all actions.

### 2.2 Client Users

#### Client
- **Role:** Trust formation client
- **Goals:**
  - Complete intake questionnaires
  - Sign documents electronically
  - Pay invoices
  - Schedule meetings with attorney
  - Track their annual meeting requirements
- **Permissions:** View and interact with their own data only

---

## 3. Functional Requirements

### 3.1 Authentication & Access Control

#### 3.1.1 Invitation-Only Registration
- **FR-001:** Clients cannot self-register; accounts are created by Staff users
- **FR-002:** Staff creates client account by entering client email and name
- **FR-003:** System sends secure, time-limited invitation link (expires in 7 days)
- **FR-004:** Client clicks link to set password and complete registration
- **FR-005:** Invitation link is single-use and invalidated after registration

#### 3.1.2 Authentication Methods
- **FR-006:** Email/password authentication for all users
- **FR-007:** Google OAuth as secondary login option (only for pre-registered emails)
- **FR-008:** Password reset via email link
- **FR-009:** Session timeout after 24 hours of inactivity

#### 3.1.3 Access Control
- **FR-010:** Staff users (Attorney/Admin) can view all clients
- **FR-011:** Client users can only view their own data
- **FR-012:** Role-based UI (Staff sees admin dashboard, Client sees client dashboard)

### 3.2 Staff Dashboard

#### 3.2.1 Client List View
- **FR-013:** Display all clients in a searchable, sortable table
- **FR-014:** Show client status indicators (questionnaire status, documents pending, payment status)
- **FR-015:** Quick actions: View client, upload document, send reminder
- **FR-016:** Filter by: Status, date added, questionnaire completion

#### 3.2.2 Client Detail View (Staff Perspective)
- **FR-017:** View all client information and activity
- **FR-018:** View completed questionnaire responses
- **FR-019:** Manage documents (upload, view, delete, request signature)
- **FR-020:** View payment history and outstanding invoices
- **FR-021:** Set/edit annual meeting date
- **FR-022:** View audit log of all activities for this client

#### 3.2.3 Document Management (Staff)
- **FR-023:** Upload PDF documents to client account
- **FR-024:** Mark document as "For Review Only" or "Signature Required"
- **FR-025:** For signature-required docs, initiate DocuSign signing request
- **FR-026:** View document status (pending, signed, expired)
- **FR-027:** Download any document (original or signed)
- **FR-028:** Delete documents (soft delete with audit trail)
- **FR-029:** View archive of deleted documents

#### 3.2.4 Document Audit Trail
- **FR-030:** Every document displays: uploaded_by, uploaded_at (UTC)
- **FR-031:** Signed documents display: signed_by, signed_at (UTC)
- **FR-032:** Deleted documents display: deleted_by, deleted_at (UTC)
- **FR-033:** Staff can view all deleted documents in Archive view
- **FR-034:** Documents are never permanently deleted from storage

#### 3.2.5 Billing Management (Staff)
- **FR-035:** Create invoice for client with description and amount
- **FR-036:** View all invoices and their status (pending, paid, overdue)
- **FR-037:** Mark invoice as paid manually if needed
- **FR-038:** Send payment reminder email

#### 3.2.6 Client Account Management
- **FR-039:** Create new client account (triggers invitation email)
- **FR-040:** Resend invitation email
- **FR-041:** Deactivate client account
- **FR-042:** Edit client basic information

### 3.3 Client Dashboard

#### 3.3.1 Dashboard Overview
- **FR-043:** Single-page dashboard with clear sections
- **FR-044:** Action Items section at top showing pending tasks with counts:
  - Documents to sign (count)
  - Questionnaires to complete (count)  
  - Invoices to pay (count and total amount)
- **FR-045:** Visual indicators (badges, colors) for urgent items

#### 3.3.2 Annual Meeting Section
- **FR-046:** Display next annual meeting date (set by Staff)
- **FR-047:** If no date set, display "Not yet scheduled"
- **FR-048:** Calendly embed button to schedule/reschedule meeting
- **FR-049:** Reminder displayed if meeting is within 30 days

#### 3.3.3 Documents Section
- **FR-050:** List all documents with status indicators
- **FR-051:** Document statuses: Pending Signature, Signed, For Review
- **FR-052:** Click to view/download document
- **FR-053:** For pending signature docs, click to open DocuSign signing (embedded)
- **FR-054:** Show signed date for completed documents
- **FR-055:** Clients cannot delete documents

#### 3.3.4 Questionnaires Section
- **FR-056:** List assigned questionnaires with status
- **FR-057:** Statuses: Not Started, In Progress, Submitted
- **FR-058:** Click to open/continue questionnaire
- **FR-059:** View submitted responses (read-only after submission)
- **FR-060:** Update request form for post-submission changes

#### 3.3.5 Billing Section
- **FR-061:** Display current balance due
- **FR-062:** List all invoices with status and date
- **FR-063:** "Pay Now" button opens Stripe payment
- **FR-064:** View payment history

#### 3.3.6 Scheduling Section
- **FR-065:** Calendly embed for booking appointments
- **FR-066:** Display upcoming scheduled appointments (if available via Calendly API)

### 3.4 Questionnaire System

#### 3.4.1 Questionnaire Types
Two questionnaires are required:
1. **DAPT Questionnaire** (Domestic Asset Protection Trust/PTC)
2. **LLC Questionnaire** (Limited Liability Company Formation)

#### 3.4.2 Questionnaire Features
- **FR-067:** Staff assigns questionnaires to clients
- **FR-068:** Auto-save progress as client completes form
- **FR-069:** Manual "Save Draft" button
- **FR-070:** Progress indicator showing completion percentage
- **FR-071:** Form validation (required fields, email format, etc.)
- **FR-072:** Conditional field display based on answers
- **FR-073:** Repeatable field groups (e.g., multiple beneficiaries)

#### 3.4.3 Submission Flow
- **FR-074:** Client reviews responses before final submission
- **FR-075:** Submit button with confirmation dialog
- **FR-076:** After submission, form becomes read-only
- **FR-077:** Client can view submitted responses anytime
- **FR-078:** Email notification sent to attorney on submission

#### 3.4.4 Post-Submission Updates
- **FR-079:** Submitted questionnaires display "Request Update" form
- **FR-080:** Client describes needed changes in text field
- **FR-081:** Update request sends email to attorney with original submission reference
- **FR-082:** Staff can view all update requests for a client

### 3.5 Email Notifications

#### 3.5.1 Automated Emails
- **FR-083:** Invitation email when client account is created
- **FR-084:** Password reset email
- **FR-085:** New document uploaded notification (to client)
- **FR-086:** Document signature requested notification (to client)
- **FR-087:** Questionnaire submitted notification (to attorney)
- **FR-088:** Questionnaire update request notification (to attorney)
- **FR-089:** New invoice notification (to client)
- **FR-090:** Payment received confirmation (to client and attorney)
- **FR-091:** Annual meeting reminder (30 days before, to client)

#### 3.5.2 Email Requirements
- **FR-092:** All emails sent from `notifications@wyomingtrustattorney.com`
- **FR-093:** Professional email templates matching brand guidelines
- **FR-094:** Unsubscribe not required (transactional emails only)

### 3.6 Integrations

#### 3.6.1 DocuSign Integration
- **FR-095:** Create signing envelopes via DocuSign API
- **FR-096:** Embedded signing experience within portal
- **FR-097:** Webhook listener for signature completion events
- **FR-098:** Automatic download of signed documents to storage
- **FR-099:** Support for multiple signers if needed

#### 3.6.2 Stripe Integration
- **FR-100:** Create payment intents for invoices
- **FR-101:** Embedded checkout or Stripe-hosted payment page
- **FR-102:** Webhook listener for payment completion
- **FR-103:** Automatic invoice status update on payment

#### 3.6.3 Calendly Integration
- **FR-104:** Embed Calendly scheduling widget
- **FR-105:** Pre-fill client name/email if possible

---

## 4. Non-Functional Requirements

### 4.1 Security
- **NFR-001:** All data encrypted in transit (HTTPS only)
- **NFR-002:** All data encrypted at rest
- **NFR-003:** Passwords hashed with bcrypt or equivalent
- **NFR-004:** Rate limiting on authentication endpoints
- **NFR-005:** Complete audit logging of document access and modifications
- **NFR-006:** Session tokens with secure, httpOnly cookies
- **NFR-007:** CSRF protection on all forms

### 4.2 Performance
- **NFR-008:** Page load time under 3 seconds
- **NFR-009:** Support for documents up to 50MB
- **NFR-010:** Handle 100+ concurrent users

### 4.3 Reliability
- **NFR-011:** 99.9% uptime target
- **NFR-012:** Daily database backups
- **NFR-013:** Document storage with redundancy

### 4.4 Compliance
- **NFR-014:** Secure handling of PII (SSN, DOB, addresses)
- **NFR-015:** Document retention per legal requirements
- **NFR-016:** Audit trail for compliance purposes

---

## 5. Design Requirements

### 5.1 Brand Guidelines
Per Wyoming Trust Attorney brand guide:

#### Colors
| Usage | Hex Code | Description |
|-------|----------|-------------|
| Primary | #1E40AF | Blue - headers, buttons, links |
| Secondary | #BFCC94 | Sage green - accents |
| Background Light | #E3DBE6 | Lavender - subtle backgrounds |
| Accent | #ED6A5A | Coral - alerts, important actions |
| Text Primary | #161118 | Near black - body text |
| Text Secondary | #887880 | Mauve gray - secondary text |
| Background | #FFFCFC | Off-white - page background |

#### Typography
- **Headings:** DM Serif Display
- **Body:** Open Sans

### 5.2 UI/UX Requirements
- **NFR-017:** Mobile responsive design
- **NFR-018:** Clean, professional aesthetic appropriate for law firm
- **NFR-019:** Clear visual hierarchy
- **NFR-020:** Minimal clicks to complete common tasks
- **NFR-021:** Accessible (WCAG 2.1 AA compliance)

---

## 6. Technical Stack

### 6.1 Recommended Stack
| Component | Technology | Rationale |
|-----------|------------|-----------|
| Frontend | React (via Lovable) | Rapid development, component-based |
| Backend/Database | Supabase | Auth, database, storage - all managed |
| Document Storage | Supabase Storage | Integrated with auth, encrypted |
| E-Signatures | DocuSign API | Industry standard, embedded signing |
| Payments | Stripe | Reliable, well-documented API |
| Emails | Resend | Simple transactional email API |
| Scheduling | Calendly (embed) | No-code integration |

### 6.2 Hosting
- **Domain:** app.wyomingtrustattorney.com
- **Hosting:** Vercel or Netlify (frontend), Supabase (backend)
- **SSL:** Required, auto-provisioned

---

## 7. Out of Scope (V1)

The following features are explicitly not included in V1:
- Mobile native apps (responsive web only)
- Multi-firm/white-label support
- Client-to-client document sharing
- Video conferencing integration
- Advanced reporting/analytics dashboard
- Bulk document upload
- Template management for attorneys
- Integration with practice management software

---

## 8. Initial User Accounts

### Staff Accounts (Pre-created)
| Name | Email | Role |
|------|-------|------|
| Mark Pierce | [to be provided] | Attorney |
| Matt Meuli | [to be provided] | Attorney |
| Jonathan Feniak | [to be provided] | Attorney |
| Maggie Pierce | [to be provided] | Admin |

---

## 9. Appendices

### Appendix A: DAPT Questionnaire Fields
See separate Questionnaire Specification document.

### Appendix B: LLC Questionnaire Fields
See separate Questionnaire Specification document.

### Appendix C: Email Templates
See separate Email Template Specification document.
