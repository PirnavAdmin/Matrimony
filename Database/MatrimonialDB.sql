create database MatrimonialDB;

use MatrimonialDB;

-- Table 1: Users (Owner: Venkatesh Mandela)
CREATE TABLE Users (
    UserId INT IDENTITY(1,1) PRIMARY KEY,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(150) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(MAX) NOT NULL,
    CreatedAt DATETIME2 DEFAULT GETUTCDATE()
);


-- Table 2: MatrimonialProfiles (Owner: Pavitra Kotyada)
CREATE TABLE MatrimonialProfiles (
    ProfileId INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL UNIQUE,
    Gender NVARCHAR(20) NOT NULL,
    DateOfBirth DATE NOT NULL,
    Religion NVARCHAR(50) NULL,
    Caste NVARCHAR(50) NULL,
    MotherTongue NVARCHAR(50) NULL,
    MaritalStatus NVARCHAR(30) DEFAULT 'Never Married',
    HeightCm INT NULL,
    Location NVARCHAR(100) NOT NULL,
    Education NVARCHAR(100) NOT NULL,
    Profession NVARCHAR(100) NOT NULL,
    AnnualIncome NVARCHAR(50) NULL,
    FatherName NVARCHAR(100) NULL,
    MotherName NVARCHAR(100) NULL,
    SiblingsCount INT DEFAULT 0,
    FamilyType NVARCHAR(30) NULL,
    AboutMe NVARCHAR(1000) NULL,
    PhotoUrl NVARCHAR(300) NULL,
    UpdatedAt DATETIME2 DEFAULT GETUTCDATE(),
    CONSTRAINT FK_Profiles_Users FOREIGN KEY (UserId) REFERENCES Users(UserId) ON DELETE CASCADE
);


-- Table 3: InterestRequests (Owner: Tittula Praveen Sai)
CREATE TABLE InterestRequests (
    InterestId INT IDENTITY(1,1) PRIMARY KEY,
    SenderId INT NOT NULL,
    ReceiverId INT NOT NULL,
    Status NVARCHAR(20) NOT NULL DEFAULT 'Pending',
    Message NVARCHAR(500) NULL,
    SentAt DATETIME2 DEFAULT GETUTCDATE(),
    RespondedAt DATETIME2 NULL,
    CONSTRAINT FK_Interest_Sender FOREIGN KEY (SenderId) REFERENCES Users(UserId),
    CONSTRAINT FK_Interest_Receiver FOREIGN KEY (ReceiverId) REFERENCES Users(UserId),
    CONSTRAINT UQ_Sender_Receiver UNIQUE (SenderId, ReceiverId)
);

