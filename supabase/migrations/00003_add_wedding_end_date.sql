-- Add wedding_end_date to support a range of dates for events/weddings
ALTER TABLE public.leads
ADD COLUMN wedding_end_date DATE;
