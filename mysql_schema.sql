-- Login History Table
-- Stores user login attempts with timestamp, IP, and status.
CREATE TABLE IF NOT EXISTS login_history (
    id INT AUTO_INCREMENT PRIMARY KEY,         -- Unique identifier for each login attempt
    user VARCHAR(64) NOT NULL,                 -- Username of the person logging in
    time DATETIME NOT NULL,                    -- Timestamp of the login attempt
    ip VARCHAR(45) NOT NULL,                   -- IP address from which login was attempted
    status ENUM('Success', 'Failed') NOT NULL  -- Status of the login attempt
);

-- Admission History Table
-- Tracks patient admissions and discharges by date and department.
CREATE TABLE IF NOT EXISTS admission_history (
    id INT AUTO_INCREMENT PRIMARY KEY,             -- Unique identifier for each admission record
    patient VARCHAR(128) NOT NULL,                 -- Name or identifier of the patient
    date DATE NOT NULL,                            -- Date of admission or discharge
    department VARCHAR(64) NOT NULL,               -- Department where patient was admitted
    status ENUM('Admitted', 'Discharged') NOT NULL -- Admission status
);

-- Expenditure History Table
-- Records financial expenditures by date and category.
CREATE TABLE IF NOT EXISTS expenditure_history (
    id INT AUTO_INCREMENT PRIMARY KEY,      -- Unique identifier for each expenditure
    date DATE NOT NULL,                     -- Date of the expenditure
    category VARCHAR(128) NOT NULL,         -- Category of the expenditure (e.g., equipment, salaries)
    amount DECIMAL(10,2) NOT NULL           -- Amount spent
);

-- Rooms Table
-- Tracks the number of available rooms in the hospital.
CREATE TABLE IF NOT EXISTS rooms (
    id INT AUTO_INCREMENT PRIMARY KEY,      -- Unique identifier for each room record
    available INT NOT NULL                  -- Number of available rooms
);

-- Example: Insert initial rooms available
INSERT INTO rooms (available) VALUES (18);

-- Example: Retrieve data for dashboard
SELECT * FROM login_history ORDER BY time DESC LIMIT 10;
SELECT * FROM admission_history ORDER BY date DESC LIMIT 10;
SELECT * FROM expenditure_history ORDER BY date DESC LIMIT 10;
SELECT available FROM rooms WHERE id=1;
