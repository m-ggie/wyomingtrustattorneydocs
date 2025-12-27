# Lovable Development Prompt
## Wyoming Trust Attorney Client Portal

Copy and paste this entire prompt into Lovable to generate the application.

---

## Project Overview

Build a secure client portal for Wyoming Trust Attorney, a law firm specializing in asset protection trusts and LLC formations. The portal will be hosted at `app.wyomingtrustattorney.com`.

**Core Functionality:**
- Invitation-only client registration (no public signup)
- Two user types: Staff (Attorneys/Admins) and Clients
- Document upload and management with audit trails
- E-signature integration via DocuSign (embedded signing)
- Digital questionnaire completion (two types: DAPT and LLC)
- Invoice creation and payment via Stripe
- Appointment scheduling via Calendly embed
- Email notifications via Resend
- Annual meeting tracking and reminders

---

## Tech Stack

- **Frontend:** React with Next.js, Tailwind CSS
- **Backend:** Supabase (PostgreSQL database, Auth, Storage, Edge Functions)
- **E-Signatures:** DocuSign API with embedded signing
- **Payments:** Stripe Checkout
- **Emails:** Resend
- **Scheduling:** Calendly embed (no API, just iframe)

---

## Design System

### Colors
```css
--color-primary: #1E40AF;      /* Blue - headers, buttons, links */
--color-secondary: #BFCC94;    /* Sage green - success, accents */
--color-background-light: #E3DBE6; /* Lavender - card backgrounds */
--color-accent: #ED6A5A;       /* Coral - alerts, warnings, badges */
--color-text-primary: #161118; /* Near black - body text */
--color-text-secondary: #887880; /* Mauve gray - secondary text */
--color-background: #FFFCFC;   /* Off-white - page background */
```

### Typography
- **Headings:** DM Serif Display (Google Fonts)
- **Body:** Open Sans (Google Fonts)

### Component Styles
- Buttons: Rounded (rounded-lg), padding px-6 py-3
- Cards: White background, rounded-xl, subtle shadow, border in lavender
- Inputs: Border in mauve gray, focus ring in primary blue
- Badges: Rounded-full, small text, appropriate background color with transparency

---

## Database Schema (Supabase)

### Table: users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('attorney', 'admin', 'client')),
  display_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Table: clients
```sql
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  invited_by UUID REFERENCES users(id),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive')),
  annual_meeting_date DATE,
  invitation_token TEXT,
  invitation_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Table: documents
```sql
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size_bytes INTEGER,
  mime_type TEXT DEFAULT 'application/pdf',
  requires_signature BOOLEAN DEFAULT FALSE,
  signature_status TEXT DEFAULT 'not_required' 
    CHECK (signature_status IN ('not_required', 'pending', 'signed', 'declined', 'expired')),
  signed_at TIMESTAMPTZ,
  signed_by TEXT,
  docusign_envelope_id TEXT,
  signed_file_path TEXT,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Table: questionnaire_assignments
```sql
CREATE TABLE questionnaire_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  template_type TEXT NOT NULL CHECK (template_type IN ('dapt', 'llc')),
  status TEXT DEFAULT 'not_started' 
    CHECK (status IN ('not_started', 'in_progress', 'submitted')),
  responses JSONB DEFAULT '{}',
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(client_id, template_type)
);
```

### Table: questionnaire_updates
```sql
CREATE TABLE questionnaire_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES questionnaire_assignments(id) ON DELETE CASCADE,
  update_text TEXT NOT NULL,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Table: invoices
```sql
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES users(id),
  description TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  status TEXT DEFAULT 'pending' 
    CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled')),
  stripe_checkout_session_id TEXT,
  stripe_payment_intent_id TEXT,
  paid_at TIMESTAMPTZ,
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Table: audit_logs
```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  client_id UUID REFERENCES clients(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB DEFAULT '{}',
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Authentication Flow

### Invitation-Only Registration
1. Staff creates client in portal (enters email, name, assigns questionnaire)
2. System generates secure invitation token (expires in 7 days)
3. System sends invitation email via Resend with magic link
4. Client clicks link → lands on registration page
5. Client sets password (or connects Google OAuth)
6. Client account becomes active, redirected to dashboard

### Login Options
- Email/password (primary)
- Google OAuth (secondary, only for pre-registered emails)
- Password reset via email link

### Role-Based Access
- **attorney** and **admin**: Full access to all clients, documents, billing, audit logs
- **client**: Access only to their own data

---

## Page Routes and Components

### Public Routes
- `/login` - Login form with email/password and Google OAuth
- `/invite/[token]` - Accept invitation and set password
- `/forgot-password` - Request password reset
- `/reset-password/[token]` - Set new password

### Staff Routes (role = attorney or admin)
- `/dashboard` - Client list with search, filter, quick stats
- `/dashboard/clients/[id]` - Client detail with tabs (Documents, Questionnaire, Billing, Activity)
- `/dashboard/archive` - View all soft-deleted documents across all clients

### Client Routes (role = client)
- `/dashboard` - Single-page dashboard with all sections
- `/questionnaire/[type]` - Fill out questionnaire (type = dapt or llc)
- `/questionnaire/[type]/review` - Review before submission
- `/questionnaire/[type]/submitted` - View submitted + request updates
- `/sign/[documentId]` - DocuSign embedded signing page
- `/pay/[invoiceId]` - Redirect to Stripe checkout

---

## Staff Dashboard Features

### Client List Page
- Header with logo, firm name "WYOMINGTRUSTATTORNEY.COM", user menu
- "Add New Client" button (opens modal)
- Search input (searches name, email)
- Filter dropdown: All, Active, Pending, Has Balance
- Client table columns: Name (with added date), Status badge, Questionnaire status, Doc count, Balance, Arrow to detail
- Click row to view client

### Add New Client Modal
Fields:
- First Name (required)
- Last Name (required)
- Email (required)
- Phone (optional)
- Assign Questionnaire: dropdown with options None, DAPT, LLC, Both

On submit:
1. Create client record in `clients` table
2. Generate invitation_token (crypto random, 32 chars)
3. Set invitation_expires_at to 7 days from now
4. Send invitation email via Resend
5. If questionnaire selected, create questionnaire_assignment record(s)

### Client Detail Page

**Header Section:**
- Back link "← Back to Clients"
- Client name (DM Serif Display, 32px)
- Status badge (Active = green, Pending = coral)
- Email • Phone
- "Added Dec 15, 2025 by Mark Pierce"
- "Annual Meeting: March 15, 2026" with [Edit Date] button
- If pending: "Resend Invitation" button

**Tabs:**

1. **Documents Tab**
   - "Upload Document" button (opens modal)
   - Document list, each showing:
     - 📄 icon + Title
     - "Uploaded by [Name] • [Date] [Time] UTC"
     - Status: ⚠️ Pending Signature / ✓ Signed on [date] by [name] / For Review Only
     - Actions: [View] [Download] [Request Signature] (if requires_signature and not signed) [Delete]
   - Archived Documents section (collapsed by default, shows soft-deleted docs)

2. **Questionnaire Tab**
   - If not assigned: "No questionnaire assigned" with button to assign
   - If assigned: Show type, status, submitted date if submitted
   - Display all responses by section (read-only)
   - Update Requests section with each request and "Mark as Reviewed" button

3. **Billing Tab**
   - "Create Invoice" button (opens modal)
   - Current Balance: $X,XXX.XX
   - Invoice list with: ID, description, created date, due date, amount, status, actions

4. **Activity Tab**
   - Chronological audit log for this client
   - Shows: Action, timestamp, who performed it

### Upload Document Modal
- Drag-and-drop zone for PDF (max 50MB)
- Document Title input (required)
- Checkbox: "This document requires a signature"
- Cancel and Upload buttons

On upload:
1. Upload file to Supabase Storage: `documents/{client_id}/{uuid}/filename.pdf`
2. Create document record with uploaded_by = current user, created_at = NOW()
3. Log audit: document.upload

### Delete Document Flow
- Confirmation modal: "Delete Document - Are you sure?"
- On confirm: Set deleted_at = NOW(), deleted_by = current user
- Log audit: document.delete
- Document hidden from client view but visible in Archive

### Request Signature Flow
1. Staff clicks "Request Signature" on document
2. System calls DocuSign API to create envelope with the PDF
3. Store docusign_envelope_id on document
4. Update signature_status to "pending"
5. Send email notification to client
6. Log audit: document.signature_requested

---

## Client Dashboard Features

### Main Dashboard (Single Page)
All sections visible on one scrollable page:

**1. Welcome Section**
- "Welcome back, [First Name]"

**2. Action Items Section** (prominent, top of page)
Three cards in a row (stack on mobile):
- 📝 Sign [X] Documents → [Sign Now] button (coral badge if pending)
- 📋 Complete Questionnaire → [Continue] button (show progress %)
- 💳 Pay Balance $X,XXX → [Pay Now] button

If no action items: Show ✓ "You're all caught up!"

**3. Annual Meeting Section**
- Show date if set: "Your next annual meeting: March 15, 2026"
- If not set: "Not yet scheduled"
- [Book a Time] button links to Calendly embed section
- Warning badge if within 30 days

**4. Documents Section**
- List all non-deleted documents
- Each shows: title, status indicator, actions [View] [Sign/Download]
- Pending signatures have coral "Sign Required" badge

**5. Questionnaires Section**
- Show assigned questionnaire(s)
- Status: Not Started / In Progress (X%) / ✓ Submitted
- Button: [Start] / [Continue] / [View Responses]

**6. Billing Section**
- Outstanding Balance: $X,XXX.XX with [Pay Now] button
- Invoice list with status (Pending/Paid)

**7. Schedule Section**
- Calendly embed iframe (provide Calendly URL in env variable)

### Document Signing Page (`/sign/[documentId]`)
- Back link to dashboard
- Document title
- Large iframe containing DocuSign embedded signing view
- Get signing URL from DocuSign API using the envelope_id

### Questionnaire Form (`/questionnaire/[type]`)

**Header:**
- Questionnaire title (DAPT Questionnaire / LLC Questionnaire)
- Progress bar showing completion percentage
- [Save Draft] button (always visible)

**Navigation:**
- Section list (sidebar on desktop, dropdown on mobile)
- Each section shows: name, completion status icon

**Form Area:**
- Current section title
- Helper notes where applicable
- Form fields (see Questionnaire Fields section below)
- For repeatable groups: [+ Add Another] button, [Remove] on each entry
- [← Previous] and [Next →] buttons at bottom

**Auto-save:** Save responses to database on field blur (debounced 2 seconds)

**Validation:** On section change, validate required fields. Show inline errors.

### Questionnaire Review Page (`/questionnaire/[type]/review`)
- All sections displayed read-only
- Each section has [Edit] link to return to that section
- Confirmation checkbox: "I confirm that all information provided is accurate and complete."
- [Back to Edit] and [Submit Questionnaire] buttons

On submit:
1. Update status to "submitted", set submitted_at
2. Send email to attorney via Resend
3. Log audit: questionnaire.submitted

### Submitted Questionnaire Page (`/questionnaire/[type]/submitted`)
- Success banner: "✓ Questionnaire Submitted" with date
- All responses displayed read-only
- "Need to Make a Change?" section:
  - Text area for describing updates
  - [Submit Update Request] button
- Previous update requests listed with timestamps

---

## DAPT Questionnaire Fields

### Section 1: Trust Information
- trust_name (text, required)

### Section 2: Initial Beneficiaries
Note: "We assume the grantor(s) unless specified otherwise."
Repeatable (1-2):
- name (text, required)
- dob (date, required)
- address (textarea, required)

### Section 3: Private Trust Company
- ptc_name (text, required)

### Section 4: Managers of Trustee
Note: "Must name at least one. Generally the grantor(s)."
Repeatable (1-3):
- name (text, required for first)
- address (textarea, required for first)

### Section 5: Secondary Beneficiaries
Note: "You will be the initial. After you pass, these will be the beneficiaries."
Repeatable (0-3):
- name (text)
- dob (date)
- address (textarea)

### Section 6: Gift Tax Options
- incomplete_gift (radio: Yes/No, default No)
  Note: "We assume a complete gift unless otherwise indicated."
- crummey_rights (radio: Yes/No, default No)
  Note: "We assume your descendants will have no withdrawal rights unless otherwise indicated."

### Section 7: Trust Provisions
- contribution_structure (radio: Common Trust for Grantors / Separate Trusts, default Common)
- grantor_trust (radio: Yes/No, default Yes)
  Note: "Unless otherwise indicated, we assume you want a Grantor trust."
- not_grantor_statement (radio: Yes/No, default No)
- tax_reimbursement (radio: Do not mention / Give discretion / Prohibit, default Do not mention)
- administration_notes (textarea)

### Section 8: Tax Planning
- need_tax_planner (radio: Yes/No, required)
- tax_planner_name (text, show if need_tax_planner = No)
- tax_planner_phone (tel, show if need_tax_planner = No)
- tax_planner_email (email, show if need_tax_planner = No)

### Section 9: Key Assets to Be Protected
Repeatable (0-7):
- description (text)

### Section 10: Current Businesses
Repeatable (0-6):
- name (text)

### Section 11: Additional Notes
- additional_notes (textarea)

---

## LLC Questionnaire Fields

### Section 1: Client Information
- client_name (text, required)
- client_ssn (ssn format XXX-XX-XXXX, required, mask display)
- client_dob (date, required)
- client_citizenship (text, required)
- client_email (email, required)
- client_phone (tel, required)
- client_address_street (text, required)
- client_address_city (text, required)
- client_address_county (text, required)
- client_address_state (text, required)
- client_address_zip (text, required)

### Section 2: Contact Person
- contact_name (text)
- contact_email (email)
- contact_phone (tel)

### Section 3: LLC Name Selection
Note: "Provide proposed company name and two alternates."
- llc_name_first (text, required)
- llc_name_second (text, required)
- llc_name_third (text, required)

### Section 4: Assumed Names (DBA)
Repeatable (0-3):
- name (text)

### Section 5: Business Details
- services_type (textarea)
- fiscal_year (radio: Calendar Year / Other, required)
- fiscal_year_start (date, show if fiscal_year = Other)
- business_address (textarea, required)
- initial_employees (number)

### Section 6: Registered Agent
Note: "Must have physical address in Texas (no PO Box)."
- agent_name (text, required)
- agent_phone (tel, required)
- agent_email (email, required)
- agent_address (textarea, required)

### Section 7: CPA Contact
- cpa_name (text)
- cpa_phone (tel)
- cpa_email (email)
- cpa_address (textarea)

### Section 8: LLC Ownership (Members)
Note: "Ownership percentages must total 100%."
Repeatable (1+):
- name (text, required)
- phone (tel)
- email (email)
- ownership_percent (number 0-100, required, validate sum = 100)
- address (textarea)

### Section 9: Managers
Note: "Managers manage daily affairs."
Repeatable (0-2):
- name (text)
- dob (date)
- phone (tel)
- email (email)
- distribution_percent (number)
- address (textarea)

### Section 10: Officers
Note: "One person may serve in multiple capacities."

President (required):
- president_name (text, required)
- president_phone (tel)
- president_email (email)
- president_address (textarea)

Vice President:
- vp_name, vp_phone, vp_email, vp_address (all optional)

Secretary:
- secretary_name, secretary_phone, secretary_email, secretary_address (all optional)

Treasurer:
- treasurer_name, treasurer_phone, treasurer_email, treasurer_address (all optional)

---

## DocuSign Integration

### Environment Variables
```
DOCUSIGN_INTEGRATION_KEY=xxx
DOCUSIGN_SECRET_KEY=xxx
DOCUSIGN_ACCOUNT_ID=xxx
DOCUSIGN_BASE_URL=https://demo.docusign.net/restapi (use production URL for live)
```

### Create Envelope (Request Signature)
When staff clicks "Request Signature":
1. Download document from Supabase Storage
2. Call DocuSign API POST /envelopes:
   - Add document as base64
   - Add signer (client email, name)
   - Set status = "sent"
3. Store envelope_id on document record
4. Update signature_status = "pending"

### Embedded Signing
When client opens `/sign/[documentId]`:
1. Get envelope_id from document record
2. Call DocuSign API POST /envelopes/{id}/views/recipient
3. Get embeddedSigningUrl
4. Display in iframe

### Webhook Handler (Edge Function)
Create Supabase Edge Function `handle-docusign-webhook`:
On envelope-completed event:
1. Find document by docusign_envelope_id
2. Download signed PDF from DocuSign
3. Upload to Supabase Storage as signed_file_path
4. Update document: signature_status = "signed", signed_at, signed_by
5. Send confirmation email to client
6. Log audit: document.signed

---

## Stripe Integration

### Environment Variables
```
STRIPE_SECRET_KEY=xxx
STRIPE_PUBLISHABLE_KEY=xxx
STRIPE_WEBHOOK_SECRET=xxx
```

### Create Checkout Session
When client clicks "Pay Now" on invoice:
1. Call Stripe API to create checkout session:
   - amount = invoice.amount_cents
   - description = invoice.description
   - success_url = /dashboard?payment=success
   - cancel_url = /dashboard
   - metadata.invoice_id = invoice.id
2. Store stripe_checkout_session_id on invoice
3. Redirect client to Stripe checkout

### Webhook Handler (Edge Function)
Create Supabase Edge Function `handle-stripe-webhook`:
On checkout.session.completed:
1. Find invoice by stripe_checkout_session_id (from metadata)
2. Update invoice: status = "paid", paid_at = NOW()
3. Send confirmation email to client and attorney
4. Log audit: invoice.paid

---

## Resend Email Integration

### Environment Variables
```
RESEND_API_KEY=xxx
RESEND_FROM_EMAIL=notifications@wyomingtrustattorney.com
```

### Email Templates

**Invitation Email:**
Subject: You've been invited to the Wyoming Trust Attorney Client Portal
Body: Welcome message, link to /invite/[token], expiration notice

**Document Uploaded:**
Subject: New document available in your portal
Body: Document title, link to portal

**Signature Requested:**
Subject: Document ready for your signature
Body: Document title, link to sign

**Questionnaire Submitted:**
Subject: [Client Name] submitted [Type] Questionnaire
Body: Client name, link to view responses

**Invoice Created:**
Subject: New invoice from Wyoming Trust Attorney
Body: Description, amount, due date, link to pay

**Payment Received:**
Subject: Payment confirmation
Body: Invoice description, amount paid, thank you message

**Annual Meeting Reminder:**
Subject: Annual meeting reminder - Wyoming Trust Attorney
Body: Meeting date, link to reschedule via Calendly

---

## Row Level Security (RLS)

Enable RLS on all tables. Key policies:

**Staff can access everything:**
```sql
CREATE POLICY "Staff full access" ON [table]
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.role IN ('attorney', 'admin')
  )
);
```

**Clients can only access their own data:**
```sql
CREATE POLICY "Clients view own" ON clients
FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Clients view own documents" ON documents
FOR SELECT USING (
  deleted_at IS NULL
  AND EXISTS (
    SELECT 1 FROM clients 
    WHERE clients.id = documents.client_id 
    AND clients.user_id = auth.uid()
  )
);
```

---

## Initial Staff Accounts

Create these accounts on first deploy:

| Name | Email | Role |
|------|-------|------|
| Mark Pierce | [configure in env] | attorney |
| Matt Meuli | [configure in env] | attorney |
| Jonathan Feniak | [configure in env] | attorney |
| Maggie Pierce | [configure in env] | admin |

---

## Audit Logging

Log all important actions to audit_logs table:

| Action | When |
|--------|------|
| auth.login | User logs in |
| auth.logout | User logs out |
| client.created | Staff creates new client |
| client.invited | Invitation email sent |
| client.activated | Client completes registration |
| document.upload | Document uploaded |
| document.view | Document viewed |
| document.download | Document downloaded |
| document.delete | Document soft-deleted |
| document.signature_requested | DocuSign envelope created |
| document.signed | Signature completed |
| questionnaire.started | Client starts questionnaire |
| questionnaire.saved | Auto-save or manual save |
| questionnaire.submitted | Client submits |
| questionnaire.update_requested | Client requests update |
| invoice.created | Staff creates invoice |
| invoice.paid | Payment received |

---

## Responsive Design

- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Client dashboard: Stack sections vertically on mobile
- Staff client list: Convert table to cards on mobile
- Forms: Single column on mobile, two columns on desktop where appropriate
- Touch targets: Minimum 44px height for buttons/links on mobile

---

## Error Handling

- Display user-friendly error messages
- Log errors to console (production: send to error tracking)
- Retry failed API calls with exponential backoff
- Show loading states during async operations
- Optimistic updates for better UX where safe

---

## Additional Notes

1. All timestamps stored in UTC, displayed in user's local timezone
2. SSN fields masked as XXX-XX-1234 after entry, encrypted in database
3. Documents never permanently deleted (soft delete only)
4. Audit log immutable (no updates or deletes)
5. Session timeout after 24 hours of inactivity
6. All API calls require authentication (except public auth routes)
