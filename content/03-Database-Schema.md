# Database Schema
## Wyoming Trust Attorney Client Portal

**Version:** 1.0  
**Date:** December 26, 2025  
**Database:** PostgreSQL (via Supabase)

---

## 1. Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│     users       │       │    clients      │       │   documents     │
├─────────────────┤       ├─────────────────┤       ├─────────────────┤
│ id (PK)         │       │ id (PK)         │       │ id (PK)         │
│ email           │       │ user_id (FK)────┼──────▶│ client_id (FK)──┼──┐
│ role            │◀──────┼─invited_by (FK) │       │ uploaded_by (FK)│  │
│ display_name    │       │ first_name      │       │ title           │  │
│ created_at      │       │ last_name       │       │ file_path       │  │
│ updated_at      │       │ status          │       │ requires_sig    │  │
└────────┬────────┘       │ annual_meeting  │       │ signature_status│  │
         │                │ created_at      │       │ signed_at       │  │
         │                │ updated_at      │       │ signed_by       │  │
         │                └─────────────────┘       │ docusign_id     │  │
         │                        │                 │ deleted_at      │  │
         │                        │                 │ deleted_by (FK) │  │
         │                        │                 │ created_at      │  │
         │                        │                 │ updated_at      │  │
         │                        │                 └─────────────────┘  │
         │                        │                         ▲            │
         │                        │                         │            │
         │                        ▼                         │            │
         │         ┌─────────────────────────┐              │            │
         │         │  questionnaire_         │              │            │
         │         │    assignments          │              │            │
         │         ├─────────────────────────┤              │            │
         │         │ id (PK)                 │              │            │
         │         │ client_id (FK)──────────┼──────────────┼────────────┘
         │         │ template_type           │              │
         │         │ status                  │              │
         │         │ responses (JSONB)       │              │
         │         │ submitted_at            │              │
         │         │ created_at              │              │
         │         │ updated_at              │              │
         │         └─────────────────────────┘              │
         │                        │                         │
         │                        ▼                         │
         │         ┌─────────────────────────┐              │
         │         │  questionnaire_updates  │              │
         │         ├─────────────────────────┤              │
         │         │ id (PK)                 │              │
         │         │ assignment_id (FK)      │              │
         │         │ update_text             │              │
         │         │ created_at              │              │
         │         └─────────────────────────┘              │
         │                                                  │
         │                ┌─────────────────┐               │
         │                │    invoices     │               │
         │                ├─────────────────┤               │
         │                │ id (PK)         │               │
         └───────────────▶│ client_id (FK)  │               │
                          │ created_by (FK) │               │
                          │ description     │               │
                          │ amount_cents    │               │
                          │ status          │               │
                          │ stripe_session  │               │
                          │ paid_at         │               │
                          │ due_date        │               │
                          │ created_at      │               │
                          │ updated_at      │               │
                          └─────────────────┘               │
                                                            │
                          ┌─────────────────┐               │
                          │   audit_logs    │               │
                          ├─────────────────┤               │
                          │ id (PK)         │               │
                          │ user_id (FK)    │               │
                          │ client_id (FK)──┼───────────────┘
                          │ action          │
                          │ entity_type     │
                          │ entity_id       │
                          │ details (JSONB) │
                          │ ip_address      │
                          │ created_at      │
                          └─────────────────┘
```

---

## 2. Table Definitions

### 2.1 users

Stores all user accounts (staff and clients).

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('attorney', 'admin', 'client')),
  display_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for email lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Matches Supabase Auth user ID |
| email | TEXT | UNIQUE, NOT NULL | User's email address |
| role | TEXT | NOT NULL | 'attorney', 'admin', or 'client' |
| display_name | TEXT | NOT NULL | Full name for display |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | Account creation time |
| updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update time |

---

### 2.2 clients

Extended profile for client users.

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

-- Indexes
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_clients_status ON clients(status);
CREATE INDEX idx_clients_invitation_token ON clients(invitation_token);
```

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Client profile ID |
| user_id | UUID | FK → users | Link to auth user (null until registered) |
| invited_by | UUID | FK → users | Staff who created this client |
| first_name | TEXT | NOT NULL | Client's first name |
| last_name | TEXT | NOT NULL | Client's last name |
| phone | TEXT | | Phone number |
| status | TEXT | | 'pending', 'active', 'inactive' |
| annual_meeting_date | DATE | | Next annual meeting date |
| invitation_token | TEXT | | Secure token for registration |
| invitation_expires_at | TIMESTAMPTZ | | Invitation expiry (7 days) |
| created_at | TIMESTAMPTZ | | Record creation |
| updated_at | TIMESTAMPTZ | | Last update |

---

### 2.3 documents

All documents uploaded to the portal.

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

-- Indexes
CREATE INDEX idx_documents_client_id ON documents(client_id);
CREATE INDEX idx_documents_signature_status ON documents(signature_status);
CREATE INDEX idx_documents_deleted_at ON documents(deleted_at);
CREATE INDEX idx_documents_docusign_envelope ON documents(docusign_envelope_id);
```

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Document ID |
| client_id | UUID | FK → clients, NOT NULL | Owner client |
| uploaded_by | UUID | FK → users, NOT NULL | Staff who uploaded |
| title | TEXT | NOT NULL | Display name |
| file_path | TEXT | NOT NULL | Path in Supabase Storage |
| file_size_bytes | INTEGER | | File size |
| mime_type | TEXT | | MIME type |
| requires_signature | BOOLEAN | | Whether signature is needed |
| signature_status | TEXT | | Signature workflow status |
| signed_at | TIMESTAMPTZ | | When signed |
| signed_by | TEXT | | Signer name (from DocuSign) |
| docusign_envelope_id | TEXT | | DocuSign envelope reference |
| signed_file_path | TEXT | | Path to signed copy |
| deleted_at | TIMESTAMPTZ | | Soft delete timestamp |
| deleted_by | UUID | FK → users | Who deleted |
| created_at | TIMESTAMPTZ | | Upload time |
| updated_at | TIMESTAMPTZ | | Last update |

---

### 2.4 questionnaire_assignments

Tracks questionnaires assigned to clients.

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

-- Indexes
CREATE INDEX idx_questionnaire_client ON questionnaire_assignments(client_id);
CREATE INDEX idx_questionnaire_status ON questionnaire_assignments(status);
```

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Assignment ID |
| client_id | UUID | FK → clients, NOT NULL | Client |
| template_type | TEXT | NOT NULL | 'dapt' or 'llc' |
| status | TEXT | | Completion status |
| responses | JSONB | | All form responses |
| submitted_at | TIMESTAMPTZ | | Final submission time |
| created_at | TIMESTAMPTZ | | Assignment time |
| updated_at | TIMESTAMPTZ | | Last save time |

---

### 2.5 questionnaire_updates

Update requests after questionnaire submission.

```sql
CREATE TABLE questionnaire_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES questionnaire_assignments(id) ON DELETE CASCADE,
  update_text TEXT NOT NULL,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX idx_quest_updates_assignment ON questionnaire_updates(assignment_id);
```

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Update request ID |
| assignment_id | UUID | FK → questionnaire_assignments | Parent questionnaire |
| update_text | TEXT | NOT NULL | Client's update description |
| reviewed_at | TIMESTAMPTZ | | When staff reviewed |
| reviewed_by | UUID | FK → users | Who reviewed |
| created_at | TIMESTAMPTZ | | Request submission time |

---

### 2.6 invoices

Client billing records.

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

-- Indexes
CREATE INDEX idx_invoices_client ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_stripe_session ON invoices(stripe_checkout_session_id);
```

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Invoice ID |
| client_id | UUID | FK → clients, NOT NULL | Billed client |
| created_by | UUID | FK → users, NOT NULL | Staff who created |
| description | TEXT | NOT NULL | What the invoice is for |
| amount_cents | INTEGER | NOT NULL, > 0 | Amount in cents |
| status | TEXT | | 'pending', 'paid', 'overdue', 'cancelled' |
| stripe_checkout_session_id | TEXT | | Stripe session reference |
| stripe_payment_intent_id | TEXT | | Stripe payment reference |
| paid_at | TIMESTAMPTZ | | Payment completion time |
| due_date | DATE | | When payment is due |
| created_at | TIMESTAMPTZ | | Invoice creation |
| updated_at | TIMESTAMPTZ | | Last update |

---

### 2.7 audit_logs

Immutable log of all important actions.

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
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for querying
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_client ON audit_logs(client_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
```

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PK | Log entry ID |
| user_id | UUID | FK → users | Who performed action |
| client_id | UUID | FK → clients | Related client (if applicable) |
| action | TEXT | NOT NULL | Action type (see below) |
| entity_type | TEXT | NOT NULL | 'document', 'invoice', etc. |
| entity_id | UUID | | ID of affected entity |
| details | JSONB | | Additional context |
| ip_address | INET | | Request IP |
| user_agent | TEXT | | Browser/client info |
| created_at | TIMESTAMPTZ | | When action occurred |

**Action Types:**
- `document.upload`
- `document.view`
- `document.download`
- `document.delete`
- `document.signature_requested`
- `document.signed`
- `questionnaire.started`
- `questionnaire.saved`
- `questionnaire.submitted`
- `questionnaire.update_requested`
- `invoice.created`
- `invoice.paid`
- `client.created`
- `client.invited`
- `client.activated`
- `auth.login`
- `auth.logout`
- `auth.login_failed`

---

## 3. Row Level Security (RLS) Policies

### 3.1 Enable RLS on All Tables

```sql
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionnaire_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE questionnaire_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
```

### 3.2 Users Table Policies

```sql
-- Staff can view all users
CREATE POLICY "Staff view all users" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('attorney', 'admin')
    )
  );

-- Users can view themselves
CREATE POLICY "Users view self" ON users
  FOR SELECT USING (auth.uid() = id);

-- Only staff can insert users
CREATE POLICY "Staff insert users" ON users
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('attorney', 'admin')
    )
  );
```

### 3.3 Clients Table Policies

```sql
-- Staff can view all clients
CREATE POLICY "Staff view all clients" ON clients
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('attorney', 'admin')
    )
  );

-- Clients can view their own record
CREATE POLICY "Clients view self" ON clients
  FOR SELECT USING (user_id = auth.uid());

-- Staff can manage clients
CREATE POLICY "Staff manage clients" ON clients
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('attorney', 'admin')
    )
  );
```

### 3.4 Documents Table Policies

```sql
-- Staff can view all documents (including soft-deleted)
CREATE POLICY "Staff view all documents" ON documents
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('attorney', 'admin')
    )
  );

-- Clients can view their own non-deleted documents
CREATE POLICY "Clients view own documents" ON documents
  FOR SELECT USING (
    deleted_at IS NULL
    AND EXISTS (
      SELECT 1 FROM clients c 
      WHERE c.id = documents.client_id 
      AND c.user_id = auth.uid()
    )
  );

-- Only staff can insert/update/delete documents
CREATE POLICY "Staff manage documents" ON documents
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('attorney', 'admin')
    )
  );
```

### 3.5 Questionnaire Policies

```sql
-- Staff can view all questionnaires
CREATE POLICY "Staff view questionnaires" ON questionnaire_assignments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('attorney', 'admin')
    )
  );

-- Clients can view and update their own questionnaires
CREATE POLICY "Clients manage own questionnaires" ON questionnaire_assignments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM clients c 
      WHERE c.id = questionnaire_assignments.client_id 
      AND c.user_id = auth.uid()
    )
  );
```

### 3.6 Invoice Policies

```sql
-- Staff can manage all invoices
CREATE POLICY "Staff manage invoices" ON invoices
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid() 
      AND u.role IN ('attorney', 'admin')
    )
  );

-- Clients can view their own invoices
CREATE POLICY "Clients view own invoices" ON invoices
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM clients c 
      WHERE c.id = invoices.client_id 
      AND c.user_id = auth.uid()
    )
  );
```

---

## 4. Database Functions

### 4.1 Update Timestamp Trigger

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_questionnaires_updated_at
  BEFORE UPDATE ON questionnaire_assignments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### 4.2 Audit Log Function

```sql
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
```

---

## 5. Storage Bucket Configuration

### 5.1 Create Documents Bucket

```sql
-- Via Supabase dashboard or SQL
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false);
```

### 5.2 Storage Policies

```sql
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

-- Staff can view all documents
CREATE POLICY "Staff view documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'documents'
  AND EXISTS (
    SELECT 1 FROM users u 
    WHERE u.id = auth.uid() 
    AND u.role IN ('attorney', 'admin')
  )
);

-- Clients can view their own documents
CREATE POLICY "Clients view own documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'documents'
  AND EXISTS (
    SELECT 1 FROM clients c 
    JOIN documents d ON d.client_id = c.id
    WHERE c.user_id = auth.uid()
    AND storage.objects.name LIKE d.file_path || '%'
  )
);
```

---

## 6. Sample Data for Testing

```sql
-- Insert test staff users (after creating in Supabase Auth)
INSERT INTO users (id, email, role, display_name) VALUES
  ('uuid-mark', 'mark@wyomingtrustattorney.com', 'attorney', 'Mark Pierce'),
  ('uuid-matt', 'matt@wyomingtrustattorney.com', 'attorney', 'Matt Meuli'),
  ('uuid-jonathan', 'jonathan@wyomingtrustattorney.com', 'attorney', 'Jonathan Feniak'),
  ('uuid-maggie', 'maggie@wyomingtrustattorney.com', 'admin', 'Maggie Pierce');

-- Insert test client
INSERT INTO clients (id, invited_by, first_name, last_name, status) VALUES
  ('uuid-testclient', 'uuid-mark', 'Test', 'Client', 'pending');
```
