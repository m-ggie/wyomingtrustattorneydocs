export const emailsContent = `# Email Template Specifications
## Wyoming Trust Attorney Client Portal

---

## 1. Overview

All transactional emails sent via **Resend** from:
\`notifications@wyomingtrustattorney.com\`

### Design Principles
- Clean, professional design
- Primary color (#1E40AF) for headers and buttons
- Open Sans font family
- Mobile-responsive
- Clear call-to-action buttons

---

## 2. Email Templates

### 2.1 Client Invitation

**Trigger:** Staff creates new client account

**Subject:** You've been invited to the Wyoming Trust Attorney Client Portal

---

### 2.2 Password Reset

**Trigger:** User requests password reset

**Subject:** Reset your password - Wyoming Trust Attorney

---

### 2.3 Document Uploaded

**Trigger:** Staff uploads document to client's account

**Subject:** New document available - Wyoming Trust Attorney

---

### 2.4 Signature Requested

**Trigger:** Staff requests signature via DocuSign

**Subject:** Document ready for your signature - Wyoming Trust Attorney

---

### 2.5 Document Signed Confirmation

**Trigger:** DocuSign webhook confirms signature

**Subject:** Document signed successfully - Wyoming Trust Attorney

---

### 2.6 Questionnaire Submitted (to Attorney)

**Trigger:** Client submits questionnaire

**Subject:** [Client Name] submitted [Type] Questionnaire

---

### 2.7 Questionnaire Update Request (to Attorney)

**Trigger:** Client submits update request

**Subject:** [Client Name] requests update to [Type] Questionnaire

---

### 2.8 Invoice Created

**Trigger:** Staff creates invoice

**Subject:** New invoice from Wyoming Trust Attorney

---

### 2.9 Payment Received (to Client)

**Trigger:** Stripe webhook confirms payment

**Subject:** Payment received - Wyoming Trust Attorney

---

### 2.10 Payment Received (to Attorney)

**Trigger:** Stripe webhook confirms payment

**Subject:** Payment received from [Client Name]

---

### 2.11 Annual Meeting Reminder

**Trigger:** Scheduled job (30 days before annual_meeting_date)

**Subject:** Annual meeting reminder - Wyoming Trust Attorney

---

## 3. Email Styling

### Color Reference
| Element | Color |
|---------|-------|
| Background | #FFFCFC |
| Card | #FFFFFF |
| Card border | #E3DBE6 |
| Button | #1E40AF |
| Heading | #161118 |
| Body text | #161118 |
| Footer | #887880 |

### HTML Structure
- Max width: 600px
- Card with rounded corners and border
- Primary button for CTA
- Footer with firm name

---

## 4. Implementation

\`\`\`javascript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: 'Wyoming Trust Attorney <notifications@wyomingtrustattorney.com>',
  to: [recipientEmail],
  subject: 'Subject line here',
  html: renderedTemplate,
});
\`\`\`

---

## 5. Testing Checklist

For each template verify:
- [ ] Renders in Gmail (web + mobile)
- [ ] Renders in Apple Mail
- [ ] Renders in Outlook
- [ ] All links work
- [ ] Button is clickable
- [ ] Text is readable
- [ ] Logo displays
- [ ] Graceful fallback if images fail
`;
