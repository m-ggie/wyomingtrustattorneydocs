# Email Template Specifications
## Wyoming Trust Attorney Client Portal

**Version:** 1.0  
**Date:** December 26, 2025

---

## 1. Overview

All transactional emails are sent via Resend from `notifications@wyomingtrustattorney.com`.

### Email Design Principles
- Clean, professional design matching brand guidelines
- Primary color (#1E40AF) for headers and buttons
- Open Sans font family
- Mobile-responsive layouts
- Clear call-to-action buttons
- Minimal content, direct messaging

---

## 2. Email Templates

### 2.1 Client Invitation

**Trigger:** Staff creates new client account

**Subject:** You've been invited to the Wyoming Trust Attorney Client Portal

**Body:**
```
[Logo]

Welcome to Wyoming Trust Attorney

Hi [First Name],

[Staff Name] has invited you to join the Wyoming Trust Attorney client portal, where you can:

• Complete your intake questionnaire
• Review and sign documents
• Pay invoices
• Schedule meetings

[Set Up Your Account]  ← Primary button linking to /invite/[token]

This invitation expires in 7 days. If you have any questions, please contact our office.

—
Wyoming Trust Attorney
A Professional Corporation
wyomingtrustattorney.com
```

---

### 2.2 Password Reset

**Trigger:** User requests password reset

**Subject:** Reset your password - Wyoming Trust Attorney

**Body:**
```
[Logo]

Reset Your Password

Hi [First Name],

We received a request to reset your password. Click the button below to create a new password:

[Reset Password]  ← Primary button linking to /reset-password/[token]

This link expires in 1 hour.

If you didn't request this, you can safely ignore this email.

—
Wyoming Trust Attorney
```

---

### 2.3 Document Uploaded

**Trigger:** Staff uploads document to client's account

**Subject:** New document available - Wyoming Trust Attorney

**Body:**
```
[Logo]

New Document Available

Hi [First Name],

A new document has been uploaded to your client portal:

📄 [Document Title]

[View Document]  ← Primary button linking to /dashboard

—
Wyoming Trust Attorney
```

---

### 2.4 Signature Requested

**Trigger:** Staff requests signature via DocuSign

**Subject:** Document ready for your signature - Wyoming Trust Attorney

**Body:**
```
[Logo]

Document Ready for Signature

Hi [First Name],

The following document requires your signature:

📄 [Document Title]

Please review and sign at your earliest convenience.

[Sign Document]  ← Primary button linking to /sign/[documentId]

If you have any questions about this document, please contact our office before signing.

—
Wyoming Trust Attorney
```

---

### 2.5 Document Signed Confirmation

**Trigger:** DocuSign webhook confirms signature complete

**Subject:** Document signed successfully - Wyoming Trust Attorney

**Body:**
```
[Logo]

Document Signed

Hi [First Name],

Thank you for signing the following document:

📄 [Document Title]
✓ Signed on [Date] at [Time] UTC

A copy of the signed document is available in your portal.

[View in Portal]  ← Primary button linking to /dashboard

—
Wyoming Trust Attorney
```

---

### 2.6 Questionnaire Submitted (to Attorney)

**Trigger:** Client submits questionnaire

**Subject:** [Client Name] submitted [Type] Questionnaire

**Body:**
```
[Logo]

Questionnaire Submitted

[Client First Name] [Client Last Name] has submitted their [DAPT/LLC] questionnaire.

Submitted: [Date] at [Time] UTC

[View Responses]  ← Primary button linking to /dashboard/clients/[id]?tab=questionnaire

—
Wyoming Trust Attorney Client Portal
```

---

### 2.7 Questionnaire Update Request (to Attorney)

**Trigger:** Client submits update request after questionnaire submission

**Subject:** [Client Name] requests update to [Type] Questionnaire

**Body:**
```
[Logo]

Questionnaire Update Request

[Client First Name] [Client Last Name] has requested changes to their [DAPT/LLC] questionnaire.

Their message:
"[Update request text]"

Original submission: [Date]

[View Questionnaire]  ← Primary button linking to /dashboard/clients/[id]?tab=questionnaire

—
Wyoming Trust Attorney Client Portal
```

---

### 2.8 Invoice Created

**Trigger:** Staff creates invoice for client

**Subject:** New invoice from Wyoming Trust Attorney

**Body:**
```
[Logo]

New Invoice

Hi [First Name],

A new invoice has been created for your account:

[Description]
Amount: $[Amount]
Due: [Due Date]

[Pay Now]  ← Primary button linking to /pay/[invoiceId]

If you have any questions about this invoice, please contact our office.

—
Wyoming Trust Attorney
```

---

### 2.9 Payment Received (to Client)

**Trigger:** Stripe webhook confirms payment

**Subject:** Payment received - Wyoming Trust Attorney

**Body:**
```
[Logo]

Payment Confirmed

Hi [First Name],

Thank you for your payment.

[Description]
Amount paid: $[Amount]
Date: [Date]

A receipt has been sent to your email by our payment processor.

[View in Portal]  ← Primary button linking to /dashboard

—
Wyoming Trust Attorney
```

---

### 2.10 Payment Received (to Attorney)

**Trigger:** Stripe webhook confirms payment

**Subject:** Payment received from [Client Name]

**Body:**
```
[Logo]

Payment Received

[Client First Name] [Client Last Name] has paid their invoice.

[Description]
Amount: $[Amount]
Date: [Date]

[View Client]  ← Primary button linking to /dashboard/clients/[id]?tab=billing

—
Wyoming Trust Attorney Client Portal
```

---

### 2.11 Annual Meeting Reminder

**Trigger:** Scheduled job (30 days before annual_meeting_date)

**Subject:** Annual meeting reminder - Wyoming Trust Attorney

**Body:**
```
[Logo]

Annual Meeting Reminder

Hi [First Name],

This is a reminder that your annual trust meeting is coming up:

📅 [Annual Meeting Date]

Annual meetings are required to maintain your trust's compliance and protection.

[Schedule Meeting]  ← Primary button linking to Calendly

If you've already scheduled your meeting, you can disregard this reminder.

Questions? Contact our office.

—
Wyoming Trust Attorney
```

---

### 2.12 Invitation Reminder (Optional)

**Trigger:** 3 days before invitation expires (if client hasn't registered)

**Subject:** Reminder: Complete your portal registration - Wyoming Trust Attorney

**Body:**
```
[Logo]

Registration Reminder

Hi [First Name],

You were recently invited to join the Wyoming Trust Attorney client portal, but we noticed you haven't completed your registration yet.

Your invitation expires in [X] days.

[Set Up Your Account]  ← Primary button linking to /invite/[token]

If you have any questions or need assistance, please contact our office.

—
Wyoming Trust Attorney
```

---

## 3. Email Styling

### HTML Structure
```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>[Subject]</title>
</head>
<body style="margin: 0; padding: 0; background-color: #FFFCFC; font-family: 'Open Sans', Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td>
        <!-- Logo -->
        <div style="text-align: center; margin-bottom: 32px;">
          [Logo Image or Text]
        </div>
        
        <!-- Content Card -->
        <div style="background: white; border-radius: 12px; padding: 32px; border: 1px solid #E3DBE6;">
          <!-- Heading -->
          <h1 style="font-family: 'DM Serif Display', Georgia, serif; font-size: 24px; color: #161118; margin: 0 0 16px 0;">
            [Heading]
          </h1>
          
          <!-- Body -->
          <p style="font-size: 16px; line-height: 24px; color: #161118; margin: 0 0 24px 0;">
            [Body text]
          </p>
          
          <!-- Button -->
          <a href="[URL]" style="display: inline-block; background: #1E40AF; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            [Button Text]
          </a>
        </div>
        
        <!-- Footer -->
        <div style="text-align: center; margin-top: 32px; color: #887880; font-size: 14px;">
          <p style="margin: 0;">Wyoming Trust Attorney</p>
          <p style="margin: 4px 0 0 0;">A Professional Corporation</p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>
```

### Color Reference
| Element | Color |
|---------|-------|
| Background | #FFFCFC |
| Card background | #FFFFFF |
| Card border | #E3DBE6 |
| Primary button | #1E40AF |
| Heading text | #161118 |
| Body text | #161118 |
| Secondary text | #887880 |

---

## 4. Resend Implementation

### Sending an Email
```javascript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: 'Wyoming Trust Attorney <notifications@wyomingtrustattorney.com>',
  to: [clientEmail],
  subject: 'New document available - Wyoming Trust Attorney',
  html: renderedHtmlTemplate,
});
```

### Template Variables
Each template should accept a data object with the required variables:

```typescript
// Example: Document Uploaded
interface DocumentUploadedEmailData {
  firstName: string;
  documentTitle: string;
  portalUrl: string;
}
```

---

## 5. Testing Checklist

For each email template, verify:
- [ ] Renders correctly in Gmail (web)
- [ ] Renders correctly in Gmail (mobile)
- [ ] Renders correctly in Apple Mail
- [ ] Renders correctly in Outlook
- [ ] All links work and point to correct URLs
- [ ] Button is clickable and prominent
- [ ] Text is readable (font size, contrast)
- [ ] Logo displays correctly
- [ ] Falls back gracefully if images don't load
