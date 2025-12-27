export const questionnairesContent = `# Questionnaire Specifications
## Wyoming Trust Attorney Client Portal

---

## 1. Overview

Two questionnaire types:

1. **DAPT Questionnaire** — Domestic Asset Protection Trust / Private Trust Company
2. **LLC Questionnaire** — Limited Liability Company Formation

---

## 2. Common Features

### Form Behavior

| Feature | Description |
|---------|-------------|
| Auto-save | Save on field blur (debounced 2 seconds) |
| Manual Save | "Save Draft" button always visible |
| Progress | Percentage by completed required fields |
| Validation | On section change and submit |
| Conditional | Show/hide based on answers |
| Repeatable | Add/remove multiple entries |

### Field Types

| Type | Validation |
|------|------------|
| text | Max 500 chars |
| textarea | Max 2000 chars |
| email | Valid format |
| tel | Numbers, dashes, parens |
| ssn | XXX-XX-XXXX, masked, encrypted |
| date | Valid date via picker |
| radio | One selection |
| checkbox | Multiple allowed |
| percent | 0-100, must sum to 100 |

---

## 3. DAPT Questionnaire

### Section 1: Trust Information
| Field | Type | Required |
|-------|------|----------|
| trust_name | text | Yes |

### Section 2: Initial Beneficiaries
*Note: "We assume the grantor(s) unless specified otherwise."*

**Repeatable (1-2):**
| Field | Type | Required |
|-------|------|----------|
| name | text | Yes |
| dob | date | Yes |
| address | textarea | Yes |

### Section 3: Private Trust Company
| Field | Type | Required |
|-------|------|----------|
| ptc_name | text | Yes |

### Section 4: Managers of Trustee
*Note: "Must name at least one."*

**Repeatable (1-3):**
| Field | Type | Required |
|-------|------|----------|
| name | text | Yes (first) |
| address | textarea | Yes (first) |

### Section 5: Secondary Beneficiaries
*Note: "After you pass, these will be the beneficiaries."*

**Repeatable (0-3):**
| Field | Type | Required |
|-------|------|----------|
| name | text | No |
| dob | date | No |
| address | textarea | No |

### Section 6: Gift Tax Options
| Field | Type | Default | Options |
|-------|------|---------|---------|
| incomplete_gift | radio | No | Yes, No |
| crummey_rights | radio | No | Yes, No |

### Section 7: Trust Provisions
| Field | Type | Default |
|-------|------|---------|
| contribution_structure | radio | Common Trust |
| grantor_trust | radio | Yes |
| not_grantor_statement | radio | No |
| tax_reimbursement | radio | Do not mention |
| administration_notes | textarea | — |

### Section 8: Tax Planning
| Field | Type | Required | Conditional |
|-------|------|----------|-------------|
| need_tax_planner | radio | Yes | — |
| tax_planner_name | text | If No | Show if No |
| tax_planner_phone | tel | If No | Show if No |
| tax_planner_email | email | If No | Show if No |

### Section 9: Key Assets to Be Protected
**Repeatable (0-7):**
| Field | Type | Required |
|-------|------|----------|
| description | text | No |

### Section 10: Current Businesses
**Repeatable (0-6):**
| Field | Type | Required |
|-------|------|----------|
| name | text | No |

### Section 11: Additional Notes
| Field | Type | Required |
|-------|------|----------|
| additional_notes | textarea | No |

---

## 4. LLC Questionnaire

### Section 1: Client Information
| Field | Type | Required |
|-------|------|----------|
| client_name | text | Yes |
| client_ssn | ssn | Yes |
| client_dob | date | Yes |
| client_citizenship | text | Yes |
| client_email | email | Yes |
| client_phone | tel | Yes |
| client_address_street | text | Yes |
| client_address_city | text | Yes |
| client_address_county | text | Yes |
| client_address_state | text | Yes |
| client_address_zip | text | Yes |

### Section 2: Contact Person
| Field | Type | Required |
|-------|------|----------|
| contact_name | text | No |
| contact_email | email | No |
| contact_phone | tel | No |

### Section 3: LLC Name Selection
*Note: "Provide proposed name and two alternates."*

| Field | Type | Required |
|-------|------|----------|
| llc_name_first | text | Yes |
| llc_name_second | text | Yes |
| llc_name_third | text | Yes |

### Section 4: Assumed Names (DBA)
**Repeatable (0-3):**
| Field | Type | Required |
|-------|------|----------|
| name | text | No |

### Section 5: Business Details
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| services_type | textarea | No | |
| fiscal_year | radio | Yes | Calendar / Other |
| fiscal_year_start | date | If Other | Conditional |
| business_address | textarea | Yes | |
| initial_employees | number | No | |

### Section 6: Registered Agent
*Note: "Must have physical address in Texas."*

| Field | Type | Required |
|-------|------|----------|
| agent_name | text | Yes |
| agent_phone | tel | Yes |
| agent_email | email | Yes |
| agent_address | textarea | Yes |

### Section 7: CPA Contact
| Field | Type | Required |
|-------|------|----------|
| cpa_name | text | No |
| cpa_phone | tel | No |
| cpa_email | email | No |
| cpa_address | textarea | No |

### Section 8: LLC Ownership (Members)
*Note: "Ownership percentages must total 100%."*

**Repeatable (1+):**
| Field | Type | Required |
|-------|------|----------|
| name | text | Yes |
| phone | tel | No |
| email | email | No |
| ownership_percent | percent | Yes |
| address | textarea | No |

### Section 9: Managers
**Repeatable (0-2):**
| Field | Type | Required |
|-------|------|----------|
| name | text | No |
| dob | date | No |
| phone | tel | No |
| email | email | No |
| distribution_percent | percent | No |
| address | textarea | No |

### Section 10: Officers
*Note: "One person may serve in multiple capacities."*

**President (Required):**
| Field | Type | Required |
|-------|------|----------|
| president_name | text | Yes |
| president_phone | tel | No |
| president_email | email | No |
| president_address | textarea | No |

**Vice President, Secretary, Treasurer:**
Same fields as President, all optional.

---

## 5. Submission Flow

### Pre-Submission
1. Complete all required sections
2. Click "Review & Submit"
3. System validates all fields
4. Review all responses
5. Check confirmation checkbox
6. Click "Submit"

### On Submission
1. Update status to "submitted"
2. Set submitted_at timestamp
3. Send email to attorney

### Post-Submission
1. Form becomes read-only
2. User can view responses anytime
3. "Request Update" form available

---

## 6. Sensitive Data

### SSN Field
- Display: Masked as XXX-XX-1234
- Storage: Encrypted
- Access: Staff sees full, clients see masked

### All PII
- Encrypted at rest
- Never logged in plain text
- HTTPS only
`;
