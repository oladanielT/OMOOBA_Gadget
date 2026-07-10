alter table public."Product"
  add column if not exists "conditionGrade" text,
  add column if not exists "processor" text,
  add column if not exists "ram" text,
  add column if not exists "storage" text,
  add column if not exists "display" text,
  add column if not exists "camera" text,
  add column if not exists "battery" text,
  add column if not exists "includedAccessories" text,
  add column if not exists "colors" text;

notify pgrst, 'reload schema';
