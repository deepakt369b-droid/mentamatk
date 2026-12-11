-- Seed articles for /insights.
-- Every fact below is taken from the Méntämark Company Profile; no statistics
-- or claims are added. Safe to run more than once (slug is unique).

insert into public.posts (slug, title, excerpt, body, seo_title, seo_description, status, published_at, created_at, updated_at)
values
(
  'from-inspection-findings-to-closure',
  'From inspection findings to closure',
  'The five stages Méntämark uses to turn supervisory findings into evidence-backed closure: baseline review, gap analysis, remedial action plan, implementation, closure and response.',
  '## What happens after an inspection

A supervisory inspection usually ends with a list of findings and a deadline to answer them. Closing those findings takes more than a reply letter. The supervisor expects a plan, changes that were actually made, and evidence for each one.

Méntämark manages that cycle in five stages.

## The five stages

### 1. Baseline review

We benchmark your framework against current laws, regulations and supervisory guidance. This shows where the framework stood when the inspection took place.

### 2. Gap analysis

We identify and risk-rate the gaps, look at root causes, and separate quick wins from work that will take longer.

### 3. Remedial action plan

Findings become prioritised actions with owners, timelines and milestones.

### 4. Implementation

We work hands-on with your teams to fix policies, processes, systems and files.

### 5. Closure and response

We validate that each finding is closed, then prepare the evidence-backed response to the supervisor.

## What you receive

A remediation programme that addresses every finding and shows credible closure. Every engagement also delivers risk-rated findings, root-cause analysis, management action plans and Audit Committee reporting.

## What we need from you

Received regulatory findings? We help you close them, credibly and on time, with a realistic plan and the evidence to prove progress.',
  'From inspection findings to closure | Méntämark Insights',
  'The five stages Méntämark uses to close supervisory findings credibly and on time, with a realistic plan and the evidence to prove progress.',
  'published',
  '2026-11-04T09:00:00Z', '2026-11-04T09:00:00Z', '2026-11-04T09:00:00Z'
) on conflict (slug) do nothing;

insert into public.posts (slug, title, excerpt, body, seo_title, seo_description, status, published_at, created_at, updated_at)
values
(
  'inherent-risk-control-effectiveness-residual-risk',
  'Inherent risk, control effectiveness, residual risk',
  'The three-step risk assessment method UAE supervisors expect, and what each step should document.',
  '## Know your risks before the regulator does

A risk assessment is the starting point for every AML/CFT programme. Supervisors look for a specific structure: inherent risk, then control effectiveness, then residual risk.

## Step 1: Inherent risk

Inherent risk is the exposure your business carries before any control is applied. It comes from who your customers are, what products you offer, the channels you use and the countries you touch.

## Step 2: Control effectiveness

This step asks whether the controls you have are designed properly and whether they operate in practice. A policy that exists on paper but is not followed gives little comfort.

## Step 3: Residual risk

Residual risk is what remains after the controls are applied. It tells you where to spend your compliance effort.

## What a risk assessment covers

- Enterprise-wide money laundering and terrorist financing risk
- Proliferation financing risk assessment, required by UAE regulations
- Sanctions risk assessment
- Customer risk-rating methodology
- New product and technology risk assessment
- Risk appetite and control framework

## The result

Practical risk assessments that satisfy regulatory requirements and help focus resources where risks are highest.',
  'Inherent risk, control effectiveness, residual risk | Méntämark Insights',
  'The three-step risk assessment method UAE supervisors expect: inherent risk, control effectiveness and residual risk, and what each step should document.',
  'published',
  '2026-11-18T09:00:00Z', '2026-11-18T09:00:00Z', '2026-11-18T09:00:00Z'
) on conflict (slug) do nothing;

insert into public.posts (slug, title, excerpt, body, seo_title, seo_description, status, published_at, created_at, updated_at)
values
(
  'aml-training-records-inspectors-look-for',
  'AML training records: what inspectors look for',
  'AML/CFT/CPF training is a regulatory requirement. Inspectors check that it is tailored to your sector and documented so you can evidence compliance.',
  '## Training is a requirement, not a formality

AML/CFT/CPF training is a regulatory requirement. Inspectors do not only ask whether training happened. They check who attended, what was covered and whether the content matches your sector.

## What a training programme should include

- Sector-specific typologies and red flags
- The latest UAE legislative and supervisory updates
- Case studies and practical exercises
- Assessments, attendance records and certificates
- Classroom, virtual and blended delivery

## Who should be trained

- Board and senior management: oversight, accountability and risk appetite
- MLRO and compliance teams: advanced, technical deep-dives
- Front-line and operations: customer due diligence, red flags and escalation
- New joiners: induction and annual refreshers

## Why records matter

Training is documented so you can evidence compliance during inspections. Attendance sheets, assessment results and certificates are the proof a supervisor will ask for.',
  'AML training records: what inspectors look for | Méntämark Insights',
  'AML/CFT/CPF training is a regulatory requirement. What inspectors check for in a training programme, and the records that evidence compliance.',
  'published',
  '2026-12-02T09:00:00Z', '2026-12-02T09:00:00Z', '2026-12-02T09:00:00Z'
) on conflict (slug) do nothing;
