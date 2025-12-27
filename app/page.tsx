'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import { ArrowUp } from 'lucide-react';

// Import all content directly
import { prdContent } from '@/content/prd';
import { architectureContent } from '@/content/architecture';
import { databaseContent } from '@/content/database';
import { screensContent } from '@/content/screens';
import { questionnairesContent } from '@/content/questionnaires';
import { emailsContent } from '@/content/emails';
import { promptContent } from '@/content/prompt';

const overviewContent = `# Wyoming Trust Attorney Client Portal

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
`;

const contentMap: Record<string, string> = {
  overview: overviewContent,
  prd: prdContent,
  architecture: architectureContent,
  database: databaseContent,
  screens: screensContent,
  questionnaires: questionnairesContent,
  emails: emailsContent,
  prompt: promptContent,
};

export default function Home() {
  const [activeSection, setActiveSection] = useState('overview');
  const [showScrollTop, setShowScrollTop] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setShowScrollTop(e.currentTarget.scrollTop > 300);
  };

  const scrollToTop = () => {
    document.getElementById('content-area')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-wta-white">
      <Sidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      
      {/* Main content */}
      <main 
        id="content-area"
        className="lg:ml-72 min-h-screen overflow-y-auto"
        onScroll={handleScroll}
      >
        <div className="max-w-4xl mx-auto px-6 py-12 lg:px-12">
          <MarkdownRenderer content={contentMap[activeSection] || ''} />
        </div>

        {/* Scroll to top button */}
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 p-3 bg-wta-blue text-white rounded-full shadow-lg hover:bg-wta-blue/90 transition-all"
          >
            <ArrowUp size={24} />
          </button>
        )}
      </main>
    </div>
  );
}
