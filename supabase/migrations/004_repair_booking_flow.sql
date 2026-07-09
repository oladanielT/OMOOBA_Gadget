alter table "RepairRequest"
  add column if not exists "deviceType" text,
  add column if not exists "issueCategory" text,
  add column if not exists "serviceMode" text,
  add column if not exists "estimatedPriceMin" numeric(12,2),
  add column if not exists "estimatedPriceMax" numeric(12,2);

create index if not exists "RepairRequest_issueCategory_idx" on "RepairRequest"("issueCategory");
create index if not exists "RepairRequest_serviceMode_idx" on "RepairRequest"("serviceMode");
