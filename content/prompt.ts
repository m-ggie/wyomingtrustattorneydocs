export const promptContent = `# Development Prompt
## Wyoming Trust Attorney Client Portal

This is the complete prompt used to generate the application in Lovable.

---

## Quick Reference

### Tech Stack
| Component | Technology |
|-----------|------------|
| Frontend | React / Next.js |
| Backend | Supabase |
| E-Signatures | DocuSign API |
| Payments | Stripe |
| Emails | Resend |
| Scheduling | Calendly embed |

### User Roles
| Role | Access |
|------|--------|
| Attorney | Full access to all clients |
| Admin | Full access to all clients |
| Client | Own data only |

### Initial Staff Accounts
| Name | Email | Role |
|------|-------|------|
| Mark Pierce | mpierce@wyomingtrustattorney.com | Attorney |
| Matt Meuli | matt@wyomingassetprotectiontrust.com | Attorney |
| Jonathan Feniak | jnf@feniak.com | Attorney |
| Maggie Pierce | maggie@wyomingtrustattorney.com | Admin |

### Test Client Account
| Name | Email |
|------|-------|
| Andrew | andrew@companysage.com |

---

## Key Features

### Authentication
- Invitation-only registration
- Email/password + Google OAuth
- 7-day invitation expiry
- Password reset via email

### Documents
- Upload PDF to client accounts
- Soft delete with audit trail
- DocuSign embedded signing
- Automatic signed doc retrieval

### Questionnaires
- DAPT and LLC types
- Auto-save progress
- Conditional fields
- Repeatable sections
- Post-submission update requests

### Billing
- Create invoices
- Stripe checkout
- Payment status tracking
- Email notifications

### Audit Trail
- All actions logged
- Uploaded by / timestamp
- Deleted by / timestamp
- Signed by / timestamp

---

## Database Tables

1. **users** — All accounts (staff + clients)
2. **clients** — Client profiles
3. **documents** — Uploaded files
4. **questionnaire_assignments** — Form assignments
5. **questionnaire_updates** — Post-submission requests
6. **invoices** — Billing records
7. **audit_logs** — Activity log

---

## Environment Variables

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DOCUSIGN_INTEGRATION_KEY=
DOCUSIGN_SECRET_KEY=
DOCUSIGN_ACCOUNT_ID=
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
RESEND_API_KEY=
\`\`\`

---

## Full Prompt

The complete Lovable prompt (~23KB) includes:

1. Project overview and tech stack
2. Design system (colors, typography, components)
3. Complete database schema with SQL
4. Authentication flow details
5. All page routes and components
6. Staff dashboard specifications
7. Client dashboard specifications
8. DAPT questionnaire (all fields)
9. LLC questionnaire (all fields)
10. DocuSign integration details
11. Stripe integration details
12. Resend email triggers
13. Row Level Security policies
14. Audit logging specifications

**See the downloadable documentation files for the complete prompt.**
`;
