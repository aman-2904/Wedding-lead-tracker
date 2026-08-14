-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales_owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper Functions
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_current_user_branch()
RETURNS UUID
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT branch_id FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_current_sales_owner()
RETURNS UUID
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT sales_owner_id FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT public.get_current_user_role() = 'admin';
$$;

CREATE OR REPLACE FUNCTION public.is_branch_head()
RETURNS BOOLEAN
LANGUAGE sql SECURITY DEFINER
AS $$
  SELECT public.get_current_user_role() = 'branch_head';
$$;

-- 1. Profiles Policies
-- Admins can view and edit all profiles
CREATE POLICY "Admins can manage all profiles" ON public.profiles
  FOR ALL
  USING (public.is_admin());

-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT
  USING (id = auth.uid());

-- Branch heads can view profiles in their branch
CREATE POLICY "Branch heads can view branch profiles" ON public.profiles
  FOR SELECT
  USING (public.is_branch_head() AND branch_id = public.get_current_user_branch());

-- 2. Branches Policies
-- Admins can manage branches
CREATE POLICY "Admins can manage branches" ON public.branches
  FOR ALL
  USING (public.is_admin());

-- Everyone can view active branches
CREATE POLICY "Everyone can view active branches" ON public.branches
  FOR SELECT
  USING (is_active = true OR public.is_admin());

-- 3. Sales Owners Policies
-- Admins can manage sales owners
CREATE POLICY "Admins can manage sales owners" ON public.sales_owners
  FOR ALL
  USING (public.is_admin());

-- Branch heads can view and edit their branch's sales owners
CREATE POLICY "Branch heads can manage branch owners" ON public.sales_owners
  FOR ALL
  USING (public.is_branch_head() AND branch_id = public.get_current_user_branch());

-- Everyone can view active sales owners
CREATE POLICY "Everyone can view active sales owners" ON public.sales_owners
  FOR SELECT
  USING (is_active = true OR public.is_admin());

-- 4. Stages Policies
-- Admins can manage stages
CREATE POLICY "Admins can manage stages" ON public.stages
  FOR ALL
  USING (public.is_admin());

-- Everyone can view stages
CREATE POLICY "Everyone can view stages" ON public.stages
  FOR SELECT
  USING (true);

-- 5. Leads Policies
-- Admins can view and manage all leads
CREATE POLICY "Admins can manage all leads" ON public.leads
  FOR ALL
  USING (public.is_admin());

-- Viewers can view branch leads
CREATE POLICY "Viewers can view branch leads" ON public.leads
  FOR SELECT
  USING (public.get_current_user_role() = 'viewer' AND (branch_id = public.get_current_user_branch() OR public.get_current_user_branch() IS NULL));

-- Branch heads can manage leads in their branch
CREATE POLICY "Branch heads can manage branch leads" ON public.leads
  FOR ALL
  USING (public.is_branch_head() AND branch_id = public.get_current_user_branch());

-- Sales staff can manage leads assigned to them or if they created them
CREATE POLICY "Sales staff can manage assigned leads" ON public.leads
  FOR ALL
  USING (
    public.get_current_user_role() = 'sales_staff' 
    AND (owner_id = public.get_current_sales_owner() OR created_by = auth.uid())
  );

-- 6. Lead Activities
CREATE POLICY "Admins can view all activities" ON public.lead_activities
  FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Branch heads can view branch activities" ON public.lead_activities
  FOR SELECT
  USING (
    public.is_branch_head() 
    AND EXISTS (SELECT 1 FROM public.leads WHERE id = lead_id AND branch_id = public.get_current_user_branch())
  );

CREATE POLICY "Sales staff can view assigned activities" ON public.lead_activities
  FOR SELECT
  USING (
    public.get_current_user_role() = 'sales_staff'
    AND EXISTS (SELECT 1 FROM public.leads WHERE id = lead_id AND owner_id = public.get_current_sales_owner())
  );

-- Users can insert activities for leads they have access to
CREATE POLICY "Users can insert activities" ON public.lead_activities
  FOR INSERT
  WITH CHECK (
    public.is_admin() OR
    (public.is_branch_head() AND EXISTS (SELECT 1 FROM public.leads WHERE id = lead_id AND branch_id = public.get_current_user_branch())) OR
    (public.get_current_user_role() = 'sales_staff' AND EXISTS (SELECT 1 FROM public.leads WHERE id = lead_id AND owner_id = public.get_current_sales_owner()))
  );

-- 7. Audit Logs
CREATE POLICY "Admins can view audit logs" ON public.audit_logs
  FOR SELECT
  USING (public.is_admin());

CREATE POLICY "System can insert audit logs" ON public.audit_logs
  FOR INSERT
  WITH CHECK (true);
