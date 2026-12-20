CREATE TABLE IF NOT EXISTS applications (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    accountId INT UNSIGNED NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    theme VARCHAR(100) NOT NULL,
    priority ENUM('Высокий', 'Средний', 'Низкий') NOT NULL,
    status ENUM('Новая', 'В работе', 'На проверке', 'Закрыта', 'Отклонена') NOT NULL DEFAULT 'Новая',
    executorId INT UNSIGNED,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (accountId) REFERENCES accounts(id),
    FOREIGN KEY (executorId) REFERENCES accounts(id),
    INDEX (accountId, updatedAt, id)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4;

CREATE TABLE IF NOT EXISTS attachments (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    applicationId INT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    mimeType VARCHAR(100) NOT NULL,
    content MEDIUMBLOB NOT NULL,

    FOREIGN KEY (applicationId) REFERENCES applications(id)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4;

CREATE TABLE IF NOT EXISTS application_history (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    applicationId INT UNSIGNED NOT NULL,
    accountId INT UNSIGNED NOT NULL,
    action VARCHAR(500) NOT NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (applicationId) REFERENCES applications(id),
    FOREIGN KEY (accountId) REFERENCES accounts(id)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4;
