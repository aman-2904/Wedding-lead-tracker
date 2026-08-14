-- Add tentative date, rooms required, food preference, and alcohol requirement to leads
ALTER TABLE public.leads
ADD COLUMN tentative_date TEXT,
ADD COLUMN rooms_required INTEGER,
ADD COLUMN is_non_veg BOOLEAN DEFAULT false,
ADD COLUMN alcohol_required BOOLEAN DEFAULT false;
