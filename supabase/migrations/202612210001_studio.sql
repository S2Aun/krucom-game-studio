-- Fresh project only. Access exclusively through the verified server function.
create schema if not exists studio;
revoke all on schema studio from public, anon, authenticated;
set search_path = studio;
CREATE TABLE IF NOT EXISTS studio.games (
 id TEXT PRIMARY KEY, data TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0, plays INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS studio.settings (
 key TEXT PRIMARY KEY, value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS studio.visitor_events (
 event_key TEXT PRIMARY KEY,
 visitor_id TEXT NOT NULL,
 session_id TEXT NOT NULL,
 event_type TEXT NOT NULL CHECK(event_type IN ('visit','game_open')),
 game_id TEXT NOT NULL DEFAULT '',
 created_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_visitor_events_date ON visitor_events(created_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_visitor_events_visitor_date ON visitor_events(visitor_id,created_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS studio.community_messages (
 id TEXT PRIMARY KEY,
 kind TEXT NOT NULL CHECK(kind IN ('feedback','comment')),
 game_id TEXT NOT NULL DEFAULT '',
 topic TEXT NOT NULL DEFAULT '',
 rating INTEGER NOT NULL DEFAULT 0 CHECK(rating BETWEEN 0 AND 5),
 message TEXT NOT NULL,
 status TEXT NOT NULL,
 owner_reply TEXT NOT NULL DEFAULT '',
 submitter_hash TEXT NOT NULL,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_community_status_date ON community_messages(kind,status,created_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_community_submitter_date ON community_messages(submitter_hash,created_at);

CREATE TABLE IF NOT EXISTS studio.studio_log(id TEXT PRIMARY KEY, action TEXT NOT NULL, subject TEXT NOT NULL, created_at TEXT NOT NULL);

revoke all on all tables in schema studio from public, anon, authenticated;
insert into storage.buckets(id,name,public) values('studio-assets','studio-assets',false) on conflict(id) do nothing;


alter table studio.games enable row level security;
alter table studio.settings enable row level security;
alter table studio.visitor_events enable row level security;
alter table studio.community_messages enable row level security;
alter table studio.studio_log enable row level security;
reset search_path;
