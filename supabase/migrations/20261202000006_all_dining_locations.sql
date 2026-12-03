-- add the quick service dining spots (they only have an all day menu)
-- bruin bowl is skipped since it doesn't post a menu online

insert into public.dining_halls (slug, name, source_url, is_residential) values
  ('bruin-cafe',        'Bruin Café',           'https://dining.ucla.edu/bruin-cafe/',           false),
  ('cafe-1919',         'Café 1919',            'https://dining.ucla.edu/cafe-1919/',            false),
  ('epicuria-ackerman', 'Epicuria at Ackerman', 'https://dining.ucla.edu/epicuria-at-ackerman/', false),
  ('rendezvous',        'Rendezvous',           'https://dining.ucla.edu/rendezvous/',           false),
  ('the-drey',          'The Drey',             'https://dining.ucla.edu/the-drey/',             false),
  ('the-study',         'The Study at Hedrick', 'https://dining.ucla.edu/the-study-at-hedrick/', false)
on conflict (slug) do nothing;

alter table public.menu_appearances drop constraint if exists menu_appearances_meal_period_check;
alter table public.menu_appearances add constraint menu_appearances_meal_period_check
  check (meal_period in ('breakfast', 'brunch', 'lunch', 'dinner', 'extended_dinner', 'late_night', 'all_day'));
