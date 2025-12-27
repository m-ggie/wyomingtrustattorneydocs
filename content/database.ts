export const databaseContent = `# Database Schema
## Wyoming Trust Attorney Client Portal

**Database:** PostgreSQL (via Supabase)

---

## 1. Entity Relationship Diagram

\`\`\`
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│     users       │       │    clients      │       │   documents     │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │       │ id (PK)         │
│ email           │       │ user_id (FK)────┼──────▶│ client_id (FK)  │
│ role            │◀──────┼─invited_by (FK) │       │ uploaded_by (FK)│
│ display_name    │       │ first_name      │       │ title           │
│ created_at      │       │ last_name       │       │ file_path       │
│ updated_at      │       │ status          │       │ requires_sig    │
└────────┬────────┘       │ annual_meeting  │       │ signature_status│
         │                │ created_at      │       │ signed_at       │
         │                │ updated_at      │       │ deleted_at      │
         │                └─────────────────┘       │ created_at      │
         │                        │                 └─────────────────┘
         │                        │                         
         │                        ▼                         
         │         ┌─────────────────────────┐              
         │         │  questionnaire_         │              
         │         │    assignments          │              
         │         ├─────────────────────────┤              
         │         │ id (PK)                 │              
         │         │ client_id (FK)          │
         │         │ template_type           │              
         │         │ status                  │              
         │         │ responses (JSONB)       │              
         │         │ submitted_at            │              
         │         └─────────────────────────┘              
         │                                                  
         │                ┌─────────────────┐               
         │                │    invoices     │               
         │                ├─────────────────┤               
         └───────────────▶│ client_id (FK)  │               
                          │ created_by (FK) │               
                          │ description     │               
                          │ amount_cents    │               
                          │ status          │               
                          │ paid_at         │               
                          └─────────────────┘               
\`\`\`

---

## 2. Table Definitions

### 2.1 users

Stores all user accounts (staff and clients).

\`\`\`sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('attorney', 'admin', 'client')),
  display_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
\`\`\`

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Matches Supabase Auth user ID |
| email | TEXT | User's email address |
| role | TEXT | 'attorney', 'admin', or 'client' |
| display_name | TEXT | Full name for display |

---

### 2.2 clients

Extended profile for client users.

\`\`\`sql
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
\`\`\`

| Column | Type | Description |
|--------|------|-------------|
| user_id | UUID | Link to auth user (null until registered) |
| invited_by | UUID | Staff who created this client |
| status | TEXT | 'pending', 'active', 'inactive' |
| annual_meeting_date | DATE | Next annual meeting date |
| invitation_token | TEXT | Secure token for registration |

---

### 2.3 documents

All documents uploaded to the portal.

\`\`\`sql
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
\`\`\`

| Column | Type | Description |
|--------|------|-------------|
| uploaded_by | UUID | Staff who uploaded |
| signature_status | TEXT | Signature workflow status |
| docusign_envelope_id | TEXT | DocuSign envelope reference |
| deleted_at | TIMESTAMPTZ | Soft delete timestamp |
| deleted_by | UUID | Who deleted |

---

### 2.4 questionnaire_assignments

Tracks questionnaires assigned to clients.

\`\`\`sql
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
\`\`\`

| Column | Type | Description |
|--------|------|-------------|
| template_type | TEXT | 'dapt' or 'llc' |
| status | TEXT | Completion status |
| responses | JSONB | All form responses |

---

### 2.5 questionnaire_updates

Update requests after questionnaire submission.

\`\`\`sql
CREATE TABLE questionnaire_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES questionnaire_assignments(id),
  update_text TEXT NOT NULL,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
\`\`\`

---

### 2.6 invoices

Client billing records.

\`\`\`sql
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
\`\`\`

---

### 2.7 audit_logs

Immutable log of all important actions.

\`\`\`sql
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
\`\`\`

**Action Types:**
- \`document.upload\`, \`document.view\`, \`document.download\`, \`document.delete\`
- \`document.signature_requested\`, \`document.signed\`
- \`questionnaire.started\`, \`questionnaire.saved\`, \`questionnaire.submitted\`
- \`invoice.created\`, \`invoice.paid\`
- \`client.created\`, \`client.invited\`, \`client.activated\`
- \`auth.login\`, \`auth.logout\`, \`auth.login_failed\`

---

## 3. Row Level Security (RLS) Policies

### Enable RLS

\`\`\`sql
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionnaire_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
\`\`\`

### Staff Access Policy

\`\`\`sql
-- Staff can view all clients
CREATE POLICY "Staff view all clients" ON clients
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('attorney', 'admin')
    )
  );
\`\`\`

### Client Access Policy

\`\`\`sql
-- Clients can only view their own non-deleted documents
CREATE POLICY "Clients view own documents" ON documents
  FOR SELECT USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM clients c 
      WHERE c.id = documents.client_id 
      AND c.user_id = auth.uid()
    )
  );
\`\`\`

---

## 4. Storage Bucket Configuration

\`\`\`sql
-- Create documents bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false);

-- Staff can upload documents
CREATE POLICY "Staff upload documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'documents'
  AND EXISTS (
    SELECT 1 FROM users u 
    WHERE u.id = auth.uid() 
    AND u.role IN ('attorney', 'admin')
  )
);
\`\`\`

---

## 5. Database Functions

### Update Timestamp Trigger

\`\`\`sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
\`\`\`

### Audit Log Function

\`\`\`sql
CREATE OR REPLACE FUNCTION log_audit(
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id UUID DEFAULT NULL,
  p_client_id UUID DEFAULT NULL,
  p_details JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  v_log_id UUID;
BEGIN
  INSERT INTO audit_logs (user_id, client_id, action, entity_type, entity_id, details)
  VALUES (auth.uid(), p_client_id, p_action, p_entity_type, p_entity_id, p_details)
  RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
\`\`\`
`;
