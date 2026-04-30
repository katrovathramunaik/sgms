SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS event_schedules;
DROP TABLE IF EXISTS event_workflow_history;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS clubs;
DROP TABLE IF EXISTS boards;
DROP TABLE IF EXISTS event_budget;
DROP TABLE IF EXISTS approved_budget_items;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS bills;
DROP TABLE IF EXISTS bill_settlements;
DROP TABLE IF EXISTS fund_details;
DROP TABLE IF EXISTS expense_items;
DROP TABLE IF EXISTS finance_records;
DROP TABLE IF EXISTS board_budget;

SET FOREIGN_KEY_CHECKS = 1;


CREATE TABLE boards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE clubs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    board_id BIGINT NOT NULL,
    FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
);

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    board_id BIGINT,
    club_id BIGINT,
    FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE SET NULL,
    FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE SET NULL
);

CREATE TABLE events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    club_id BIGINT NOT NULL,
    board_id BIGINT NOT NULL,
    event_date DATE,
    venue VARCHAR(255) NOT NULL DEFAULT '',
    budget_required DECIMAL(10, 2) NOT NULL DEFAULT 0,
    expected_participants INT NOT NULL DEFAULT 0,
    document_path VARCHAR(255),
    report_path VARCHAR(255),
    funding_requirements TEXT,
    resources_required TEXT,
    status VARCHAR(50) NOT NULL,
    created_by BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Two-stage proposal fields
    proposal_type VARCHAR(20) NOT NULL DEFAULT 'PRELIMINARY',
    final_proposal_deadline DATE,
    objectives TEXT,
    sponsor_info TEXT,
    institute_funds DECIMAL(10, 2),
    linked_preliminary_id BIGINT,
    FOREIGN KEY (club_id) REFERENCES clubs(id) ON DELETE CASCADE,
    FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);


CREATE TABLE event_schedules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    sub_event_name VARCHAR(255) NOT NULL,
    timing VARCHAR(255) NOT NULL,
    venue VARCHAR(255) NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE TABLE event_workflow_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    action VARCHAR(50) NOT NULL,
    stage VARCHAR(50) NOT NULL,
    comment_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE event_budget (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    description TEXT,
    amount DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE TABLE approved_budget_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    approved_amount DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE TABLE reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL UNIQUE,
    report_pdf VARCHAR(500),
    summary TEXT,
    actual_participants INT,
    actual_expenditure DECIMAL(10, 2),
    submitted_by BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE bill_settlements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL UNIQUE,
    submitted_by BIGINT NOT NULL,
    documents_link VARCHAR(500),
    report_link VARCHAR(500),
    total_collection DECIMAL(10, 2) DEFAULT 0,
    total_expenditure DECIMAL(10, 2) DEFAULT 0,
    advance_taken DECIMAL(10, 2) DEFAULT 0,
    balance DECIMAL(10, 2) DEFAULT 0,
    reimbursement_date DATE,
    remarks TEXT,
    status VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE fund_details (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    bill_id BIGINT NOT NULL,
    source VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (bill_id) REFERENCES bill_settlements(id) ON DELETE CASCADE
);

CREATE TABLE expense_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    bill_id BIGINT NOT NULL,
    category VARCHAR(255) NOT NULL,
    item_name VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    vendor_info VARCHAR(255),
    payment_status VARCHAR(50) DEFAULT 'YET_TO_BE_PAID',
    proof_type VARCHAR(50) DEFAULT 'NONE',
    FOREIGN KEY (bill_id) REFERENCES bill_settlements(id) ON DELETE CASCADE
);

CREATE TABLE finance_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    settlement_id BIGINT NOT NULL UNIQUE,
    processed_by BIGINT NOT NULL,
    type VARCHAR(50) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) NOT NULL,
    transaction_reference VARCHAR(255) NOT NULL,
    remarks TEXT,
    payment_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (settlement_id) REFERENCES bill_settlements(id) ON DELETE CASCADE,
    FOREIGN KEY (processed_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE board_budget (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    board_id BIGINT NOT NULL UNIQUE,
    total_budget DECIMAL(12, 2) DEFAULT 0,
    used_budget DECIMAL(12, 2) DEFAULT 0,
    remaining_budget DECIMAL(12, 2) DEFAULT 0,
    FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
);

CREATE TABLE bills (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    receipt_url VARCHAR(500),
    status VARCHAR(50) NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);
