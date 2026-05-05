-- 1. Verify root authentication plugin (if caching_sha2_password is not working well with your setup)
-- This ensures 'root' can login via standard password method
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '12345678';
FLUSH PRIVILEGES;

-- 2. Ensure quizdb exists
CREATE DATABASE IF NOT EXISTS quizdb;

-- 3. Recreate 'quizuser' cleanly for localhost
DROP USER IF EXISTS 'quizuser'@'localhost';
CREATE USER 'quizuser'@'localhost' IDENTIFIED WITH mysql_native_password BY '12345678';
GRANT ALL PRIVILEGES ON quizdb.* TO 'quizuser'@'localhost';

-- 4. Recreate 'quizuser' for 127.0.0.1 to prevent host mapping issues
DROP USER IF EXISTS 'quizuser'@'127.0.0.1';
CREATE USER 'quizuser'@'127.0.0.1' IDENTIFIED WITH mysql_native_password BY '12345678';
GRANT ALL PRIVILEGES ON quizdb.* TO 'quizuser'@'127.0.0.1';

-- 5. Apply all privilege changes
FLUSH PRIVILEGES;

-- 6. Audit current users (Run this separately in your client to view)
-- SELECT user, host, plugin FROM mysql.user;
