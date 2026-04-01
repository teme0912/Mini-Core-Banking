-- Project: little custmer regstration
-- MySQL 8+ script

CREATE DATABASE IF NOT EXISTS cr;

CREATE TABLE IF NOT EXISTS cr.client_common (
  account_number CHAR(4) PRIMARY KEY,
  category VARCHAR(20) NOT NULL,
  client_type VARCHAR(30) NOT NULL,
  client_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL UNIQUE,
  address_line VARCHAR(255) NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CHECK (category IN ('INDIVIDUAL', 'NON_INDIVIDUAL')),
  CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'HOLD'))
) ENGINE=InnoDB;

SET @status_col_exists = (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = 'cr'
    AND TABLE_NAME = 'client_common'
    AND COLUMN_NAME = 'status'
);

SET @sql_add_status = IF(
  @status_col_exists = 0,
  'ALTER TABLE cr.client_common ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT ''PENDING''',
  'SELECT 1'
);
PREPARE stmt_add_status FROM @sql_add_status;
EXECUTE stmt_add_status;
DEALLOCATE PREPARE stmt_add_status;

CREATE TABLE IF NOT EXISTS cr.admin_users (
  username VARCHAR(60) PRIMARY KEY,
  password_text VARCHAR(100) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO cr.admin_users (username, password_text)
VALUES ('temu', '1234')
ON DUPLICATE KEY UPDATE username = username;

CREATE TABLE IF NOT EXISTS cr.client_status_history (
  history_id INT AUTO_INCREMENT PRIMARY KEY,
  account_number CHAR(4) NOT NULL,
  old_status VARCHAR(20) NOT NULL,
  new_status VARCHAR(20) NOT NULL,
  changed_by VARCHAR(60) NOT NULL,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_status_account (account_number),
  CONSTRAINT fk_history_common FOREIGN KEY (account_number)
    REFERENCES cr.client_common (account_number)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cr.individual_clients (
  account_number CHAR(4) PRIMARY KEY,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(20) NULL,
  national_id VARCHAR(50) NOT NULL,
  occupation VARCHAR(80) NULL,
  guardian_name VARCHAR(120) NULL,
  CONSTRAINT fk_individual_common FOREIGN KEY (account_number)
    REFERENCES cr.client_common (account_number)
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cr.non_individual_clients (
  account_number CHAR(4) PRIMARY KEY,
  registration_number VARCHAR(60) NOT NULL,
  tax_id VARCHAR(60) NOT NULL,
  incorporation_date DATE NOT NULL,
  contact_person VARCHAR(120) NOT NULL,
  contact_person_id VARCHAR(60) NULL,
  CONSTRAINT fk_non_individual_common FOREIGN KEY (account_number)
    REFERENCES cr.client_common (account_number)
    ON DELETE CASCADE
) ENGINE=InnoDB;

DROP FUNCTION IF EXISTS cr.fn_calculate_age;
DELIMITER $$
CREATE FUNCTION cr.fn_calculate_age(p_dob DATE)
RETURNS INT
NOT DETERMINISTIC
READS SQL DATA
BEGIN
  RETURN TIMESTAMPDIFF(YEAR, p_dob, CURDATE());
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS cr.sp_register_customer;
DELIMITER $$
CREATE PROCEDURE cr.sp_register_customer(
  IN p_category VARCHAR(20),
  IN p_client_type VARCHAR(30),
  IN p_client_name VARCHAR(120),
  IN p_email VARCHAR(150),
  IN p_phone VARCHAR(20),
  IN p_address_line VARCHAR(255),
  IN p_date_of_birth DATE,
  IN p_gender VARCHAR(20),
  IN p_national_id VARCHAR(50),
  IN p_occupation VARCHAR(80),
  IN p_guardian_name VARCHAR(120),
  IN p_registration_number VARCHAR(60),
  IN p_tax_id VARCHAR(60),
  IN p_incorporation_date DATE,
  IN p_contact_person VARCHAR(120),
  IN p_contact_person_id VARCHAR(60)
)
BEGIN
  DECLARE v_account CHAR(4);
  DECLARE v_last_account CHAR(4);
  DECLARE v_next_number INT;
  DECLARE v_age INT DEFAULT NULL;

  IF p_category NOT IN ('INDIVIDUAL', 'NON_INDIVIDUAL') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Category must be INDIVIDUAL or NON_INDIVIDUAL.';
  END IF;

  IF p_category = 'INDIVIDUAL' AND p_client_type NOT IN ('INDIVIDUAL_CLIENT', 'MINORS', 'GROUPS', 'STAFFS') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Invalid individual client type.';
  END IF;

  IF p_category = 'NON_INDIVIDUAL' AND p_client_type NOT IN ('CORPORATE', 'ASSOCIATION', 'BANK', 'NGOS') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Invalid non-individual client type.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM cr.client_common WHERE email = p_email OR phone = p_phone
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Email or phone already registered.';
  END IF;

  START TRANSACTION;

  SELECT account_number INTO v_last_account
  FROM cr.client_common
  ORDER BY account_number DESC
  LIMIT 1
  FOR UPDATE;

  SET v_next_number = COALESCE(CAST(v_last_account AS UNSIGNED), 999) + 1;

  IF v_next_number > 9999 THEN
    ROLLBACK;
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = '4-digit account number space exhausted.';
  END IF;

  SET v_account = LPAD(v_next_number, 4, '0');

  INSERT INTO cr.client_common (
    account_number,
    category,
    client_type,
    client_name,
    email,
    phone,
    address_line,
    status
  ) VALUES (
    v_account,
    p_category,
    p_client_type,
    p_client_name,
    p_email,
    p_phone,
    p_address_line,
    'PENDING'
  );

  IF p_category = 'INDIVIDUAL' THEN
    IF p_date_of_birth IS NULL OR p_national_id IS NULL OR p_national_id = '' THEN
      ROLLBACK;
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Individual KYC requires date_of_birth and national_id.';
    END IF;

    SET v_age = cr.fn_calculate_age(p_date_of_birth);

    IF p_client_type = 'MINORS' AND v_age >= 18 THEN
      ROLLBACK;
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'MINORS client must be below 18 years.';
    END IF;

    IF p_client_type <> 'MINORS' AND v_age < 18 THEN
      ROLLBACK;
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Client must be at least 18 years old.';
    END IF;

    IF p_client_type = 'MINORS' AND (p_guardian_name IS NULL OR p_guardian_name = '') THEN
      ROLLBACK;
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Guardian name is required for minors.';
    END IF;

    INSERT INTO cr.individual_clients (
      account_number,
      date_of_birth,
      gender,
      national_id,
      occupation,
      guardian_name
    ) VALUES (
      v_account,
      p_date_of_birth,
      p_gender,
      p_national_id,
      p_occupation,
      p_guardian_name
    );
  ELSE
    IF p_registration_number IS NULL OR p_registration_number = '' OR p_tax_id IS NULL OR p_tax_id = '' OR p_incorporation_date IS NULL OR p_contact_person IS NULL OR p_contact_person = '' THEN
      ROLLBACK;
      SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Non-individual KYC requires registration_number, tax_id, incorporation_date, and contact_person.';
    END IF;

    INSERT INTO cr.non_individual_clients (
      account_number,
      registration_number,
      tax_id,
      incorporation_date,
      contact_person,
      contact_person_id
    ) VALUES (
      v_account,
      p_registration_number,
      p_tax_id,
      p_incorporation_date,
      p_contact_person,
      p_contact_person_id
    );
  END IF;

  COMMIT;

  SELECT
    v_account AS account_number,
    p_category AS category,
    p_client_type AS client_type,
    p_client_name AS client_name,
    'PENDING' AS status,
    v_age AS age;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS cr.sp_get_dashboard_data;
DELIMITER $$
CREATE PROCEDURE cr.sp_get_dashboard_data()
BEGIN
  SELECT
    c.account_number,
    c.category,
    c.client_type,
    c.client_name,
    c.email,
    c.phone,
    c.address_line,
    c.status,
    CASE
      WHEN c.category = 'INDIVIDUAL' THEN cr.fn_calculate_age(i.date_of_birth)
      ELSE NULL
    END AS age,
    i.national_id,
    n.registration_number,
    n.tax_id,
    c.created_at
  FROM cr.client_common c
  LEFT JOIN cr.individual_clients i ON i.account_number = c.account_number
  LEFT JOIN cr.non_individual_clients n ON n.account_number = c.account_number
  ORDER BY c.created_at DESC;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS cr.sp_admin_login;
DELIMITER $$
CREATE PROCEDURE cr.sp_admin_login(
  IN p_username VARCHAR(60),
  IN p_password VARCHAR(100)
)
BEGIN
  SELECT
    username,
    CASE
      WHEN password_text = p_password THEN 1
      ELSE 0
    END AS is_valid
  FROM cr.admin_users
  WHERE username = p_username;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS cr.sp_update_client_status;
DELIMITER $$
CREATE PROCEDURE cr.sp_update_client_status(
  IN p_account_number CHAR(4),
  IN p_new_status VARCHAR(20),
  IN p_admin_username VARCHAR(60)
)
BEGIN
  DECLARE v_old_status VARCHAR(20);

  IF p_new_status NOT IN ('PENDING', 'APPROVED', 'REJECTED', 'HOLD') THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Invalid status. Use PENDING, APPROVED, REJECTED, or HOLD.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM cr.admin_users WHERE username = p_admin_username) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Admin user not found.';
  END IF;

  SELECT status INTO v_old_status
  FROM cr.client_common
  WHERE account_number = p_account_number;

  IF v_old_status IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Client account number not found.';
  END IF;

  UPDATE cr.client_common
  SET status = p_new_status
  WHERE account_number = p_account_number;

  INSERT INTO cr.client_status_history (
    account_number,
    old_status,
    new_status,
    changed_by
  ) VALUES (
    p_account_number,
    v_old_status,
    p_new_status,
    p_admin_username
  );

  SELECT
    p_account_number AS account_number,
    v_old_status AS old_status,
    p_new_status AS new_status,
    p_admin_username AS changed_by;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS cr.sp_admin_change_password;
DELIMITER $$
CREATE PROCEDURE cr.sp_admin_change_password(
  IN p_username VARCHAR(60),
  IN p_old_password VARCHAR(100),
  IN p_new_password VARCHAR(100)
)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM cr.admin_users
    WHERE username = p_username AND password_text = p_old_password
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Old password is incorrect.';
  END IF;

  UPDATE cr.admin_users
  SET password_text = p_new_password
  WHERE username = p_username;

  SELECT
    p_username AS username,
    'Password updated successfully.' AS message;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS cr.sp_get_status_history;
DELIMITER $$
CREATE PROCEDURE cr.sp_get_status_history()
BEGIN
  SELECT
    h.history_id,
    h.account_number,
    c.client_name,
    h.old_status,
    h.new_status,
    h.changed_by,
    h.changed_at
  FROM cr.client_status_history h
  INNER JOIN cr.client_common c ON c.account_number = h.account_number
  ORDER BY h.changed_at DESC;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS cr.sp_get_individual_clients;
DELIMITER $$
CREATE PROCEDURE cr.sp_get_individual_clients()
BEGIN
  SELECT
    c.account_number,
    c.client_type,
    c.client_name,
    c.email,
    c.phone,
    i.date_of_birth,
    cr.fn_calculate_age(i.date_of_birth) AS age,
    i.gender,
    i.national_id,
    i.occupation,
    i.guardian_name,
    c.created_at
  FROM cr.client_common c
  INNER JOIN cr.individual_clients i ON i.account_number = c.account_number
  WHERE c.category = 'INDIVIDUAL'
  ORDER BY c.created_at DESC;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS cr.sp_get_non_individual_clients;
DELIMITER $$
CREATE PROCEDURE cr.sp_get_non_individual_clients()
BEGIN
  SELECT
    c.account_number,
    c.client_type,
    c.client_name,
    c.email,
    c.phone,
    n.registration_number,
    n.tax_id,
    n.incorporation_date,
    n.contact_person,
    n.contact_person_id,
    c.created_at
  FROM cr.client_common c
  INNER JOIN cr.non_individual_clients n ON n.account_number = c.account_number
  WHERE c.category = 'NON_INDIVIDUAL'
  ORDER BY c.created_at DESC;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS cr.sp_find_customer_by_phone;
DELIMITER $$
CREATE PROCEDURE cr.sp_find_customer_by_phone(
  IN p_phone VARCHAR(20)
)
BEGIN
  SELECT
    account_number,
    client_name,
    phone,
    category,
    client_type,
    status
  FROM cr.client_common
  WHERE phone = p_phone
  LIMIT 1;
END$$
DELIMITER ;
