create table if not exists public.academic_tasks (
  id uuid primary key,
  title text not null,
  description text not null default '',
  status text not null check (status in ('Por hacer', 'En curso', 'Completado')),
  priority text not null check (priority in ('Alta', 'Media', 'Baja')),
  due date,
  assignee text not null default ''
);

alter table public.academic_tasks add column if not exists assignee text not null default '';
