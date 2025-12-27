export const architectureContent = `# Technical Architecture Document
## Wyoming Trust Attorney Client Portal

**Version:** 1.0  
**Date:** December 26, 2025

---

## 1. System Overview

### 1.1 Architecture Diagram

\`\`\`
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
\`\`\`

---

## 2. Data Flow Diagrams

### Authentication Flow
\`\`\`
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
\`\`\`

### Document Signing Flow
\`\`\`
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
\`\`\`

### Payment Flow
\`\`\`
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
\`\`\`

---

## 3. Component Details

### 3.1 Frontend Application

| Aspect | Technology |
|--------|------------|
| Framework | React with Next.js |
| Styling | Tailwind CSS with custom theme |
| State Management | React Query + React Context |
| Routing | Next.js App Router |
| Forms | React Hook Form + Zod validation |
| Deployment | Vercel |

### 3.2 Supabase Backend

| Component | Purpose |
|-----------|---------|
| PostgreSQL | Primary database |
| Supabase Auth | User authentication (email/password + OAuth) |
| Supabase Storage | Document file storage |
| Edge Functions | Webhook handlers, scheduled tasks |
| Row Level Security | Access control at database level |

### 3.3 External Service Integrations

#### DocuSign
| Aspect | Details |
|--------|---------|
| Plan Required | Standard or higher (API access) |
| Integration | REST API + Webhooks |
| Signing Method | Embedded signing (iframe) |

**Key API Calls:**
- \`POST /envelopes\` — Create signing envelope
- \`POST /envelopes/{id}/views/recipient\` — Get embedded signing URL
- \`GET /envelopes/{id}/documents/{docId}\` — Download signed document

#### Stripe
| Aspect | Details |
|--------|---------|
| Integration | Stripe.js + Webhooks |
| Checkout | Stripe-hosted Checkout page |

**Webhook Events:**
- \`checkout.session.completed\` — Mark invoice as paid

#### Resend
| Aspect | Details |
|--------|---------|
| Sending Domain | notifications@wyomingtrustattorney.com |

---

## 4. Security Architecture

### 4.1 Authentication Security

| Measure | Implementation |
|---------|----------------|
| Password Hashing | bcrypt via Supabase Auth |
| Session Tokens | Secure, httpOnly cookies |
| Token Expiry | 24 hours, refresh token rotation |
| Rate Limiting | 10 requests/minute on auth endpoints |
| CSRF Protection | SameSite cookies + CSRF tokens |

### 4.2 Row Level Security (RLS)

\`\`\`sql
-- Example: Clients can only see their own documents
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
\`\`\`

### 4.3 Data Protection

| Data Type | Protection |
|-----------|------------|
| Passwords | Never stored (hashed by Supabase) |
| SSN | Encrypted at rest, masked in UI |
| Documents | Encrypted at rest in Supabase Storage |
| In Transit | TLS 1.3 (HTTPS only) |

---

## 5. Environment Variables

| Variable | Service | Description |
|----------|---------|-------------|
| \`NEXT_PUBLIC_SUPABASE_URL\` | Supabase | Project URL |
| \`NEXT_PUBLIC_SUPABASE_ANON_KEY\` | Supabase | Public anon key |
| \`SUPABASE_SERVICE_ROLE_KEY\` | Supabase | Server-side only |
| \`DOCUSIGN_INTEGRATION_KEY\` | DocuSign | API integration key |
| \`DOCUSIGN_SECRET_KEY\` | DocuSign | API secret |
| \`DOCUSIGN_ACCOUNT_ID\` | DocuSign | Account identifier |
| \`STRIPE_SECRET_KEY\` | Stripe | Server-side key |
| \`STRIPE_PUBLISHABLE_KEY\` | Stripe | Client-side key |
| \`STRIPE_WEBHOOK_SECRET\` | Stripe | Webhook verification |
| \`RESEND_API_KEY\` | Resend | Email API key |

---

## 6. Backup & Recovery

| Data | Frequency | Retention | Method |
|------|-----------|-----------|--------|
| Database | Daily | 30 days | Supabase automatic |
| Documents | Real-time | Indefinite | Supabase Storage (redundant) |
| Audit Logs | Never deleted | Indefinite | Part of database |
`;
