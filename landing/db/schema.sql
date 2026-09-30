-- Demo access and licence call requests from the landing page.
-- Review in the Neon console (Vercel dashboard > Storage) and update `status` as you work through them.
create table if not exists access_requests (
  id              bigint generated always as identity primary key,
  created_at      timestamptz not null default now(),
  request_type    text not null check (request_type in ('demo', 'licence')),
  status          text not null default 'new' check (status in ('new', 'contacted', 'approved', 'rejected')),
  full_name       text not null,
  job_title       text not null,
  email           text not null,
  phone           text not null,
  company_name    text not null,
  company_domain  text not null,
  company_size    text not null,
  industry        text,
  hosting         text,
  use_case        text,
  consent_at      timestamptz not null,
  demo_terms_at   timestamptz  -- when a demo requester confirmed the demo guide (no sensitive uploads)
);

-- Migrations for tables created before a column existed
alter table access_requests add column if not exists demo_terms_at timestamptz;
