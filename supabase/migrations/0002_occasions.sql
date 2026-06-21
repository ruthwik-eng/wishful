-- Migration: Add occasion support to wishes table
-- Allows wishes to be categorized by occasion type with flexible metadata

ALTER TABLE wishes ADD COLUMN occasion TEXT NOT NULL DEFAULT 'birthday'
  CHECK (occasion IN ('birthday','anniversary','mothers_day','fathers_day','custom'));

ALTER TABLE wishes ADD COLUMN occasion_meta JSONB NOT NULL DEFAULT '{}'::jsonb;

-- occasion_meta holds occasion-specific extras without new columns per occasion,
-- e.g. {"yearsTogether": 5} for anniversary, {"customLabel": "Happy Retirement"} for custom
