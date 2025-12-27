export const screensContent = `# Screen Specifications
## Wyoming Trust Attorney Client Portal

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
- border border-[#887880] rounded-lg px-4 py-3 focus:border-[#1E40AF]

**Badges:**
- Pending: bg-[#ED6A5A]/10 text-[#ED6A5A] px-3 py-1 rounded-full
- Complete: bg-[#BFCC94]/20 text-[#1E40AF] px-3 py-1 rounded-full

---

## 2. Authentication Screens

### 2.1 Login Page

**Route:** \`/login\`

**Elements:**
- Logo at top
- Firm name and tagline
- Email input field
- Password input field with show/hide toggle
- Primary "Sign In" button
- Divider with "or"
- Google OAuth button
- "Forgot password?" link

**Behavior:**
- On successful login: redirect to dashboard based on role
- On error: display inline error message
- Rate limit: 5 attempts per minute

### 2.2 Accept Invitation / Set Password

**Route:** \`/invite/[token]\`

**Elements:**
- "Complete Your Registration" heading
- Email field (pre-filled, locked)
- Password field with requirements
- Confirm password field
- "Complete Registration" button
- Google OAuth option

**Behavior:**
- Token validated on page load
- If expired: show error with option to request new invite
- After completion: redirect to client dashboard

---

## 3. Staff Dashboard Screens

### 3.1 Client List Page

**Route:** \`/dashboard\` (for staff)

**Header:**
- Logo + firm name
- User menu (name, role, sign out)

**Main Content:**
- "Clients" title
- "Add New Client" button
- Search input
- Filter dropdown (All, Active, Pending, Has Balance)
- Client table:
  - Name (with added date)
  - Status badge
  - Questionnaire status
  - Doc count
  - Balance
  - Arrow to detail

### 3.2 Add New Client Modal

**Fields:**
- First Name (required)
- Last Name (required)
- Email (required)
- Phone (optional)
- Assign Questionnaire dropdown (DAPT, LLC, Both, None)

**Actions:**
- Cancel
- "Create & Send Invite"

### 3.3 Client Detail Page

**Route:** \`/dashboard/clients/[id]\`

**Header Section:**
- Back link
- Client name + status badge
- Email • Phone
- Added date + invited by
- Annual meeting date with Edit button

**Tabs:**

1. **Documents Tab**
   - "Upload Document" button
   - Document list with: title, uploaded by/date, status, actions
   - Archived Documents section (collapsed)

2. **Questionnaire Tab**
   - Type + status + submitted date
   - All responses by section
   - Update Requests section

3. **Billing Tab**
   - "Create Invoice" button
   - Current Balance
   - Invoice list with status and actions

4. **Activity Tab**
   - Chronological audit log

---

## 4. Client Dashboard

### 4.1 Main Dashboard

**Route:** \`/dashboard\` (for clients)

**Sections (single scrollable page):**

**1. Welcome**
- "Welcome back, [First Name]"

**2. Action Items** (prominent, top)
- Three cards:
  - 📝 Sign [X] Documents → [Sign Now]
  - 📋 Complete Questionnaire → [Continue]
  - 💳 Pay Balance $X → [Pay Now]
- If none: "✓ You're all caught up!"

**3. Annual Meeting**
- Date (or "Not yet scheduled")
- [Book a Time] button
- Warning if within 30 days

**4. Documents**
- List with: title, status, [View] [Sign/Download]
- Pending signatures highlighted

**5. Questionnaires**
- Status (Not Started / In Progress % / Submitted)
- Action button

**6. Billing**
- Outstanding balance + [Pay Now]
- Invoice list

**7. Schedule**
- Calendly embed

### 4.2 Document Signing

**Route:** \`/sign/[documentId]\`

- Back link
- Document title
- DocuSign iframe (full width)

### 4.3 Questionnaire Form

**Route:** \`/questionnaire/[type]\`

**Header:**
- Title
- Progress bar
- [Save Draft] button

**Navigation:**
- Section list (sidebar/dropdown)
- Each shows completion status

**Form Area:**
- Section title + helper text
- Form fields
- Repeatable groups with Add/Remove
- Previous/Next buttons

**Behavior:**
- Auto-save on field blur
- Validation on section change

### 4.4 Questionnaire Review

**Route:** \`/questionnaire/[type]/review\`

- All sections read-only
- [Edit] link per section
- Confirmation checkbox
- [Back to Edit] and [Submit] buttons

### 4.5 Submitted Questionnaire

**Route:** \`/questionnaire/[type]/submitted\`

- Success banner with date
- All responses read-only
- "Need to Make a Change?" section
- Previous update requests listed

---

## 5. Responsive Design

### Breakpoints

| Name | Width | Changes |
|------|-------|---------|
| Mobile | < 640px | Single column, stacked |
| Tablet | 640-1024px | Two column where appropriate |
| Desktop | > 1024px | Full layout |

### Mobile Adaptations

- Action items stack vertically
- Sections become accordions
- Tables become cards
- Touch targets minimum 44px

---

## 6. States

### Loading
- Skeleton loaders for lists
- Spinner for actions
- "Loading..." messages

### Error
- Error icon + message
- "Try Again" button

### Empty
- Contextual icon
- Friendly message
- Next action suggestion

### Success Toasts
- Green background
- Auto-dismiss 5 seconds

### Error Toasts
- Coral background
- Manual dismiss required
`;
