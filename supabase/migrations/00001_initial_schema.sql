-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. profiles (extends auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  role TEXT CHECK (role IN ('admin', 'branch_head', 'sales_staff', 'viewer')),
  branch_id UUID,
  sales_owner_id UUID,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. branches
CREATE TABLE public.branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Add branch FK to profiles
ALTER TABLE public.profiles ADD CONSTRAINT fk_profiles_branch FOREIGN KEY (branch_id) REFERENCES public.branches(id);

-- 3. sales_owners
CREATE TABLE public.sales_owners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  branch_id UUID REFERENCES public.branches(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Add sales_owner FK to profiles
ALTER TABLE public.profiles ADD CONSTRAINT fk_profiles_sales_owner FOREIGN KEY (sales_owner_id) REFERENCES public.sales_owners(id);

-- 4. stages
CREATE TABLE public.stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  sort_order INTEGER NOT NULL,
  is_open BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. leads
CREATE SEQUENCE lead_number_seq START 1;

CREATE TABLE public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_number INTEGER DEFAULT nextval('lead_number_seq'),
  date_added DATE NOT NULL DEFAULT CURRENT_DATE,
  client_name TEXT NOT NULL,
  phone TEXT,
  wedding_date DATE,
  wedding_city TEXT,
  guests INTEGER CHECK (guests >= 0),
  budget NUMERIC(14,2) CHECK (budget >= 0),
  stage_id UUID NOT NULL REFERENCES public.stages(id),
  owner_id UUID REFERENCES public.sales_owners(id),
  branch_id UUID REFERENCES public.branches(id),
  hotel_venue TEXT,
  next_follow_up DATE,
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 6. lead_activities
CREATE TABLE public.lead_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  activity_type TEXT NOT NULL,
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. audit_logs
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_leads_stage_id ON public.leads(stage_id);
CREATE INDEX idx_leads_branch_id ON public.leads(branch_id);
CREATE INDEX idx_leads_owner_id ON public.leads(owner_id);
CREATE INDEX idx_leads_next_follow_up ON public.leads(next_follow_up);
CREATE INDEX idx_leads_wedding_date ON public.leads(wedding_date);
CREATE INDEX idx_leads_date_added ON public.leads(date_added);
CREATE INDEX idx_leads_client_name ON public.leads(client_name);

-- Functions and Triggers for updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_branches_updated_at BEFORE UPDATE ON public.branches FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_sales_owners_updated_at BEFORE UPDATE ON public.sales_owners FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_leads_updated_at BEFORE UPDATE ON public.leads FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Seed Data
INSERT INTO public.branches (name) VALUES 
('Delhi NCR'), ('Mumbai'), ('Jaipur'), ('Bangalore'), ('Goa');

INSERT INTO public.stages (name, sort_order, is_open) VALUES 
('New', 1, true),
('In Discussion', 2, true),
('Quoted', 3, true),
('Booked', 4, false),
('Lost', 5, false);

-- Insert Owners, fetching the correct branch_id
INSERT INTO public.sales_owners (name, branch_id)
SELECT 'Aarti', id FROM public.branches WHERE name = 'Delhi NCR';

INSERT INTO public.sales_owners (name, branch_id)
SELECT 'Rahul', id FROM public.branches WHERE name = 'Mumbai';

INSERT INTO public.sales_owners (name, branch_id)
SELECT 'Priya', id FROM public.branches WHERE name = 'Jaipur';

INSERT INTO public.sales_owners (name, branch_id)
SELECT 'Vikram', id FROM public.branches WHERE name = 'Bangalore';

INSERT INTO public.sales_owners (name, branch_id)
SELECT 'Neha', id FROM public.branches WHERE name = 'Goa';
