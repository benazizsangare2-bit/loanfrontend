The previous admin panel refactor is incomplete. Several issues remain and need to be investigated and fixed.

Before making any changes:

1. Inspect the frontend implementation.
2. Inspect the backend endpoints and Swagger/OpenAPI specification.
3. Verify the request/response contracts used by the affected pages.
4. Identify the root cause of each issue before implementing fixes.

Do not invent endpoints or modify backend business logic unless absolutely necessary.

---

# Issue 1 - Admin Panel Color System Not Applied

Current Issue:

The admin panel still contains inconsistent colors and does not follow the intended design system.

Requirements:

* Audit the entire admin panel.
* Identify pages/components still using old color styles.
* Apply a consistent design system throughout all admin pages.

Design System:

Backgrounds:

* slate-50
* white

Primary:

* blue-600
* blue-700

Secondary:

* cyan-500

Status Colors:

* Pending = amber-500
* Under Review = blue-500
* Approved = emerald-500
* Rejected = red-500
* Disbursed = emerald-600

Text:

* slate-900
* slate-700
* slate-500

Cards:

* white background
* subtle border
* soft shadow
* consistent border radius

Tables:

* consistent spacing
* row hover states
* readable status badges

Forms:

* consistent inputs
* consistent focus states

Apply the color system consistently across:

* Dashboard
* Loan listings
* Loan details
* Loan agreements
* Staff management
* User management
* Any shared admin components

---

# Issue 2 - Loan Disbursement Fails

Current Behavior:

The backend returns:

PUT /loans/loan-agreement/4/disburse
400 Bad Request

Requirements:

Investigate:

* Request payload being sent
* Missing required fields
* Incorrect endpoint usage
* Validation errors
* Frontend/backend contract mismatch
* Loan status requirements before disbursement

Before implementing a fix:

Explain:

* Root cause
* Affected files
* Why the request is failing

Then implement the proper solution.

Do not bypass backend validation.

Ensure the frontend follows the API contract exactly.

---

# Issue 3 - Active Loan Manager UX

Current Behavior:

The Active Loan Manager page displays active loans correctly.

However, clicking a loan opens a side drawer/popup containing loan information.

Required Behavior:

Remove the side drawer completely.

Replace it with a dedicated loan details page.

Navigation Flow:

Active Loans List
→ Click Loan
→ Open Loan Details Page

The details page should display the maximum information available from the backend.

Requirements:

* Inspect all available loan-related endpoints.
* Reuse existing loan details components when possible.
* Fetch and display all available data returned by the API.

Possible sections:

* Loan Information
* Borrower Information
* Loan Agreement Information
* Payment Information
* Disbursement Information
* Repayment Schedule
* Outstanding Balance
* Loan Status History
* Timestamps
* Related Records

Do not hide available information.

Create a clean, readable layout suitable for administrators.

---

# Deliverables

After implementation provide:

1. Root cause analysis for each issue.
2. Files modified.
3. Components added.
4. Routes added.
5. API endpoints used.
6. Any backend limitations discovered.
7. Any remaining recommendations for improving the admin panel.

Goal:

Finish the admin panel refactor, eliminate inconsistencies, fix disbursement failures, and replace drawer-based loan inspection with a full-featured loan details page.
