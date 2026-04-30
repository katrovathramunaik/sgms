-- Insert Boards
INSERT INTO boards (name) VALUES ('Technical Board');
INSERT INTO boards (name) VALUES ('Cultural Board');
INSERT INTO boards (name) VALUES ('Sports Board');
INSERT INTO boards (name) VALUES ('Welfare Board');

-- Insert Clubs for Technical Board (id = 1)
INSERT INTO clubs (name, board_id) VALUES ('Programming Club', 1);
INSERT INTO clubs (name, board_id) VALUES ('Techno Crats', 1);
INSERT INTO clubs (name, board_id) VALUES ('Mavericks – The Machine Learning Society', 1);

-- Insert Clubs for Cultural Board (id = 2)
INSERT INTO clubs (name, board_id) VALUES ('Dance Club', 2);
INSERT INTO clubs (name, board_id) VALUES ('Photography Club', 2);
INSERT INTO clubs (name, board_id) VALUES ('Music Club', 2);
INSERT INTO clubs (name, board_id) VALUES ('Movie Club', 2);
INSERT INTO clubs (name, board_id) VALUES ('Literary Club', 2);
INSERT INTO clubs (name, board_id) VALUES ('Quiz Club', 2);
INSERT INTO clubs (name, board_id) VALUES ('Drama Club', 2);
INSERT INTO clubs (name, board_id) VALUES ('Fine Arts Club', 2);
INSERT INTO clubs (name, board_id) VALUES ('Reading Club', 2);

-- Insert Clubs for Sports Board (id = 3)
INSERT INTO clubs (name, board_id) VALUES ('Outdoor Club', 3);
INSERT INTO clubs (name, board_id) VALUES ('Indoor Club', 3);

-- Insert Clubs for Welfare Board (id = 4)
INSERT INTO clubs (name, board_id) VALUES ('Eco & Outreach Club', 4);
INSERT INTO clubs (name, board_id) VALUES ('Health Club', 4);
INSERT INTO clubs (name, board_id) VALUES ('Girls’ Empowerment Group (GEG)', 4);

-- Dummy user passwords are set to "password" for simplicity since we're using simple authentication
INSERT INTO users (name, email, password_hash, role, club_id, board_id) VALUES 
('CC Programming', 'cc_prog@sgms.edu', 'password', 'CLUB_COORDINATOR', 1, 1),
('CC Dance', 'cc_dance@sgms.edu', 'password', 'CLUB_COORDINATOR', 4, 2),
('CC Outdoor', 'cc_outdoor@sgms.edu', 'password', 'CLUB_COORDINATOR', 13, 3),

('GS Tech', 'gs_tech@sgms.edu', 'password', 'GS', NULL, 1),
('GS Cult', 'gs_cult@sgms.edu', 'password', 'GS', NULL, 2),

('Faculty Tech', 'fac_tech@sgms.edu', 'password', 'FACULTY_COORDINATOR', NULL, 1),
('Faculty Cult', 'fac_cult@sgms.edu', 'password', 'FACULTY_COORDINATOR', NULL, 2),

('SA Office Admin', 'sa@sgms.edu', 'password', 'SA_OFFICE', NULL, NULL),
('ADSA Admin', 'adsa@sgms.edu', 'password', 'ADSA', NULL, NULL),
('President', 'president@sgms.edu', 'password', 'PRESIDENT', NULL, NULL),
('Vice President', 'vp@sgms.edu', 'password', 'VICE_PRESIDENT', NULL, NULL),
('Finance Office', 'finance@sgms.edu', 'password', 'FINANCE_OFFICE', NULL, NULL);

-- Seed Board Budgets (total annual allocation per board)
INSERT INTO board_budget (board_id, total_budget, used_budget, remaining_budget) VALUES (1, 500000, 0, 500000);
INSERT INTO board_budget (board_id, total_budget, used_budget, remaining_budget) VALUES (2, 600000, 0, 600000);
INSERT INTO board_budget (board_id, total_budget, used_budget, remaining_budget) VALUES (3, 300000, 0, 300000);
INSERT INTO board_budget (board_id, total_budget, used_budget, remaining_budget) VALUES (4, 250000, 0, 250000);
