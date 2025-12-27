# Questionnaire Specifications
## Wyoming Trust Attorney Client Portal

**Version:** 1.0  
**Date:** December 26, 2025

---

## 1. Overview

The portal includes two questionnaire types that clients complete as part of their onboarding process:

1. **DAPT Questionnaire** - Domestic Asset Protection Trust / Private Trust Company
2. **LLC Questionnaire** - Limited Liability Company Formation

---

## 2. Common Questionnaire Features

### 2.1 Form Behavior

| Feature | Description |
|---------|-------------|
| Auto-save | Save to database on field blur (debounced 2 seconds) |
| Manual Save | "Save Draft" button always visible |
| Progress Tracking | Percentage calculated by completed required fields |
| Validation | On section change and on submit |
| Conditional Fields | Show/hide based on previous answers |
| Repeatable Groups | Add/remove multiple entries (e.g., beneficiaries) |

### 2.2 Field Types

| Type | Validation | Notes |
|------|------------|-------|
| text | Max 500 chars | Single line |
| textarea | Max 2000 chars | Multi-line |
| email | Valid email format | |
| tel | Numbers, dashes, parens | Auto-format display |
| ssn | XXX-XX-XXXX format | Masked display, encrypted storage |
| date | Valid date | Date picker UI |
| radio | One selection required | |
| checkbox | Multiple allowed | |
| percent | 0-100, decimals allowed | Must sum to 100 for ownership |
| currency | Positive numbers | Format with commas |

### 2.3 Data Storage

Responses stored as JSONB in `questionnaire_assignments.responses`:

```json
{
  "trust_name": "Smith Family Trust",
  "initial_beneficiaries": [
    {
      "name": "John Smith",
      "dob": "1975-03-15",
      "address": "123 Main St, Cheyenne, WY 82001"
    }
  ],
  "incomplete_gift": "no",
  // ... all fields
}
```

---

## 3. DAPT Questionnaire (Domestic Asset Protection Trust/PTC)

### 3.1 Section Structure

| Section | Fields | Required |
|---------|--------|----------|
| 1. Trust Information | 1 | Yes |
| 2. Initial Beneficiaries | Repeatable (1-2) | Yes (at least 1) |
| 3. Private Trust Company | 1 | Yes |
| 4. Managers of Trustee | Repeatable (1-3) | Yes (at least 1) |
| 5. Secondary Beneficiaries | Repeatable (1-3) | No |
| 6. Gift Tax Options | 2 | No (has defaults) |
| 7. Trust Provisions | 5 | No (has defaults) |
| 8. Tax Planning | 4 | Yes (1 field) |
| 9. Assets to Protect | Repeatable (1-7) | No |
| 10. Current Businesses | Repeatable (1-6) | No |
| 11. Additional Notes | 1 | No |

### 3.2 Field Definitions

#### Section 1: Trust Information

| Field ID | Label | Type | Required | Validation | Notes |
|----------|-------|------|----------|------------|-------|
| trust_name | Trust Name | text | Yes | Max 200 chars | |

#### Section 2: Initial Beneficiaries

Note to display: "We assume the grantor(s) unless specified otherwise."

**Repeatable group (1-2 entries):**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| initial_beneficiaries[].name | Full Name | text | Yes | Max 200 chars |
| initial_beneficiaries[].dob | Date of Birth | date | Yes | Valid date, not future |
| initial_beneficiaries[].address | Address | textarea | Yes | Max 500 chars |

#### Section 3: Private Trust Company (Trustee)

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| ptc_name | Private Trust Company (Trustee) Name | text | Yes | Max 200 chars |

#### Section 4: Managers of Trustee

Note to display: "Must name at least one. Generally the grantor(s)."

**Repeatable group (1-3 entries):**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| managers[].name | Manager Name | text | Yes (first) | Max 200 chars |
| managers[].address | Address | textarea | Yes (first) | Max 500 chars |

#### Section 5: Secondary Beneficiaries

Note to display: "You will be the initial beneficiary. After you pass, these will be the beneficiaries."

**Repeatable group (0-3 entries):**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| secondary_beneficiaries[].name | Full Name | text | No | Max 200 chars |
| secondary_beneficiaries[].dob | Date of Birth | date | No | Valid date |
| secondary_beneficiaries[].address | Address | textarea | No | Max 500 chars |

#### Section 6: Gift Tax Options

| Field ID | Label | Type | Required | Default | Options |
|----------|-------|------|----------|---------|---------|
| incomplete_gift | Will contributions to the trust be incomplete for gift tax purposes? | radio | No | "no" | Yes, No |
| crummey_rights | Include Crummey withdrawal rights? | radio | No | "no" | Yes, No |

Notes to display:
- For incomplete_gift: "We assume a complete gift unless otherwise indicated."
- For crummey_rights: "We assume your descendants will have no withdrawal rights unless otherwise indicated."

#### Section 7: Trust Provisions

| Field ID | Label | Type | Required | Default | Options |
|----------|-------|------|----------|---------|---------|
| contribution_structure | How should contributions be held? | radio | No | "common" | "common" = Common Trust for Grantors, "separate" = Separate Trusts for Secondary Beneficiaries |
| grantor_trust | Include provisions to make the Irrevocable Trust a grantor trust for income tax purposes (IRC Sections 671-679)? | radio | No | "yes" | Yes, No |
| not_grantor_statement | Include a statement that the trust is NOT a grantor trust for income tax purposes? | radio | No | "no" | Yes, No |
| tax_reimbursement | How should income tax reimbursement be handled? | radio | No | "not_mention" | "not_mention" = Do not mention in instrument, "discretion" = Give Trustee discretion to reimburse, "prohibit" = Prohibit Trustee from reimbursing |
| administration_notes | Administration of Trust Property - Special Instructions | textarea | No | | Max 2000 chars |

Notes to display:
- For contribution_structure: "Contributions will be held in a common trust until Grantors die, unless otherwise indicated."
- For grantor_trust: "Unless otherwise indicated, we assume you want a Grantor trust."

#### Section 8: Tax Planning

| Field ID | Label | Type | Required | Conditional |
|----------|-------|------|----------|-------------|
| need_tax_planner | Do you need a Tax Planner for the Trust? | radio | Yes | |
| tax_planner_name | Tax Planning Professional Name | text | If "no" | Show only if need_tax_planner = "no" |
| tax_planner_phone | Phone | tel | If "no" | Show only if need_tax_planner = "no" |
| tax_planner_email | Email | email | If "no" | Show only if need_tax_planner = "no" |

#### Section 9: Key Assets to Be Protected

**Repeatable group (0-7 entries):**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| assets[].description | Asset Description | text | No | Max 500 chars |

#### Section 10: Current Businesses and Business Entities

**Repeatable group (0-6 entries):**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| businesses[].name | Business/Entity Name | text | No | Max 200 chars |

#### Section 11: Additional Notes

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| additional_notes | Anything else you feel to be important? | textarea | No | Max 5000 chars |

---

## 4. LLC Questionnaire (Limited Liability Company Formation)

### 4.1 Section Structure

| Section | Fields | Required |
|---------|--------|----------|
| 1. Client Information | 9 | Yes (most) |
| 2. Contact Person | 3 | No |
| 3. LLC Name Selection | 3 | Yes |
| 4. Assumed Names (DBA) | Repeatable (0-3) | No |
| 5. Business Details | 5 | Yes (some) |
| 6. Registered Agent | 4 | Yes |
| 7. CPA Contact | 4 | No |
| 8. LLC Ownership (Members) | Repeatable (1+) | Yes |
| 9. Managers | Repeatable (0-2) | No |
| 10. Officers | 16 | Yes (President) |

### 4.2 Field Definitions

#### Section 1: Client Information

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| client_name | Full Legal Name | text | Yes | Max 200 chars |
| client_ssn | Social Security Number | ssn | Yes | XXX-XX-XXXX format |
| client_dob | Date of Birth | date | Yes | Valid date, not future |
| client_citizenship | Citizenship | text | Yes | Max 100 chars |
| client_email | Email | email | Yes | Valid email |
| client_phone | Phone | tel | Yes | Valid phone |
| client_address_street | Street Address | text | Yes | Max 200 chars |
| client_address_city | City | text | Yes | Max 100 chars |
| client_address_county | County | text | Yes | Max 100 chars |
| client_address_state | State | text | Yes | Max 50 chars |
| client_address_zip | ZIP Code | text | Yes | Valid ZIP |

#### Section 2: Contact Person (if different from client)

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| contact_name | Contact Person Name | text | No | Max 200 chars |
| contact_email | Email | email | No | Valid email |
| contact_phone | Phone | tel | No | Valid phone |

#### Section 3: LLC Name Selection

Note to display: "Provide proposed company name and two alternates."

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| llc_name_first | First Choice LLC Name | text | Yes | Max 200 chars |
| llc_name_second | Second Choice LLC Name | text | Yes | Max 200 chars |
| llc_name_third | Third Choice LLC Name | text | Yes | Max 200 chars |

#### Section 4: Assumed Names (DBA)

Note to display: "List any names the LLC will operate under if different from legal name."

**Repeatable group (0-3 entries):**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| assumed_names[].name | Assumed Name | text | No | Max 200 chars |

#### Section 5: Business Details

| Field ID | Label | Type | Required | Options/Validation |
|----------|-------|------|----------|---------------------|
| services_type | Type of Professional Services | textarea | No | Max 1000 chars |
| fiscal_year | Fiscal Year | radio | Yes | "calendar" = Calendar Year (Jan-Dec), "other" = Other |
| fiscal_year_start | Fiscal Year Start Date | date | If "other" | Show only if fiscal_year = "other" |
| business_address | Principal Place of Business Address | textarea | Yes | Max 500 chars |
| initial_employees | Initial Number of Employees | number | No | Min 0, whole numbers |

#### Section 6: Registered Agent Information

Note to display: "Must have physical address within the State of Texas (a PO Box may not be used)."

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| agent_name | Registered Agent Name | text | Yes | Max 200 chars |
| agent_phone | Phone | tel | Yes | Valid phone |
| agent_email | Email | email | Yes | Valid email |
| agent_address | Physical Address | textarea | Yes | Max 500 chars |

#### Section 7: CPA Contact Information

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| cpa_name | CPA Name | text | No | Max 200 chars |
| cpa_phone | Phone | tel | No | Valid phone |
| cpa_email | Email | email | No | Valid email |
| cpa_address | Address | textarea | No | Max 500 chars |

#### Section 8: LLC Ownership (Members)

Note to display: "Enter information for each member (owner) of the LLC."

**Repeatable group (1+ entries), validation: ownership percentages must sum to 100%:**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| members[].name | Member Full Legal Name | text | Yes | Max 200 chars |
| members[].phone | Phone | tel | No | Valid phone |
| members[].email | Email | email | No | Valid email |
| members[].ownership_percent | Ownership Percentage | percent | Yes | 0-100, total must = 100 |
| members[].address | Address | textarea | No | Max 500 chars |

#### Section 9: Managers

Note to display: "Managers manage the daily affairs of the company. May have one or more managers, one spouse or both."

**Repeatable group (0-2 entries):**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| llc_managers[].name | Manager Name | text | No | Max 200 chars |
| llc_managers[].dob | Date of Birth | date | No | Valid date |
| llc_managers[].phone | Phone | tel | No | Valid phone |
| llc_managers[].email | Email | email | No | Valid email |
| llc_managers[].distribution_percent | Percentage Distribution | percent | No | 0-100 |
| llc_managers[].address | Address | textarea | No | Max 500 chars |

#### Section 10: Officers

Note to display: "One person may serve in more than one capacity or in all capacities. Officers run the day-to-day operations."

**President (Required):**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| president_name | President Name | text | Yes | Max 200 chars |
| president_phone | Phone | tel | No | Valid phone |
| president_email | Email | email | No | Valid email |
| president_address | Address | textarea | No | Max 500 chars |

**Vice President:**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| vp_name | Vice President Name | text | No | Max 200 chars |
| vp_phone | Phone | tel | No | Valid phone |
| vp_email | Email | email | No | Valid email |
| vp_address | Address | textarea | No | Max 500 chars |

**Secretary:**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| secretary_name | Secretary Name | text | No | Max 200 chars |
| secretary_phone | Phone | tel | No | Valid phone |
| secretary_email | Email | email | No | Valid email |
| secretary_address | Address | textarea | No | Max 500 chars |

**Treasurer:**

| Field ID | Label | Type | Required | Validation |
|----------|-------|------|----------|------------|
| treasurer_name | Treasurer Name | text | No | Max 200 chars |
| treasurer_phone | Phone | tel | No | Valid phone |
| treasurer_email | Email | email | No | Valid email |
| treasurer_address | Address | textarea | No | Max 500 chars |

---

## 5. Submission Flow

### 5.1 Pre-Submission

1. User completes all required sections
2. User clicks "Review & Submit"
3. System validates all fields
4. User reviews all responses on summary page
5. User checks confirmation checkbox
6. User clicks "Submit"

### 5.2 On Submission

1. Update questionnaire status to "submitted"
2. Set submitted_at timestamp
3. Send email to attorney:

```
Subject: [Client Name] submitted [Type] Questionnaire

Hi,

[Client Name] has submitted their [DAPT/LLC] questionnaire.

You can view their responses in the client portal:
[Link to client detail page]

Submitted: [Date and Time] UTC

---
Wyoming Trust Attorney Client Portal
```

### 5.3 Post-Submission

1. Form becomes read-only
2. User can view responses anytime
3. "Request Update" form available:
   - Text area for describing changes
   - Submit sends email to attorney:

```
Subject: [Client Name] requests update to [Type] Questionnaire

Hi,

[Client Name] has requested an update to their [DAPT/LLC] questionnaire.

Their message:
"[Update request text]"

View the original submission:
[Link to client detail page]

---
Wyoming Trust Attorney Client Portal
```

---

## 6. Sensitive Data Handling

### 6.1 SSN Field

- Display: Masked as XXX-XX-1234 after entry
- Storage: Encrypted in database
- Access: Staff can view full SSN, clients see masked
- Transmission: Always over HTTPS

### 6.2 Encryption

All questionnaire responses containing PII are:
- Encrypted at rest in Supabase
- Never logged in plain text
- Accessible only via authenticated API calls

### 6.3 Audit

All questionnaire actions logged:
- questionnaire.started
- questionnaire.saved (with timestamp)
- questionnaire.submitted
- questionnaire.viewed (by staff)
- questionnaire.update_requested
