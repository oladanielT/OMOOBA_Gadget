alter table "Product"
  add column if not exists "conditionGrade" text,
  add column if not exists "processor" text,
  add column if not exists "ram" text,
  add column if not exists "storage" text,
  add column if not exists "display" text,
  add column if not exists "camera" text,
  add column if not exists "battery" text,
  add column if not exists "includedAccessories" text,
  add column if not exists "colors" text;

update "Product"
set
  "processor" = case
    when "slug" in ('omoba-titanium-pro-max') then 'Apple A17 Pro'
    when "slug" in ('galaxy-ultra-obsidian') then 'Snapdragon 8 Gen 3'
    when "slug" in ('macbook-pro-16-space') then 'Apple M3 Pro'
    when "slug" in ('xps-15-platinum') then 'Intel Core i7'
    when "slug" in ('sony-wh-1000xm5') then 'Sony V1 audio processor'
    else "processor"
  end,
  "ram" = case
    when "slug" in ('omoba-titanium-pro-max', 'galaxy-ultra-obsidian') then '8GB'
    when "slug" in ('macbook-pro-16-space') then '18GB unified memory'
    when "slug" in ('xps-15-platinum') then '16GB'
    else "ram"
  end,
  "storage" = case
    when "slug" in ('omoba-titanium-pro-max', 'galaxy-ultra-obsidian') then '256GB'
    when "slug" in ('macbook-pro-16-space', 'xps-15-platinum') then '512GB SSD'
    else "storage"
  end,
  "display" = case
    when "slug" = 'omoba-titanium-pro-max' then '6.7-inch Super Retina XDR'
    when "slug" = 'galaxy-ultra-obsidian' then '6.8-inch Dynamic AMOLED 2X'
    when "slug" = 'macbook-pro-16-space' then '16-inch Liquid Retina XDR'
    when "slug" = 'xps-15-platinum' then '15.6-inch OLED'
    else "display"
  end,
  "camera" = case
    when "slug" = 'omoba-titanium-pro-max' then '48MP main + telephoto camera system'
    when "slug" = 'galaxy-ultra-obsidian' then '200MP wide camera system'
    else "camera"
  end,
  "battery" = case
    when "slug" = 'sony-wh-1000xm5' then 'Up to 30 hours'
    when "slug" in ('omoba-titanium-pro-max', 'galaxy-ultra-obsidian') then 'All-day battery'
    when "slug" in ('macbook-pro-16-space', 'xps-15-platinum') then 'Full workday battery'
    else "battery"
  end,
  "conditionGrade" = coalesce("conditionGrade", case when "condition" = 'NEW' then 'Brand new' else 'Grade A' end),
  "includedAccessories" = coalesce("includedAccessories", 'Original box, charging cable, warranty documentation'),
  "colors" = coalesce("colors", 'Standard')
where "slug" in (
  'omoba-titanium-pro-max',
  'galaxy-ultra-obsidian',
  'macbook-pro-16-space',
  'xps-15-platinum',
  'sony-wh-1000xm5'
);
