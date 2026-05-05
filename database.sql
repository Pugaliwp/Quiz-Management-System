CREATE DATABASE IF NOT EXISTS quizdb;
USE quizdb;

CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role ENUM('student', 'teacher') NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL -- increased to 255 for bcrypt hashes
);

CREATE TABLE IF NOT EXISTS quiz (
    quiz_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) UNIQUE NOT NULL,
    duration INT NOT NULL, -- duration in minutes
    created_by INT,
    FOREIGN KEY (created_by) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quiz_sections (
    section_id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT,
    section_name VARCHAR(50) NOT NULL,
    marks_per_question INT NOT NULL DEFAULT 1,
    FOREIGN KEY (quiz_id) REFERENCES quiz(quiz_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS questions (
    q_id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT,
    question_text VARCHAR(255) NOT NULL,
    optionA VARCHAR(100) NOT NULL,
    optionB VARCHAR(100) NOT NULL,
    optionC VARCHAR(100) NOT NULL,
    optionD VARCHAR(100) NOT NULL,
    correct_option VARCHAR(1) NOT NULL,
    section_id INT,
    marks INT DEFAULT 1,
    FOREIGN KEY (quiz_id) REFERENCES quiz(quiz_id) ON DELETE CASCADE,
    FOREIGN KEY (section_id) REFERENCES quiz_sections(section_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS results (
    result_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    quiz_id INT,
    score INT NOT NULL,
    date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quiz(quiz_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS question_answers (
    ans_id INT AUTO_INCREMENT PRIMARY KEY,
    q_id INT,
    correct_option VARCHAR(1) NOT NULL,
    FOREIGN KEY (q_id) REFERENCES questions(q_id) ON DELETE CASCADE
);
