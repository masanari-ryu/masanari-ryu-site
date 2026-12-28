-- 旧サイト（ChatGPT Sites）から 2026-12-28 に引き継いだカウンターとランキング
INSERT INTO `counters` (`key`, `value`) VALUES ('secret', 1122)
ON CONFLICT(`key`) DO UPDATE SET `value` = max(`value`, excluded.`value`);
--> statement-breakpoint
INSERT INTO `secret_scores` (`name`, `score`, `created_at`) VALUES
('John', 920, '2026-09-23T08:29:12.520Z'),
('Ryu', 910, '2026-09-21T13:27:10.202Z'),
('Juria', 820, '2026-09-21T13:33:03.605Z'),
('Jiro', 780, '2026-09-21T12:46:09.071Z'),
('sato', 770, '2026-09-21T08:47:13.713Z');
