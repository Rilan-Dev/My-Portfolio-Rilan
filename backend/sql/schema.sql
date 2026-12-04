-- Run only in the isolated portfolio database as its owner.
CREATE TABLE IF NOT EXISTS portfolio_drafts (
 collection text NOT NULL CHECK (collection IN ('projects','posts')),
 slug text NOT NULL CHECK (slug ~ '^[a-z0-9-]{1,100}$'),
 revision integer NOT NULL CHECK (revision>0),
 draft jsonb NOT NULL CHECK (jsonb_typeof(draft)='object' AND octet_length(draft::text)<=20000),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(collection,slug)
);
CREATE TABLE IF NOT EXISTS portfolio_probe (
 id integer PRIMARY KEY CHECK(id=1), hits integer NOT NULL DEFAULT 0,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS portfolio_rum_daily (
 day date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
 category text NOT NULL CHECK(category IN ('home','recruiter','project','article','resume','arabic','directory','synthetic')),
 loads integer NOT NULL DEFAULT 0 CHECK(loads BETWEEN 0 AND 1000),
 ttfb_sum bigint NOT NULL DEFAULT 0, ttfb_count integer NOT NULL DEFAULT 0,
 fcp_sum bigint NOT NULL DEFAULT 0, fcp_count integer NOT NULL DEFAULT 0,
 lcp_sum bigint NOT NULL DEFAULT 0, lcp_count integer NOT NULL DEFAULT 0,
 cls_sum bigint NOT NULL DEFAULT 0, cls_count integer NOT NULL DEFAULT 0,
 PRIMARY KEY(day,category)
);
