# Technical Architecture Document
## Wyoming Trust Attorney Client Portal

**Version:** 1.0  
**Date:** December 26, 2025  
**Author:** Maggie Pierce

---

## 1. System Overview

### 1.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT BROWSER                                  │
│                         app.wyomingtrustattorney.com                        │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ HTTPS
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND APPLICATION                               │
│                          (React / Next.js on Vercel)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │  Auth Pages  │  │ Staff Dash   │  │ Client Dash  │  │ Questionnaire │    │
│  │  - Login     │  │ - Client List│  │ - Actions    │  │    Forms     │    │
│  │  - Register  │  │ - Documents  │  │ - Documents  │  │ - DAPT       │    │
│  │  - Reset PW  │  │ - Billing    │  │ - Billing    │  │ - LLC        │    │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
                    ▼                 ▼                 ▼
┌───────────────────────┐ ┌───────────────────┐ ┌───────────────────────────┐
│       SUPABASE        │ │      RESEND       │ │     EXTERNAL SERVICES     │
│  (Backend Platform)   │ │  (Email Service)  │ │                           │
│ ┌───────────────────┐ │ │                   │ │  ┌─────────────────────┐  │
│ │   PostgreSQL DB   │ │ │ • Invitation      │ │  │      DocuSign       │  │
│ │   - users         │ │ │ • Notifications   │ │  │  • Create envelope  │  │
│ │   - clients       │ │ │ • Reminders       │ │  │  • Embedded signing │  │
│ │   - documents     │ │ │                   │ │  │  • Webhooks         │  │
│ │   - questionnaires│ │ └───────────────────┘ │  └─────────────────────┘  │
│ │   - invoices      │ │                       │                           │
│ │   - audit_logs    │ │                       │  ┌─────────────────────┐  │
│ └───────────────────┘ │                       │  │       Stripe        │  │
│ ┌───────────────────┐ │                       │  │  • Payment intents  │  │
│ │   Supabase Auth   │ │                       │  │  • Checkout         │  │
│ │   - Email/PW      │ │                       │  │  • Webhooks         │  │
│ │   - Google OAuth  │ │                       │  └─────────────────────┘  │
│ │   - Invitations   │ │                       │                           │
│ └───────────────────┘ │                       │  ┌─────────────────────┐  │
│ ┌───────────────────┐ │                       │  │      Calendly       │  │
│ │  Supabase Storage │ │                       │  │  • Embed widget     │  │
│ │   - Documents     │ │                       │  │  (no API needed)    │  │
│ │   - Signed PDFs   │ │                       │  └─────────────────────┘  │
│ └───────────────────┘ │                       │                           │
│ ┌───────────────────┐ │                       └───────────────────────────┘
│ │  Edge Functions   │ │
│ │   - Webhooks      │ │
│ │   - Scheduled     │ │
│ └───────────────────┘ │
└───────────────────────┘
```

### 1.2 Data Flow Diagrams

#### Authentication Flow
```
┌────────┐     ┌─────────────┐     ┌──────────────┐     ┌────────────┐
│ Staff  │────▶│ Create      │────▶│ Supabase     │────▶│ Send       │
│        │     │ Client      │     │ creates user │     │ Invitation │
└────────┘     └─────────────┘     └──────────────┘     │ via Resend │
                                                         └─────┬──────┘
                                                               │
┌────────┐     ┌─────────────┐     ┌──────────────┐           │
│ Client │◀────│ Dashboard   │◀────│ Set Password │◀──────────┘
│ Active │     │ Access      │     │ Complete Reg │     Click Link
└────────┘     └─────────────┘     └──────────────┘
```

#### Document Signing Flow
```
┌────────┐     ┌─────────────┐     ┌──────────────┐     ┌────────────┐
│ Staff  │────▶│ Upload PDF  │────▶│ Store in     │────▶│ Create     │
│        │     │ to Portal   │     │ Supabase     │     │ DocuSign   │
└────────┘     └─────────────┘     └──────────────┘     │ Envelope   │
                                                         └─────┬──────┘
                                                               │
                                                               ▼
┌────────┐     ┌─────────────┐     ┌──────────────┐     ┌────────────┐
│ Signed │◀────│ Store       │◀────│ DocuSign     │◀────│ Client     │
│ Doc in │     │ Signed PDF  │     │ Webhook      │     │ Signs in   │
│ Portal │     │ in Supabase │     │ Received     │     │ Embed      │
└────────┘     └─────────────┘     └──────────────┘     └────────────┘
```

#### Questionnaire Flow
```
┌────────┐     ┌─────────────┐     ┌──────────────┐
│ Staff  │────▶│ Assign      │────▶│ Client       │
│        │     │ Questionnaire│     │ Notified    │
└────────┘     └─────────────┘     └──────────────┘
                                          │
                                          ▼
┌────────┐     ┌─────────────┐     ┌──────────────┐
│ Staff  │◀────│ Email       │◀────│ Client       │
│ Reviews│     │ Notification│     │ Submits      │
└────────┘     └─────────────┘     └──────────────┘
                                          ▲
                                          │ Auto-save
                                   ┌──────┴───────┐
                                   │ Client fills │
                                   │ out form     │
                                   └──────────────┘
```

#### Payment Flow
```
┌────────┐     ┌─────────────┐     ┌──────────────┐
│ Staff  │────▶│ Create      │────▶│ Client       │
│        │     │ Invoice     │     │ Notified     │
└────────┘     └─────────────┘     └──────────────┘
                                          │
                                          ▼
┌────────┐     ┌─────────────┐     ┌──────────────┐     ┌────────────┐
│ Invoice│◀────│ Webhook     │◀────│ Stripe       │◀────│ Client     │
│ Marked │     │ Updates     │     │ Processes    │     │ Pays via   │
│ Paid   │     │ Status      │     │ Payment      │     │ Checkout   │
└────────┘     └─────────────┘     └──────────────┘     └────────────┘
```

---

## 2. Component Details

### 2.1 Frontend Application

#### Technology
- **Framework:** React with Next.js (generated via Lovable)
- **Styling:** Tailwind CSS with custom theme (brand colors)
- **State Management:** React Query for server state, React Context for UI state
- **Routing:** Next.js App Router
- **Forms:** React Hook Form with Zod validation

#### Deployment
- **Platform:** Vercel (recommended) or Netlify
- **Build:** Automatic on git push
- **Environment Variables:** Managed via Vercel dashboard

### 2.2 Supabase Backend

#### Database (PostgreSQL)
All tables, relationships, and RLS policies defined in Database Schema document.

#### Authentication
- **Primary:** Email/Password
- **Secondary:** Google OAuth (restricted to pre-registered emails)
- **Magic Links:** Used for invitations and password reset

#### Storage
- **Bucket:** `documents`
- **Structure:** `/{client_id}/{document_id}/filename.pdf`
- **Access:** RLS policies enforce client can only access their own documents

#### Edge Functions
| Function | Trigger | Purpose |
|----------|---------|---------|
| `handle-docusign-webhook` | HTTP POST | Process DocuSign signature events |
| `handle-stripe-webhook` | HTTP POST | Process Stripe payment events |
| `send-annual-meeting-reminders` | Cron (daily) | Check and send 30-day reminders |

### 2.3 External Service Integrations

#### DocuSign
- **Plan Required:** Standard or higher (for API access)
- **Integration Type:** REST API + Webhooks
- **Signing Method:** Embedded signing (in-app iframe)

**Key API Calls:**
| Endpoint | Purpose |
|----------|---------|
| `POST /envelopes` | Create new signing envelope |
| `POST /envelopes/{id}/views/recipient` | Get embedded signing URL |
| `GET /envelopes/{id}/documents/{docId}` | Download signed document |

**Webhook Events:**
| Event | Action |
|-------|--------|
| `envelope-completed` | Download signed doc, update status |
| `recipient-completed` | Update individual signer status |

#### Stripe
- **Integration Type:** Stripe.js + Webhooks
- **Checkout Method:** Stripe-hosted Checkout page (simpler) or embedded

**Key API Calls:**
| Endpoint | Purpose |
|----------|---------|
| `POST /checkout/sessions` | Create payment session |
| `GET /checkout/sessions/{id}` | Retrieve session details |

**Webhook Events:**
| Event | Action |
|-------|--------|
| `checkout.session.completed` | Mark invoice as paid |
| `payment_intent.payment_failed` | Log failure, notify staff |

#### Resend
- **Integration Type:** REST API
- **Sending Domain:** notifications@wyomingtrustattorney.com

**Email Types:**
| Template | Trigger |
|----------|---------|
| `invitation` | Staff creates new client |
| `password-reset` | User requests reset |
| `document-uploaded` | Staff uploads document |
| `signature-requested` | Staff requests signature |
| `questionnaire-submitted` | Client submits form |
| `invoice-created` | Staff creates invoice |
| `payment-received` | Stripe webhook |
| `annual-meeting-reminder` | Cron job (30 days before) |

#### Calendly
- **Integration Type:** Embed only (no API)
- **Implementation:** `<iframe>` with scheduling link
- **Pre-fill:** URL parameters for name/email if supported

---

## 3. Security Architecture

### 3.1 Authentication Security

| Measure | Implementation |
|---------|----------------|
| Password Hashing | bcrypt via Supabase Auth |
| Session Tokens | Secure, httpOnly cookies |
| Token Expiry | 24 hours, refresh token rotation |
| Rate Limiting | Supabase built-in (10 requests/minute on auth) |
| CSRF Protection | SameSite cookies + CSRF tokens |

### 3.2 Authorization (Row Level Security)

```sql
-- Example RLS Policy: Clients can only see their own documents
CREATE POLICY "Clients view own documents" ON documents
  FOR SELECT USING (
    auth.uid() = client_user_id
    OR 
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role IN ('attorney', 'admin')
    )
  );
```

### 3.3 Data Protection

| Data Type | Protection |
|-----------|------------|
| Passwords | Never stored (hashed by Supabase) |
| SSN | Encrypted at rest, masked in UI (XXX-XX-1234) |
| Documents | Encrypted at rest in Supabase Storage |
| Database | Encrypted at rest (Supabase managed) |
| In Transit | TLS 1.3 (HTTPS only) |

### 3.4 Audit Logging

All sensitive actions are logged to `audit_logs` table:
- Document uploads, views, downloads, deletes
- Login attempts (success and failure)
- Permission changes
- Invoice creation and payments
- Questionnaire submissions

---

## 4. Infrastructure

### 4.1 Environments

| Environment | Purpose | URL |
|-------------|---------|-----|
| Development | Local development | localhost:3000 |
| Staging | Testing before production | staging.app.wyomingtrustattorney.com |
| Production | Live application | app.wyomingtrustattorney.com |

### 4.2 DNS Configuration

```
Type  Name                              Value
A     app.wyomingtrustattorney.com     [Vercel IP]
CNAME www.app.wyomingtrustattorney.com app.wyomingtrustattorney.com
```

### 4.3 Environment Variables

| Variable | Service | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase | Public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase | Server-side only |
| `DOCUSIGN_INTEGRATION_KEY` | DocuSign | API integration key |
| `DOCUSIGN_SECRET_KEY` | DocuSign | API secret |
| `DOCUSIGN_ACCOUNT_ID` | DocuSign | Account identifier |
| `STRIPE_SECRET_KEY` | Stripe | Server-side key |
| `STRIPE_PUBLISHABLE_KEY` | Stripe | Client-side key |
| `STRIPE_WEBHOOK_SECRET` | Stripe | Webhook verification |
| `RESEND_API_KEY` | Resend | Email API key |

---

## 5. Deployment Pipeline

### 5.1 CI/CD Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Code    │────▶│  Build   │────▶│  Test    │────▶│  Deploy  │
│  Push    │     │  (Vercel)│     │  (Auto)  │     │  (Auto)  │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
```

### 5.2 Deployment Checklist

- [ ] Environment variables configured
- [ ] Supabase project created and schema migrated
- [ ] Resend domain verified
- [ ] DocuSign app created and credentials obtained
- [ ] Stripe account connected
- [ ] SSL certificate provisioned (automatic via Vercel)
- [ ] Webhook endpoints configured in DocuSign and Stripe

---

## 6. Monitoring & Maintenance

### 6.1 Monitoring

| Aspect | Tool | Purpose |
|--------|------|---------|
| Uptime | Vercel Analytics | Monitor availability |
| Errors | Sentry (optional) | Track frontend errors |
| Database | Supabase Dashboard | Query performance, storage |
| Emails | Resend Dashboard | Delivery status |

### 6.2 Backup Strategy

| Data | Frequency | Retention | Method |
|------|-----------|-----------|--------|
| Database | Daily | 30 days | Supabase automatic |
| Documents | Real-time | Indefinite | Supabase Storage (redundant) |
| Audit Logs | Never deleted | Indefinite | Part of database |

### 6.3 Maintenance Tasks

| Task | Frequency | Automated |
|------|-----------|-----------|
| Database backups | Daily | Yes |
| SSL renewal | Before expiry | Yes (Vercel) |
| Dependency updates | Monthly | No (manual review) |
| Security patches | As needed | No (manual review) |
