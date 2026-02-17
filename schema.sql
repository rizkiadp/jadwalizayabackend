-- Users Table
create table users (
  id text primary key,
  username text unique not null,
  password text not null
);

-- Schedules Table
create table schedules (
  id text primary key,
  user_id text references users(id) on delete cascade,
  course_name text,
  room text,
  lecturer text,
  day text,
  start_time text,
  end_time text,
  type text
);

-- Tasks Table
create table tasks (
  id text primary key,
  user_id text references users(id) on delete cascade,
  title text,
  course text,
  date text,
  priority text,
  notes text,
  completed boolean default false
);

-- Row Level Security (RLS) - Optional for now but good practice
-- alter table users enable row level security;
-- alter table schedules enable row level security;
-- alter table tasks enable row level security;
