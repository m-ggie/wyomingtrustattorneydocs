# Screen Specifications
## Wyoming Trust Attorney Client Portal

**Version:** 1.0  
**Date:** December 26, 2025

---

## 1. Design System

### 1.1 Color Palette

| Name | Hex | Usage |
|------|-----|-------|
| Primary Blue | #1E40AF | Headers, buttons, links, primary actions |
| Sage Green | #BFCC94 | Success states, secondary accents |
| Lavender | #E3DBE6 | Light backgrounds, cards |
| Coral | #ED6A5A | Alerts, warnings, urgent actions, badges |
| Near Black | #161118 | Primary text |
| Mauve Gray | #887880 | Secondary text, borders |
| Off White | #FFFCFC | Page backgrounds |

### 1.2 Typography

| Element | Font | Weight | Size |
|---------|------|--------|------|
| H1 | DM Serif Display | Regular | 32px |
| H2 | DM Serif Display | Regular | 24px |
| H3 | DM Serif Display | Regular | 20px |
| Body | Open Sans | Regular | 16px |
| Body Small | Open Sans | Regular | 14px |
| Label | Open Sans | SemiBold | 14px |
| Button | Open Sans | SemiBold | 16px |

### 1.3 Component Styles

**Buttons:**
- Primary: bg-[#1E40AF] text-white rounded-lg px-6 py-3
- Secondary: border-2 border-[#1E40AF] text-[#1E40AF] rounded-lg px-6 py-3
- Danger: bg-[#ED6A5A] text-white rounded-lg px-6 py-3

**Cards:**
- bg-white rounded-xl shadow-sm border border-[#E3DBE6] p-6

**Input Fields:**
- border border-[#887880] rounded-lg px-4 py-3 focus:border-[#1E40AF] focus:ring-2 focus:ring-[#1E40AF]/20

**Badges:**
- Pending: bg-[#ED6A5A]/10 text-[#ED6A5A] px-3 py-1 rounded-full text-sm
- Complete: bg-[#BFCC94]/20 text-[#1E40AF] px-3 py-1 rounded-full text-sm

---

## 2. Authentication Screens

### 2.1 Login Page

**Route:** `/login`

**Layout:**
- Centered card on page
- Logo at top
- Firm name and tagline
- Email input field
- Password input field with show/hide toggle
- Primary "Sign In" button
- Divider with "or"
- Google OAuth button
- "Forgot password?" link

**Behavior:**
- On successful login: redirect to appropriate dashboard based on role
- On error: display inline error message below form
- Rate limit: 5 attempts per minute

---

### 2.2 Accept Invitation / Set Password

**Route:** `/invite/[token]`

**Layout:**
- Centered card
- "Complete Your Registration" heading
- Explanation text
- Email field (pre-filled, locked)
- Password field with requirements
- Confirm password field
- "Complete Registration" button
- Google OAuth option

**Behavior:**
- Token validated on page load
- If expired/invalid: show error with option to request new invite
- After completion: redirect to client dashboard

---

### 2.3 Forgot Password

**Route:** `/forgot-password`

**Layout:**
- Email input
- "Send Reset Link" button
- "Back to Sign In" link

---

## 3. Staff Dashboard Screens

### 3.1 Staff Dashboard - Client List

**Route:** `/dashboard` (for staff users)

**Header:**
- Logo
- Firm name
- User menu (dropdown with name, role, sign out)
- Settings icon

**Main Content:**
- Page title "Clients"
- "Add New Client" button (primary, top right)
- Search input
- Filter dropdown (All, Active, Pending, Has Balance)
- Client table with columns:
  - Name (with "Added [date]" subtitle)
  - Status (Active/Pending indicator)
  - Questionnaire (type + status)
  - Docs (count)
  - Balance (amount)
  - Arrow to view detail

**Behavior:**
- Click row or arrow to view client detail
- Search filters in real-time
- Sort by clicking column headers

---

### 3.2 Staff - Add New Client Modal

**Trigger:** "Add New Client" button

**Fields:**
- First Name (required)
- Last Name (required)
- Email (required)
- Phone (optional)
- Assign Questionnaire dropdown (DAPT, LLC, Both, None)

**Actions:**
- Cancel button
- "Create & Send Invite" button (primary)

**Behavior:**
- Validates email format
- On submit: creates client record, sends invitation email
- Shows success toast with confirmation

---

### 3.3 Staff - Client Detail View

**Route:** `/dashboard/clients/[id]`

**Header Section:**
- Back link "← Back to Clients"
- Client name (large)
- Status badge
- Email and phone
- "Added [date] by [staff name]"
- Annual meeting date with Edit button

**Tabs:**
1. Documents
2. Questionnaire
3. Billing
4. Activity

**Documents Tab:**
- "Upload Document" button
- Document list showing:
  - File icon + title
  - "Uploaded by [name] • [date] [time] UTC"
  - Status (Pending Signature / Signed on [date] / For Review Only)
  - Actions: View, Download, Request Signature (if applicable), Delete
- Archived Documents section (collapsible)

**Questionnaire Tab:**
- Questionnaire type and status
- Submitted date (if submitted)
- All responses displayed read-only by section
- Update Requests section (collapsible)
  - Each request shows date, text, "Mark as Reviewed" button

**Billing Tab:**
- "Create Invoice" button
- Current Balance display
- Invoice list showing:
  - Invoice ID, description
  - Created date, due date
  - Amount, status
  - Actions: Send Reminder, Mark as Paid, Cancel

**Activity Tab:**
- Chronological list of all actions
- Each entry shows: action type, timestamp, user who performed it

---

### 3.4 Staff - Upload Document Modal

**Fields:**
- Drag-and-drop zone for PDF
- Document Title (required)
- Checkbox: "This document requires a signature"

**Actions:**
- Cancel
- Upload

---

### 3.5 Staff - Create Invoice Modal

**Fields:**
- Description (required)
- Amount (required, currency input)
- Due Date (date picker)

**Actions:**
- Cancel
- Create Invoice

---

## 4. Client Dashboard Screens

### 4.1 Client Dashboard - Main View

**Route:** `/dashboard` (for client users)

**Header:**
- Logo
- Firm name
- User menu

**Welcome Section:**
- "Welcome back, [First Name]"

**Action Items Section:**
- Highlighted cards for pending items:
  - Sign [X] Documents → Sign Now button
  - Complete Questionnaire → Continue button
  - Pay Balance [$X] → Pay Now button
- If no action items: "You're all caught up!" message

**Annual Meeting Section:**
- Display next meeting date
- "Book a Time" button (links to Calendly)
- If no date: "Not yet scheduled"
- Warning if within 30 days

**Documents Section:**
- List of all documents
- Each shows: title, status, actions (View, Sign/Download)
- Pending signatures highlighted with coral badge

**Questionnaires Section:**
- Status (Not Started / In Progress % / Submitted)
- "Continue" or "View Responses" button

**Billing Section:**
- Outstanding balance
- "Pay Now" button
- Invoice list with status

**Schedule Section:**
- Calendly embed iframe

---

### 4.2 Client - DocuSign Embedded Signing

**Route:** `/sign/[documentId]`

**Layout:**
- Back link to dashboard
- Document title
- DocuSign iframe (full width, ~600px height)

**Behavior:**
- Loads DocuSign signing session
- On completion: redirect to dashboard with success toast
- Webhook updates document status automatically

---

### 4.3 Client - Questionnaire Form

**Route:** `/questionnaire/[type]`

**Header:**
- Questionnaire title
- Progress bar with percentage
- "Save Draft" button

**Navigation:**
- Section list (left sidebar on desktop, dropdown on mobile)
- Each section shows: name, status (complete/current/not started)

**Form Area:**
- Section title
- Helper text/notes where applicable
- Form fields appropriate to section
- Repeatable groups have "Add Another" button
- Previous/Next navigation at bottom

**Field Types:**
- Text input
- Text area
- Date picker
- Radio buttons
- Checkboxes
- Repeatable groups

**Behavior:**
- Auto-save on field blur
- Validation on section change
- Can navigate freely between sections

---

### 4.4 Client - Questionnaire Review & Submit

**Route:** `/questionnaire/[type]/review`

**Layout:**
- All sections displayed read-only
- Each section has "Edit" link
- Confirmation checkbox: "I confirm all information is accurate"
- "Back to Edit" and "Submit Questionnaire" buttons

---

### 4.5 Client - Submitted Questionnaire View

**Route:** `/questionnaire/[type]/submitted`

**Layout:**
- Success banner with submitted date
- All responses displayed read-only
- "Need to Make a Change?" section:
  - Text area for describing updates
  - "Submit Update Request" button
- Previous update requests listed with status

---

## 5. Responsive Design Notes

### 5.1 Breakpoints

| Name | Width | Layout Changes |
|------|-------|----------------|
| Mobile | < 640px | Single column, stacked cards |
| Tablet | 640-1024px | Two column where appropriate |
| Desktop | > 1024px | Full layout as shown |

### 5.2 Mobile Adaptations

**Client Dashboard (Mobile):**
- Action items stack vertically (1 per row)
- Sections collapse to expandable accordions
- Fixed bottom nav for primary actions
- Full-width buttons

**Questionnaire (Mobile):**
- One field per row
- Section navigation becomes dropdown
- Progress bar simplified
- Larger touch targets (min 44px)

**Staff Dashboard (Mobile):**
- Client list becomes cards instead of table
- Filters in slide-out drawer
- Client detail tabs become accordion sections

---

## 6. Loading & Error States

### 6.1 Loading States

- Use skeleton loaders for lists
- Spinner for actions (save, submit)
- "Loading your documents..." message with animated dots
- Optimistic updates where safe

### 6.2 Error States

- Error icon with message
- "Something went wrong" heading
- Specific error description
- "Try Again" button
- Support contact for persistent issues

### 6.3 Empty States

**No Documents:**
- Document icon
- "No documents yet"
- "Your attorney will upload documents here when they're ready for review."

**No Action Items:**
- Checkmark icon
- "You're all caught up!"
- "No pending actions at this time."

**No Invoices:**
- Invoice icon
- "No invoices yet"
- "Invoices will appear here when created by your attorney."

---

## 7. Toast Notifications

**Success:**
- Green background (#BFCC94)
- Checkmark icon
- Auto-dismiss after 5 seconds
- Examples: "Document uploaded", "Questionnaire submitted", "Payment successful"

**Error:**
- Coral background (#ED6A5A)
- X icon
- Requires manual dismiss
- Examples: "Upload failed", "Payment declined"

**Info:**
- Blue background (#1E40AF)
- Info icon
- Auto-dismiss after 5 seconds
- Examples: "Your draft has been saved"

---

## 8. Confirmation Dialogs

**Delete Document:**
- Title: "Delete Document"
- Message: "Are you sure you want to delete [document name]? This action can be undone by an administrator."
- Actions: Cancel (secondary), Delete (danger)

**Submit Questionnaire:**
- Title: "Submit Questionnaire"
- Message: "Once submitted, you won't be able to edit your responses. Are you sure you're ready to submit?"
- Actions: Cancel (secondary), Submit (primary)

**Deactivate Client:**
- Title: "Deactivate Client"
- Message: "This will prevent [client name] from accessing their portal. You can reactivate them later."
- Actions: Cancel (secondary), Deactivate (danger)
