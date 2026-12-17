-- 0010: focal point of pack and service thumbnails, in percent (50/50 = centre).
-- Cards crop the thumbnail to 4:3 or a square; the creator picks which part stays visible.
alter table packs
  add column thumb_x smallint not null default 50 check (thumb_x between 0 and 100),
  add column thumb_y smallint not null default 50 check (thumb_y between 0 and 100);
alter table services
  add column thumb_x smallint not null default 50 check (thumb_x between 0 and 100),
  add column thumb_y smallint not null default 50 check (thumb_y between 0 and 100);
grant update (thumb_x, thumb_y) on packs to authenticated;
grant update (thumb_x, thumb_y) on services to authenticated;
