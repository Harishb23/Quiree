IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [Enquiries] (
        [Id] uniqueidentifier NOT NULL,
        [Name] nvarchar(100) NOT NULL,
        [Email] nvarchar(256) NOT NULL,
        [Phone] nvarchar(30) NULL,
        [Subject] nvarchar(150) NOT NULL,
        [Message] nvarchar(3000) NOT NULL,
        [Status] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Enquiries] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [ProfileTemplates] (
        [Id] int NOT NULL IDENTITY,
        [Key] nvarchar(50) NOT NULL,
        [Name] nvarchar(80) NOT NULL,
        [Description] nvarchar(300) NOT NULL,
        [IsPremium] bit NOT NULL,
        [IsActive] bit NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_ProfileTemplates] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [SubscriptionPlans] (
        [Id] int NOT NULL IDENTITY,
        [Code] nvarchar(40) NOT NULL,
        [Name] nvarchar(80) NOT NULL,
        [Description] nvarchar(300) NOT NULL,
        [PriceInPaise] bigint NOT NULL,
        [Currency] nvarchar(3) NOT NULL,
        [DurationDays] int NOT NULL,
        [MaxModes] int NOT NULL,
        [AllowsPremiumTemplates] bit NOT NULL,
        [IsActive] bit NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_SubscriptionPlans] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [Users] (
        [Id] uniqueidentifier NOT NULL,
        [Email] nvarchar(256) NOT NULL,
        [NormalizedEmail] nvarchar(256) NOT NULL,
        [PasswordHash] nvarchar(500) NULL,
        [GoogleSubject] nvarchar(100) NULL,
        [Role] int NOT NULL,
        [PublicSlug] nvarchar(30) NOT NULL,
        [PasswordResetTokenHash] nvarchar(128) NULL,
        [PasswordResetExpiresAt] datetime2 NULL,
        [LastLoginAt] datetime2 NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Users] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [ProfileModes] (
        [Id] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [ModeName] nvarchar(60) NOT NULL,
        [ModeType] int NOT NULL,
        [Designation] nvarchar(120) NULL,
        [CompanyName] nvarchar(150) NULL,
        [Summary] nvarchar(3000) NULL,
        [ContactEmail] nvarchar(256) NULL,
        [ContactPhone] nvarchar(30) NULL,
        [Location] nvarchar(150) NULL,
        [Website] nvarchar(300) NULL,
        [BusinessName] nvarchar(150) NULL,
        [Industry] nvarchar(100) NULL,
        [BusinessDescription] nvarchar(3000) NULL,
        [CompanyWebsite] nvarchar(300) NULL,
        [GitHubUrl] nvarchar(300) NULL,
        [IsPublished] bit NOT NULL,
        [IsDefault] bit NOT NULL,
        [SortOrder] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_ProfileModes] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_ProfileModes_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [PublicProfileSettings] (
        [Id] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [IsPublic] bit NOT NULL,
        [AllowViewerModeSelection] bit NOT NULL,
        [PermanentUrl] nvarchar(300) NOT NULL,
        [QrReference] nvarchar(32) NOT NULL,
        [QrGeneratedAt] datetime2 NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_PublicProfileSettings] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_PublicProfileSettings_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [Subscriptions] (
        [Id] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [PlanId] int NOT NULL,
        [Status] int NOT NULL,
        [StartsAt] datetime2 NULL,
        [ExpiresAt] datetime2 NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Subscriptions] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Subscriptions_SubscriptionPlans_PlanId] FOREIGN KEY ([PlanId]) REFERENCES [SubscriptionPlans] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_Subscriptions_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [UserProfiles] (
        [Id] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [FullName] nvarchar(100) NOT NULL,
        [PhotoUrl] nvarchar(500) NULL,
        [Email] nvarchar(256) NULL,
        [Mobile] nvarchar(30) NULL,
        [Location] nvarchar(150) NULL,
        [Website] nvarchar(300) NULL,
        [Summary] nvarchar(2000) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_UserProfiles] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_UserProfiles_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [Achievements] (
        [Id] uniqueidentifier NOT NULL,
        [Title] nvarchar(200) NOT NULL,
        [Description] nvarchar(1000) NULL,
        [Date] date NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [ProfileModeId] uniqueidentifier NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_Achievements] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Achievements_ProfileModes_ProfileModeId] FOREIGN KEY ([ProfileModeId]) REFERENCES [ProfileModes] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [Certifications] (
        [Id] uniqueidentifier NOT NULL,
        [Name] nvarchar(200) NOT NULL,
        [Issuer] nvarchar(150) NULL,
        [IssueDate] date NULL,
        [CredentialUrl] nvarchar(500) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [ProfileModeId] uniqueidentifier NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_Certifications] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Certifications_ProfileModes_ProfileModeId] FOREIGN KEY ([ProfileModeId]) REFERENCES [ProfileModes] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [CustomSections] (
        [Id] uniqueidentifier NOT NULL,
        [Title] nvarchar(100) NOT NULL,
        [Content] nvarchar(4000) NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [ProfileModeId] uniqueidentifier NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_CustomSections] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_CustomSections_ProfileModes_ProfileModeId] FOREIGN KEY ([ProfileModeId]) REFERENCES [ProfileModes] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [EducationDetails] (
        [Id] uniqueidentifier NOT NULL,
        [Degree] nvarchar(150) NOT NULL,
        [Institution] nvarchar(200) NOT NULL,
        [FieldOfStudy] nvarchar(150) NULL,
        [StartYear] int NULL,
        [EndYear] int NULL,
        [Grade] nvarchar(50) NULL,
        [Description] nvarchar(1000) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [ProfileModeId] uniqueidentifier NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_EducationDetails] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_EducationDetails_ProfileModes_ProfileModeId] FOREIGN KEY ([ProfileModeId]) REFERENCES [ProfileModes] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [ModeTemplateMappings] (
        [Id] uniqueidentifier NOT NULL,
        [ProfileModeId] uniqueidentifier NOT NULL,
        [TemplateId] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_ModeTemplateMappings] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_ModeTemplateMappings_ProfileModes_ProfileModeId] FOREIGN KEY ([ProfileModeId]) REFERENCES [ProfileModes] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_ModeTemplateMappings_ProfileTemplates_TemplateId] FOREIGN KEY ([TemplateId]) REFERENCES [ProfileTemplates] ([Id]) ON DELETE NO ACTION
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [ProfileSkills] (
        [Id] uniqueidentifier NOT NULL,
        [Name] nvarchar(80) NOT NULL,
        [Category] nvarchar(80) NULL,
        [Level] int NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [ProfileModeId] uniqueidentifier NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_ProfileSkills] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_ProfileSkills_ProfileModes_ProfileModeId] FOREIGN KEY ([ProfileModeId]) REFERENCES [ProfileModes] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [Projects] (
        [Id] uniqueidentifier NOT NULL,
        [Title] nvarchar(150) NOT NULL,
        [Role] nvarchar(120) NULL,
        [Description] nvarchar(2000) NULL,
        [TechStack] nvarchar(300) NULL,
        [Outcome] nvarchar(1000) NULL,
        [Url] nvarchar(500) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [ProfileModeId] uniqueidentifier NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_Projects] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Projects_ProfileModes_ProfileModeId] FOREIGN KEY ([ProfileModeId]) REFERENCES [ProfileModes] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [Services] (
        [Id] uniqueidentifier NOT NULL,
        [Name] nvarchar(150) NOT NULL,
        [Description] nvarchar(1000) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [ProfileModeId] uniqueidentifier NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_Services] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Services_ProfileModes_ProfileModeId] FOREIGN KEY ([ProfileModeId]) REFERENCES [ProfileModes] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [WorkExperiences] (
        [Id] uniqueidentifier NOT NULL,
        [Title] nvarchar(120) NOT NULL,
        [Company] nvarchar(150) NOT NULL,
        [Location] nvarchar(150) NULL,
        [StartDate] date NULL,
        [EndDate] date NULL,
        [IsCurrent] bit NOT NULL,
        [Description] nvarchar(2000) NULL,
        [Responsibilities] nvarchar(4000) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        [ProfileModeId] uniqueidentifier NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_WorkExperiences] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_WorkExperiences_ProfileModes_ProfileModeId] FOREIGN KEY ([ProfileModeId]) REFERENCES [ProfileModes] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [Payments] (
        [Id] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [PlanId] int NOT NULL,
        [SubscriptionId] uniqueidentifier NULL,
        [RazorpayOrderId] nvarchar(100) NOT NULL,
        [RazorpayPaymentId] nvarchar(100) NULL,
        [RazorpaySignature] nvarchar(200) NULL,
        [AmountInPaise] bigint NOT NULL,
        [Currency] nvarchar(3) NOT NULL,
        [Status] int NOT NULL,
        [FailureReason] nvarchar(500) NULL,
        [PaidAt] datetime2 NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Payments] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Payments_SubscriptionPlans_PlanId] FOREIGN KEY ([PlanId]) REFERENCES [SubscriptionPlans] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_Payments_Subscriptions_SubscriptionId] FOREIGN KEY ([SubscriptionId]) REFERENCES [Subscriptions] ([Id]),
        CONSTRAINT [FK_Payments_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE TABLE [SocialLinks] (
        [Id] uniqueidentifier NOT NULL,
        [UserProfileId] uniqueidentifier NULL,
        [ProfileModeId] uniqueidentifier NULL,
        [Platform] int NOT NULL,
        [Url] nvarchar(500) NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_SocialLinks] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_SocialLinks_SingleOwner] CHECK (([UserProfileId] IS NOT NULL AND [ProfileModeId] IS NULL) OR ([UserProfileId] IS NULL AND [ProfileModeId] IS NOT NULL)),
        CONSTRAINT [FK_SocialLinks_ProfileModes_ProfileModeId] FOREIGN KEY ([ProfileModeId]) REFERENCES [ProfileModes] ([Id]),
        CONSTRAINT [FK_SocialLinks_UserProfiles_UserProfileId] FOREIGN KEY ([UserProfileId]) REFERENCES [UserProfiles] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Description', N'IsActive', N'IsPremium', N'Key', N'Name', N'SortOrder') AND [object_id] = OBJECT_ID(N'[ProfileTemplates]'))
        SET IDENTITY_INSERT [ProfileTemplates] ON;
    EXEC(N'INSERT INTO [ProfileTemplates] ([Id], [Description], [IsActive], [IsPremium], [Key], [Name], [SortOrder])
    VALUES (1, N''Frosted violet glass with a timeline layout.'', CAST(1 AS bit), CAST(0 AS bit), N''modern-glass'', N''Modern Glass Resume'', 1),
    (2, N''Deep midnight glass with luminous accents.'', CAST(1 AS bit), CAST(1 AS bit), N''premium-dark'', N''Premium Dark Glass'', 2),
    (3, N''Clean, typographic and print friendly.'', CAST(1 AS bit), CAST(0 AS bit), N''minimal'', N''Minimal Professional Resume'', 3),
    (4, N''Navy executive styling with a structured sidebar.'', CAST(1 AS bit), CAST(0 AS bit), N''corporate'', N''Corporate Executive Resume'', 4),
    (5, N''Vibrant aurora gradients behind soft glass.'', CAST(1 AS bit), CAST(1 AS bit), N''gradient-glass'', N''Gradient Glass Profile'', 5),
    (6, N''Bold, warm and project-forward.'', CAST(1 AS bit), CAST(1 AS bit), N''creative-portfolio'', N''Creative Portfolio Resume'', 6),
    (7, N''Airy white glass with serif headings.'', CAST(1 AS bit), CAST(0 AS bit), N''elegant-white'', N''Elegant White Resume'', 7),
    (8, N''Two-panel layout with a fixed identity column.'', CAST(1 AS bit), CAST(1 AS bit), N''split-layout'', N''Modern Split Layout'', 8),
    (9, N''Cyber neon glow for technologists.'', CAST(1 AS bit), CAST(1 AS bit), N''neon-tech'', N''Neon Technology Resume'', 9),
    (10, N''Magazine-style hero for personal brands.'', CAST(1 AS bit), CAST(1 AS bit), N''personal-branding'', N''Premium Personal Branding Resume'', 10)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Description', N'IsActive', N'IsPremium', N'Key', N'Name', N'SortOrder') AND [object_id] = OBJECT_ID(N'[ProfileTemplates]'))
        SET IDENTITY_INSERT [ProfileTemplates] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'AllowsPremiumTemplates', N'Code', N'Currency', N'Description', N'DurationDays', N'IsActive', N'MaxModes', N'Name', N'PriceInPaise', N'SortOrder') AND [object_id] = OBJECT_ID(N'[SubscriptionPlans]'))
        SET IDENTITY_INSERT [SubscriptionPlans] ON;
    EXEC(N'INSERT INTO [SubscriptionPlans] ([Id], [AllowsPremiumTemplates], [Code], [Currency], [Description], [DurationDays], [IsActive], [MaxModes], [Name], [PriceInPaise], [SortOrder])
    VALUES (1, CAST(0 AS bit), N''free'', N''INR'', N''Get started with 2 profile modes and essential templates.'', 0, CAST(1 AS bit), 2, N''Free'', CAST(0 AS bigint), 1),
    (2, CAST(1 AS bit), N''pro-monthly'', N''INR'', N''Up to 10 profile modes and all 10 premium templates.'', 30, CAST(1 AS bit), 10, N''Pro Monthly'', CAST(19900 AS bigint), 2),
    (3, CAST(1 AS bit), N''pro-yearly'', N''INR'', N''Everything in Pro, billed yearly (2 months free).'', 365, CAST(1 AS bit), 10, N''Pro Yearly'', CAST(199000 AS bigint), 3)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'AllowsPremiumTemplates', N'Code', N'Currency', N'Description', N'DurationDays', N'IsActive', N'MaxModes', N'Name', N'PriceInPaise', N'SortOrder') AND [object_id] = OBJECT_ID(N'[SubscriptionPlans]'))
        SET IDENTITY_INSERT [SubscriptionPlans] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Achievements_ProfileModeId_SortOrder] ON [Achievements] ([ProfileModeId], [SortOrder]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Certifications_ProfileModeId_SortOrder] ON [Certifications] ([ProfileModeId], [SortOrder]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_CustomSections_ProfileModeId_SortOrder] ON [CustomSections] ([ProfileModeId], [SortOrder]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_EducationDetails_ProfileModeId_SortOrder] ON [EducationDetails] ([ProfileModeId], [SortOrder]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Enquiries_CreatedAt] ON [Enquiries] ([CreatedAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_ModeTemplateMappings_ProfileModeId] ON [ModeTemplateMappings] ([ProfileModeId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_ModeTemplateMappings_TemplateId] ON [ModeTemplateMappings] ([TemplateId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Payments_PlanId] ON [Payments] ([PlanId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Payments_RazorpayOrderId] ON [Payments] ([RazorpayOrderId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [IX_Payments_RazorpayPaymentId] ON [Payments] ([RazorpayPaymentId]) WHERE [RazorpayPaymentId] IS NOT NULL');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Payments_SubscriptionId] ON [Payments] ([SubscriptionId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Payments_UserId_CreatedAt] ON [Payments] ([UserId], [CreatedAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_ProfileModes_UserId_IsPublished_SortOrder] ON [ProfileModes] ([UserId], [IsPublished], [SortOrder]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_ProfileModes_UserId_ModeName] ON [ProfileModes] ([UserId], [ModeName]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_ProfileSkills_ProfileModeId_SortOrder] ON [ProfileSkills] ([ProfileModeId], [SortOrder]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_ProfileTemplates_Key] ON [ProfileTemplates] ([Key]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Projects_ProfileModeId_SortOrder] ON [Projects] ([ProfileModeId], [SortOrder]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_PublicProfileSettings_PermanentUrl] ON [PublicProfileSettings] ([PermanentUrl]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_PublicProfileSettings_QrReference] ON [PublicProfileSettings] ([QrReference]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_PublicProfileSettings_UserId] ON [PublicProfileSettings] ([UserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Services_ProfileModeId_SortOrder] ON [Services] ([ProfileModeId], [SortOrder]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [IX_SocialLinks_ProfileModeId_Platform] ON [SocialLinks] ([ProfileModeId], [Platform]) WHERE [ProfileModeId] IS NOT NULL');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [IX_SocialLinks_UserProfileId_Platform] ON [SocialLinks] ([UserProfileId], [Platform]) WHERE [UserProfileId] IS NOT NULL');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_SubscriptionPlans_Code] ON [SubscriptionPlans] ([Code]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Subscriptions_PlanId] ON [Subscriptions] ([PlanId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_Subscriptions_UserId_Status_ExpiresAt] ON [Subscriptions] ([UserId], [Status], [ExpiresAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_UserProfiles_UserId] ON [UserProfiles] ([UserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [IX_Users_GoogleSubject] ON [Users] ([GoogleSubject]) WHERE [GoogleSubject] IS NOT NULL');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Users_NormalizedEmail] ON [Users] ([NormalizedEmail]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Users_PublicSlug] ON [Users] ([PublicSlug]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    CREATE INDEX [IX_WorkExperiences_ProfileModeId_SortOrder] ON [WorkExperiences] ([ProfileModeId], [SortOrder]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261031200529_InitialCreate'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261031200529_InitialCreate', N'8.0.11');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [Description] = N''Violet-blue frosted glass with icon skill tiles.'', [Name] = N''Modern Glass'', [SortOrder] = 2
    WHERE [Id] = 1;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [Description] = N''Black and gold luxury card with a glowing portrait ring.'', [Name] = N''Premium Dark'', [SortOrder] = 4
    WHERE [Id] = 2;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [Description] = N''Crisp white, outline icons and simple skill chips.'', [Name] = N''Minimal White''
    WHERE [Id] = 3;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [Description] = N''Skyline cover, navy accents and an experience focus.'', [Name] = N''Corporate Executive'', [SortOrder] = 7
    WHERE [Id] = 4;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [Description] = N''Vibrant magenta-purple gradient with service tiles.'', [Name] = N''Gradient Pro''
    WHERE [Id] = 5;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [Description] = N''Artistic cover with a portfolio grid for creatives.'', [Name] = N''Creative Portfolio''
    WHERE [Id] = 6;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [Description] = N''Warm cream and bronze with service tiles and client impact.'', [Name] = N''Elegant Personal'', [SortOrder] = 10
    WHERE [Id] = 7;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [Description] = N''Large photo beside a navy panel with contact details.'', [Name] = N''Modern Split''
    WHERE [Id] = 8;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [Description] = N''Cyber neon glow with stats and a featured project.'', [Name] = N''Neon Tech''
    WHERE [Id] = 9;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [Description] = N''Square portrait with a clean blue name card and contact tiles.'', [Name] = N''Classic Professional'', [SortOrder] = 1
    WHERE [Id] = 10;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261103155744_RenameTemplatesToCardDesigns'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261103155744_RenameTemplatesToCardDesigns', N'8.0.11');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessCategories] (
        [Id] int NOT NULL,
        [Key] nvarchar(50) NOT NULL,
        [Name] nvarchar(100) NOT NULL,
        [Icon] nvarchar(50) NOT NULL,
        [SortOrder] int NOT NULL,
        [IsActive] bit NOT NULL,
        CONSTRAINT [PK_BusinessCategories] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessCategoryAttributes] (
        [Id] int NOT NULL,
        [CategoryId] int NOT NULL,
        [Key] nvarchar(50) NOT NULL,
        [Label] nvarchar(100) NOT NULL,
        [InputType] int NOT NULL,
        [Options] nvarchar(1000) NULL,
        [IsRequired] bit NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_BusinessCategoryAttributes] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessCategoryAttributes_BusinessCategories_CategoryId] FOREIGN KEY ([CategoryId]) REFERENCES [BusinessCategories] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessSubcategories] (
        [Id] int NOT NULL,
        [CategoryId] int NOT NULL,
        [Name] nvarchar(100) NOT NULL,
        [SortOrder] int NOT NULL,
        CONSTRAINT [PK_BusinessSubcategories] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessSubcategories_BusinessCategories_CategoryId] FOREIGN KEY ([CategoryId]) REFERENCES [BusinessCategories] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [Businesses] (
        [Id] uniqueidentifier NOT NULL,
        [OwnerId] uniqueidentifier NOT NULL,
        [Name] nvarchar(120) NOT NULL,
        [Slug] nvarchar(60) NOT NULL,
        [CategoryId] int NOT NULL,
        [SubcategoryId] int NULL,
        [LogoUrl] nvarchar(500) NULL,
        [CoverUrl] nvarchar(500) NULL,
        [Description] nvarchar(3000) NULL,
        [YearEstablished] int NULL,
        [Email] nvarchar(256) NULL,
        [Phone] nvarchar(30) NULL,
        [WhatsApp] nvarchar(30) NULL,
        [Website] nvarchar(300) NULL,
        [AddressLine1] nvarchar(200) NULL,
        [AddressLine2] nvarchar(200) NULL,
        [City] nvarchar(100) NULL,
        [State] nvarchar(100) NULL,
        [Country] nvarchar(100) NULL,
        [PostalCode] nvarchar(20) NULL,
        [MapsUrl] nvarchar(500) NULL,
        [Latitude] float NULL,
        [Longitude] float NULL,
        [TimeZone] nvarchar(64) NOT NULL,
        [DeliveryAvailable] bit NOT NULL,
        [PickupAvailable] bit NOT NULL,
        [PaymentMethods] int NOT NULL,
        [Theme] nvarchar(30) NOT NULL,
        [BrandColor] nvarchar(7) NOT NULL,
        [Layout] nvarchar(20) NOT NULL,
        [FeaturedSections] nvarchar(200) NOT NULL,
        [Status] int NOT NULL,
        [IsActive] bit NOT NULL,
        [IsVerified] bit NOT NULL,
        [PublishedAt] datetime2 NULL,
        [QrCode] nvarchar(16) NOT NULL,
        [QrEnabled] bit NOT NULL,
        [QrGeneratedAt] datetime2 NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_Businesses] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_Businesses_BusinessCategories_CategoryId] FOREIGN KEY ([CategoryId]) REFERENCES [BusinessCategories] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_Businesses_BusinessSubcategories_SubcategoryId] FOREIGN KEY ([SubcategoryId]) REFERENCES [BusinessSubcategories] ([Id]) ON DELETE NO ACTION,
        CONSTRAINT [FK_Businesses_Users_OwnerId] FOREIGN KEY ([OwnerId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessAnalyticsEvents] (
        [Id] bigint NOT NULL IDENTITY,
        [BusinessId] uniqueidentifier NOT NULL,
        [Type] int NOT NULL,
        [ProductId] uniqueidentifier NULL,
        [VisitorHash] nvarchar(64) NOT NULL,
        [OccurredAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessAnalyticsEvents] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessAnalyticsEvents_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessEnquiries] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [CustomerName] nvarchar(100) NOT NULL,
        [Phone] nvarchar(30) NULL,
        [Email] nvarchar(256) NULL,
        [Subject] nvarchar(150) NOT NULL,
        [Message] nvarchar(3000) NOT NULL,
        [ProductId] uniqueidentifier NULL,
        [ServiceId] uniqueidentifier NULL,
        [RelatedItemName] nvarchar(150) NULL,
        [Status] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessEnquiries] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessEnquiries_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessGalleryImages] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [Url] nvarchar(500) NOT NULL,
        [Category] int NOT NULL,
        [Caption] nvarchar(150) NULL,
        [SortOrder] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessGalleryImages] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessGalleryImages_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessMembers] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [Role] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessMembers] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessMembers_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE,
        CONSTRAINT [FK_BusinessMembers_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessOffers] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [Title] nvarchar(120) NOT NULL,
        [Description] nvarchar(1000) NULL,
        [DiscountPercent] int NULL,
        [DiscountAmountInPaise] bigint NULL,
        [BannerUrl] nvarchar(500) NULL,
        [StartDate] date NULL,
        [EndDate] date NULL,
        [IsActive] bit NOT NULL,
        [IsFeatured] bit NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessOffers] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessOffers_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessProductCategories] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [Name] nvarchar(80) NOT NULL,
        [SortOrder] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessProductCategories] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessProductCategories_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessReviews] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [CustomerName] nvarchar(80) NOT NULL,
        [Rating] int NOT NULL,
        [Comment] nvarchar(1000) NULL,
        [Status] int NOT NULL,
        [OwnerReply] nvarchar(1000) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessReviews] PRIMARY KEY ([Id]),
        CONSTRAINT [CK_BusinessReviews_Rating] CHECK ([Rating] BETWEEN 1 AND 5),
        CONSTRAINT [FK_BusinessReviews_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessServices] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [Name] nvarchar(150) NOT NULL,
        [Description] nvarchar(2000) NULL,
        [PriceInPaise] bigint NULL,
        [PriceNote] nvarchar(50) NULL,
        [Currency] nvarchar(3) NOT NULL,
        [DurationMinutes] int NULL,
        [ImageUrl] nvarchar(500) NULL,
        [IsAvailable] bit NOT NULL,
        [IsFeatured] bit NOT NULL,
        [SortOrder] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessServices] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessServices_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessSocialLinks] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [Platform] int NOT NULL,
        [Label] nvarchar(50) NULL,
        [Url] nvarchar(500) NOT NULL,
        [SortOrder] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessSocialLinks] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessSocialLinks_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessSpecialHours] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [Date] date NOT NULL,
        [IsClosed] bit NOT NULL,
        [Opens] time NULL,
        [Closes] time NULL,
        [Note] nvarchar(150) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessSpecialHours] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessSpecialHours_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessWorkingHours] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [Day] int NOT NULL,
        [IsClosed] bit NOT NULL,
        [Opens] time NULL,
        [Closes] time NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessWorkingHours] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessWorkingHours_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessEnquiryActivities] (
        [Id] uniqueidentifier NOT NULL,
        [EnquiryId] uniqueidentifier NOT NULL,
        [Type] int NOT NULL,
        [Status] int NULL,
        [Message] nvarchar(3000) NULL,
        [ByUserId] uniqueidentifier NULL,
        [ByName] nvarchar(100) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessEnquiryActivities] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessEnquiryActivities_BusinessEnquiries_EnquiryId] FOREIGN KEY ([EnquiryId]) REFERENCES [BusinessEnquiries] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessProducts] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [ProductCategoryId] uniqueidentifier NULL,
        [Name] nvarchar(150) NOT NULL,
        [Sku] nvarchar(60) NULL,
        [Description] nvarchar(3000) NULL,
        [PriceInPaise] bigint NULL,
        [DiscountPriceInPaise] bigint NULL,
        [Currency] nvarchar(3) NOT NULL,
        [Stock] int NOT NULL,
        [IsAvailable] bit NOT NULL,
        [IsFeatured] bit NOT NULL,
        [AttributesJson] nvarchar(4000) NOT NULL,
        [SortOrder] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessProducts] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessProducts_BusinessProductCategories_ProductCategoryId] FOREIGN KEY ([ProductCategoryId]) REFERENCES [BusinessProductCategories] ([Id]),
        CONSTRAINT [FK_BusinessProducts_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE TABLE [BusinessProductImages] (
        [Id] uniqueidentifier NOT NULL,
        [ProductId] uniqueidentifier NOT NULL,
        [Url] nvarchar(500) NOT NULL,
        [SortOrder] int NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessProductImages] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessProductImages_BusinessProducts_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [BusinessProducts] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Icon', N'IsActive', N'Key', N'Name', N'SortOrder') AND [object_id] = OBJECT_ID(N'[BusinessCategories]'))
        SET IDENTITY_INSERT [BusinessCategories] ON;
    EXEC(N'INSERT INTO [BusinessCategories] ([Id], [Icon], [IsActive], [Key], [Name], [SortOrder])
    VALUES (1, N''footprints'', CAST(1 AS bit), N''footwear'', N''Footwear and Shoe Shops'', 1),
    (2, N''flower-2'', CAST(1 AS bit), N''flowers'', N''Flower Shops'', 2),
    (3, N''shirt'', CAST(1 AS bit), N''clothing'', N''Clothing and Fashion'', 3),
    (4, N''utensils'', CAST(1 AS bit), N''restaurants'', N''Restaurants and Cafes'', 4),
    (5, N''cake-slice'', CAST(1 AS bit), N''bakeries'', N''Bakeries'', 5),
    (6, N''gem'', CAST(1 AS bit), N''jewellery'', N''Jewellery Stores'', 6),
    (7, N''scissors'', CAST(1 AS bit), N''beauty'', N''Beauty and Salons'', 7),
    (8, N''smartphone'', CAST(1 AS bit), N''electronics'', N''Electronics and Mobile Shops'', 8),
    (9, N''shopping-basket'', CAST(1 AS bit), N''grocery'', N''Grocery and Supermarkets'', 9),
    (10, N''sofa'', CAST(1 AS bit), N''home-furniture'', N''Home and Furniture'', 10),
    (11, N''stethoscope'', CAST(1 AS bit), N''healthcare'', N''Medical and Healthcare'', 11),
    (12, N''graduation-cap'', CAST(1 AS bit), N''education'', N''Education and Training'', 12),
    (13, N''briefcase'', CAST(1 AS bit), N''professional-services'', N''Professional Services'', 13),
    (14, N''store'', CAST(1 AS bit), N''other'', N''Other Businesses'', 14)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Icon', N'IsActive', N'Key', N'Name', N'SortOrder') AND [object_id] = OBJECT_ID(N'[BusinessCategories]'))
        SET IDENTITY_INSERT [BusinessCategories] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CategoryId', N'InputType', N'IsRequired', N'Key', N'Label', N'Options', N'SortOrder') AND [object_id] = OBJECT_ID(N'[BusinessCategoryAttributes]'))
        SET IDENTITY_INSERT [BusinessCategoryAttributes] ON;
    EXEC(N'INSERT INTO [BusinessCategoryAttributes] ([Id], [CategoryId], [InputType], [IsRequired], [Key], [Label], [Options], [SortOrder])
    VALUES (101, 1, 0, CAST(0 AS bit), N''brand'', N''Brand'', NULL, 1),
    (102, 1, 3, CAST(0 AS bit), N''shoe_size'', N''Shoe Size'', N''UK 3|UK 4|UK 5|UK 6|UK 7|UK 8|UK 9|UK 10|UK 11|UK 12'', 2),
    (103, 1, 2, CAST(0 AS bit), N''gender'', N''Gender'', N''Men|Women|Unisex|Boys|Girls'', 3),
    (104, 1, 2, CAST(0 AS bit), N''shoe_type'', N''Shoe Type'', N''Sneakers|Running|Formal|Casual|Boots|Sandals|Slippers|Loafers|Heels|Flats'', 4),
    (105, 1, 2, CAST(0 AS bit), N''material'', N''Material'', N''Leather|Synthetic|Canvas|Mesh|Suede|Rubber'', 5),
    (106, 1, 0, CAST(0 AS bit), N''color'', N''Color'', NULL, 6),
    (201, 2, 3, CAST(0 AS bit), N''flower_type'', N''Flower Type'', N''Roses|Lilies|Orchids|Carnations|Tulips|Sunflowers|Gerberas|Mixed'', 1),
    (202, 2, 2, CAST(0 AS bit), N''bouquet_type'', N''Bouquet Type'', N''Hand-tied|Basket|Box|Vase Arrangement|Garland|Single Stem'', 2),
    (203, 2, 3, CAST(0 AS bit), N''occasion'', N''Occasion'', N''Birthday|Anniversary|Wedding|Love & Romance|Sympathy|Congratulations|Festival'', 3),
    (204, 2, 0, CAST(0 AS bit), N''arrangement'', N''Arrangement'', NULL, 4),
    (205, 2, 4, CAST(0 AS bit), N''delivery_available'', N''Delivery Available'', NULL, 5),
    (301, 3, 2, CAST(0 AS bit), N''clothing_type'', N''Clothing Type'', N''Shirt|T-Shirt|Trousers|Jeans|Dress|Saree|Kurta|Lehenga|Jacket|Suit|Ethnic Set'', 1),
    (302, 3, 3, CAST(0 AS bit), N''size'', N''Size'', N''XS|S|M|L|XL|XXL|3XL|Free Size'', 2),
    (303, 3, 0, CAST(0 AS bit), N''color'', N''Color'', NULL, 3),
    (304, 3, 2, CAST(0 AS bit), N''fabric'', N''Fabric'', N''Cotton|Linen|Silk|Polyester|Rayon|Denim|Wool|Chiffon|Georgette'', 4),
    (305, 3, 0, CAST(0 AS bit), N''brand'', N''Brand'', NULL, 5),
    (306, 3, 0, CAST(0 AS bit), N''collection'', N''Collection'', NULL, 6),
    (401, 4, 2, CAST(0 AS bit), N''food_category'', N''Food Category'', N''Starters|Main Course|Breads|Rice & Biryani|Desserts|Beverages|Combos|Snacks'', 1),
    (402, 4, 2, CAST(0 AS bit), N''food_type'', N''Cuisine'', N''South Indian|North Indian|Chinese|Continental|Italian|Arabian|Street Food|Bakery'', 2),
    (403, 4, 2, CAST(1 AS bit), N''veg_type'', N''Veg / Non-Veg'', N''Veg|Non-Veg|Egg|Vegan'', 3),
    (404, 4, 2, CAST(0 AS bit), N''spice_level'', N''Spice Level'', N''Mild|Medium|Hot'', 4),
    (405, 4, 1, CAST(0 AS bit), N''serves'', N''Serves'', NULL, 5),
    (501, 5, 2, CAST(0 AS bit), N''item_type'', N''Item Type'', N''Cake|Pastry|Bread|Cookies|Cupcakes|Savouries|Desserts'', 1),
    (502, 5, 0, CAST(0 AS bit), N''flavour'', N''Flavour'', NULL, 2),
    (503, 5, 0, CAST(0 AS bit), N''weight'', N''Weight / Size'', NULL, 3),
    (504, 5, 4, CAST(0 AS bit), N''eggless'', N''Eggless'', NULL, 4),
    (505, 5, 4, CAST(0 AS bit), N''custom_orders'', N''Custom Orders Accepted'', NULL, 5),
    (601, 6, 2, CAST(0 AS bit), N''metal'', N''Metal'', N''Gold|Silver|Platinum|Rose Gold|White Gold|Imitation'', 1),
    (602, 6, 2, CAST(0 AS bit), N''purity'', N''Purity'', N''24K|22K|18K|14K|925 Sterling|N/A'', 2),
    (603, 6, 2, CAST(0 AS bit), N''jewellery_type'', N''Jewellery Type'', N''Ring|Necklace|Chain|Earrings|Bangles|Bracelet|Pendant|Anklet|Nose Pin'', 3),
    (604, 6, 1, CAST(0 AS bit), N''weight_grams'', N''Weight (grams)'', NULL, 4),
    (605, 6, 0, CAST(0 AS bit), N''stone'', N''Stone'', NULL, 5),
    (606, 6, 4, CAST(0 AS bit), N''certified'', N''Hallmark / Certified'', NULL, 6),
    (701, 7, 2, CAST(0 AS bit), N''product_type'', N''Product Type'', N''Hair Care|Skin Care|Makeup|Fragrance|Nail Care|Tools'', 1),
    (702, 7, 0, CAST(0 AS bit), N''brand'', N''Brand'', NULL, 2),
    (703, 7, 2, CAST(0 AS bit), N''suitable_for'', N''Suitable For'', N''Men|Women|Unisex'', 3),
    (704, 7, 0, CAST(0 AS bit), N''volume'', N''Volume / Size'', NULL, 4),
    (801, 8, 0, CAST(1 AS bit), N''brand'', N''Brand'', NULL, 1),
    (802, 8, 0, CAST(0 AS bit), N''model'', N''Model'', NULL, 2),
    (803, 8, 2, CAST(0 AS bit), N''storage'', N''Storage'', N''32 GB|64 GB|128 GB|256 GB|512 GB|1 TB|N/A'', 3),
    (804, 8, 2, CAST(0 AS bit), N''ram'', N''RAM'', N''2 GB|4 GB|6 GB|8 GB|12 GB|16 GB|32 GB|N/A'', 4),
    (805, 8, 0, CAST(0 AS bit), N''color'', N''Color'', NULL, 5);
    INSERT INTO [BusinessCategoryAttributes] ([Id], [CategoryId], [InputType], [IsRequired], [Key], [Label], [Options], [SortOrder])
    VALUES (806, 8, 2, CAST(0 AS bit), N''warranty'', N''Warranty'', N''No Warranty|6 Months|1 Year|2 Years|3 Years'', 6),
    (807, 8, 2, CAST(0 AS bit), N''condition'', N''Condition'', N''New|Refurbished|Used'', 7),
    (901, 9, 0, CAST(0 AS bit), N''brand'', N''Brand'', NULL, 1),
    (902, 9, 0, CAST(0 AS bit), N''pack_size'', N''Pack Size'', NULL, 2),
    (903, 9, 2, CAST(0 AS bit), N''unit'', N''Unit'', N''Piece|Kg|Gram|Litre|ml|Dozen|Pack'', 3),
    (904, 9, 4, CAST(0 AS bit), N''organic'', N''Organic'', NULL, 4),
    (905, 9, 2, CAST(0 AS bit), N''veg_type'', N''Veg / Non-Veg'', N''Veg|Non-Veg'', 5),
    (1001, 10, 2, CAST(0 AS bit), N''material'', N''Material'', N''Wood|Engineered Wood|Metal|Glass|Plastic|Fabric|Leather|Cane'', 1),
    (1002, 10, 0, CAST(0 AS bit), N''dimensions'', N''Dimensions'', NULL, 2),
    (1003, 10, 0, CAST(0 AS bit), N''color'', N''Color / Finish'', NULL, 3),
    (1004, 10, 2, CAST(0 AS bit), N''room'', N''Room'', N''Living Room|Bedroom|Dining|Kitchen|Office|Outdoor'', 4),
    (1005, 10, 4, CAST(0 AS bit), N''assembly_required'', N''Assembly Required'', NULL, 5),
    (1101, 11, 2, CAST(0 AS bit), N''product_type'', N''Product Type'', N''Medicine|Wellness|Medical Device|Personal Care|Optical'', 1),
    (1102, 11, 0, CAST(0 AS bit), N''brand'', N''Brand'', NULL, 2),
    (1103, 11, 4, CAST(0 AS bit), N''prescription_required'', N''Prescription Required'', NULL, 3),
    (1104, 11, 0, CAST(0 AS bit), N''pack_size'', N''Pack Size'', NULL, 4),
    (1201, 12, 2, CAST(0 AS bit), N''course_level'', N''Level'', N''Beginner|Intermediate|Advanced|All Levels'', 1),
    (1202, 12, 2, CAST(0 AS bit), N''mode'', N''Mode'', N''In-person|Online|Hybrid'', 2),
    (1203, 12, 0, CAST(0 AS bit), N''duration'', N''Course Duration'', NULL, 3),
    (1204, 12, 4, CAST(0 AS bit), N''certificate'', N''Certificate Provided'', NULL, 4),
    (1301, 13, 0, CAST(0 AS bit), N''service_area'', N''Service Area'', NULL, 1),
    (1302, 13, 2, CAST(0 AS bit), N''delivery_mode'', N''Delivery Mode'', N''On-site|Remote|At our office'', 2),
    (1303, 13, 0, CAST(0 AS bit), N''turnaround'', N''Turnaround Time'', NULL, 3),
    (1401, 14, 0, CAST(0 AS bit), N''brand'', N''Brand'', NULL, 1),
    (1402, 14, 0, CAST(0 AS bit), N''specification'', N''Specification'', NULL, 2)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CategoryId', N'InputType', N'IsRequired', N'Key', N'Label', N'Options', N'SortOrder') AND [object_id] = OBJECT_ID(N'[BusinessCategoryAttributes]'))
        SET IDENTITY_INSERT [BusinessCategoryAttributes] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CategoryId', N'Name', N'SortOrder') AND [object_id] = OBJECT_ID(N'[BusinessSubcategories]'))
        SET IDENTITY_INSERT [BusinessSubcategories] ON;
    EXEC(N'INSERT INTO [BusinessSubcategories] ([Id], [CategoryId], [Name], [SortOrder])
    VALUES (101, 1, N''Men''''s Footwear'', 1),
    (102, 1, N''Women''''s Footwear'', 2),
    (103, 1, N''Kids'''' Footwear'', 3),
    (104, 1, N''Sports Shoes'', 4),
    (105, 1, N''Formal Shoes'', 5),
    (106, 1, N''Sandals & Slippers'', 6),
    (201, 2, N''Florist'', 1),
    (202, 2, N''Wedding Florist'', 2),
    (203, 2, N''Event Decorator'', 3),
    (204, 2, N''Plant Nursery'', 4),
    (301, 3, N''Men''''s Wear'', 1),
    (302, 3, N''Women''''s Wear'', 2),
    (303, 3, N''Kids'''' Wear'', 3),
    (304, 3, N''Ethnic Wear'', 4),
    (305, 3, N''Boutique'', 5),
    (306, 3, N''Tailoring'', 6),
    (401, 4, N''Restaurant'', 1),
    (402, 4, N''Cafe'', 2),
    (403, 4, N''Fast Food'', 3),
    (404, 4, N''Fine Dining'', 4),
    (405, 4, N''Cloud Kitchen'', 5),
    (406, 4, N''Juice & Dessert Bar'', 6),
    (501, 5, N''Bakery'', 1),
    (502, 5, N''Cake Shop'', 2),
    (503, 5, N''Patisserie'', 3),
    (504, 5, N''Home Baker'', 4),
    (601, 6, N''Gold Jewellery'', 1),
    (602, 6, N''Silver Jewellery'', 2),
    (603, 6, N''Diamond Jewellery'', 3),
    (604, 6, N''Fashion Jewellery'', 4),
    (701, 7, N''Unisex Salon'', 1),
    (702, 7, N''Beauty Parlour'', 2),
    (703, 7, N''Spa'', 3),
    (704, 7, N''Barber Shop'', 4),
    (705, 7, N''Bridal Studio'', 5),
    (706, 7, N''Nail Studio'', 6),
    (801, 8, N''Mobile Phones'', 1),
    (802, 8, N''Mobile Accessories'', 2),
    (803, 8, N''Computers & Laptops'', 3),
    (804, 8, N''Home Appliances'', 4),
    (805, 8, N''Repair Centre'', 5),
    (901, 9, N''Supermarket'', 1);
    INSERT INTO [BusinessSubcategories] ([Id], [CategoryId], [Name], [SortOrder])
    VALUES (902, 9, N''Kirana Store'', 2),
    (903, 9, N''Organic Store'', 3),
    (904, 9, N''Fruits & Vegetables'', 4),
    (905, 9, N''Dairy'', 5),
    (1001, 10, N''Furniture'', 1),
    (1002, 10, N''Home Decor'', 2),
    (1003, 10, N''Kitchenware'', 3),
    (1004, 10, N''Furnishings'', 4),
    (1005, 10, N''Lighting'', 5),
    (1101, 11, N''Clinic'', 1),
    (1102, 11, N''Pharmacy'', 2),
    (1103, 11, N''Diagnostic Centre'', 3),
    (1104, 11, N''Dental Clinic'', 4),
    (1105, 11, N''Physiotherapy'', 5),
    (1106, 11, N''Optical Store'', 6),
    (1201, 12, N''Tuition Centre'', 1),
    (1202, 12, N''Coaching Institute'', 2),
    (1203, 12, N''Skill Training'', 3),
    (1204, 12, N''Music & Arts'', 4),
    (1205, 12, N''Language Classes'', 5),
    (1301, 13, N''Consulting'', 1),
    (1302, 13, N''Legal'', 2),
    (1303, 13, N''Accounting & Tax'', 3),
    (1304, 13, N''IT Services'', 4),
    (1305, 13, N''Repair & Maintenance'', 5),
    (1306, 13, N''Home Services'', 6),
    (1307, 13, N''Photography'', 7),
    (1401, 14, N''Retail Store'', 1),
    (1402, 14, N''Wholesale'', 2),
    (1403, 14, N''Manufacturing'', 3),
    (1404, 14, N''Other'', 4)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CategoryId', N'Name', N'SortOrder') AND [object_id] = OBJECT_ID(N'[BusinessSubcategories]'))
        SET IDENTITY_INSERT [BusinessSubcategories] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessAnalyticsEvents_BusinessId_OccurredAt] ON [BusinessAnalyticsEvents] ([BusinessId], [OccurredAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessAnalyticsEvents_BusinessId_VisitorHash_Type_OccurredAt] ON [BusinessAnalyticsEvents] ([BusinessId], [VisitorHash], [Type], [OccurredAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE UNIQUE INDEX [IX_BusinessCategories_Key] ON [BusinessCategories] ([Key]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE UNIQUE INDEX [IX_BusinessCategoryAttributes_CategoryId_Key] ON [BusinessCategoryAttributes] ([CategoryId], [Key]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessEnquiries_BusinessId_Status_CreatedAt] ON [BusinessEnquiries] ([BusinessId], [Status], [CreatedAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessEnquiryActivities_EnquiryId] ON [BusinessEnquiryActivities] ([EnquiryId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_Businesses_CategoryId] ON [Businesses] ([CategoryId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_Businesses_OwnerId] ON [Businesses] ([OwnerId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Businesses_QrCode] ON [Businesses] ([QrCode]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE UNIQUE INDEX [IX_Businesses_Slug] ON [Businesses] ([Slug]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_Businesses_Status_IsActive] ON [Businesses] ([Status], [IsActive]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_Businesses_SubcategoryId] ON [Businesses] ([SubcategoryId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessGalleryImages_BusinessId_Category] ON [BusinessGalleryImages] ([BusinessId], [Category]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE UNIQUE INDEX [IX_BusinessMembers_BusinessId_UserId] ON [BusinessMembers] ([BusinessId], [UserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessMembers_UserId] ON [BusinessMembers] ([UserId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessOffers_BusinessId_IsActive_EndDate] ON [BusinessOffers] ([BusinessId], [IsActive], [EndDate]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE UNIQUE INDEX [IX_BusinessProductCategories_BusinessId_Name] ON [BusinessProductCategories] ([BusinessId], [Name]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessProductImages_ProductId] ON [BusinessProductImages] ([ProductId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessProducts_BusinessId_IsAvailable_IsFeatured] ON [BusinessProducts] ([BusinessId], [IsAvailable], [IsFeatured]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    EXEC(N'CREATE UNIQUE INDEX [IX_BusinessProducts_BusinessId_Sku] ON [BusinessProducts] ([BusinessId], [Sku]) WHERE [Sku] IS NOT NULL');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessProducts_ProductCategoryId] ON [BusinessProducts] ([ProductCategoryId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessReviews_BusinessId_Status] ON [BusinessReviews] ([BusinessId], [Status]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessServices_BusinessId_IsAvailable] ON [BusinessServices] ([BusinessId], [IsAvailable]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE INDEX [IX_BusinessSocialLinks_BusinessId] ON [BusinessSocialLinks] ([BusinessId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE UNIQUE INDEX [IX_BusinessSpecialHours_BusinessId_Date] ON [BusinessSpecialHours] ([BusinessId], [Date]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE UNIQUE INDEX [IX_BusinessSubcategories_CategoryId_Name] ON [BusinessSubcategories] ([CategoryId], [Name]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    CREATE UNIQUE INDEX [IX_BusinessWorkingHours_BusinessId_Day] ON [BusinessWorkingHours] ([BusinessId], [Day]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118130537_AddBusinessProfiles'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261118130537_AddBusinessProfiles', N'8.0.11');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118155039_AddQrCampaigns'
)
BEGIN
    ALTER TABLE [BusinessAnalyticsEvents] ADD [CampaignId] uniqueidentifier NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118155039_AddQrCampaigns'
)
BEGIN
    CREATE TABLE [BusinessQrCampaigns] (
        [Id] uniqueidentifier NOT NULL,
        [BusinessId] uniqueidentifier NOT NULL,
        [Name] nvarchar(80) NOT NULL,
        [Code] nvarchar(16) NOT NULL,
        [Destination] int NOT NULL,
        [TargetId] uniqueidentifier NULL,
        [IsEnabled] bit NOT NULL,
        [ExpiresAt] datetime2 NULL,
        [ForegroundColor] nvarchar(7) NOT NULL,
        [BackgroundColor] nvarchar(7) NOT NULL,
        [ShowLogo] bit NOT NULL,
        [FrameText] nvarchar(40) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_BusinessQrCampaigns] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_BusinessQrCampaigns_Businesses_BusinessId] FOREIGN KEY ([BusinessId]) REFERENCES [Businesses] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118155039_AddQrCampaigns'
)
BEGIN
    CREATE INDEX [IX_BusinessAnalyticsEvents_BusinessId_CampaignId_OccurredAt] ON [BusinessAnalyticsEvents] ([BusinessId], [CampaignId], [OccurredAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118155039_AddQrCampaigns'
)
BEGIN
    CREATE UNIQUE INDEX [IX_BusinessQrCampaigns_BusinessId_Name] ON [BusinessQrCampaigns] ([BusinessId], [Name]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118155039_AddQrCampaigns'
)
BEGIN
    CREATE UNIQUE INDEX [IX_BusinessQrCampaigns_Code] ON [BusinessQrCampaigns] ([Code]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118155039_AddQrCampaigns'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261118155039_AddQrCampaigns', N'8.0.11');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118212645_AddAccountType'
)
BEGIN
    ALTER TABLE [Users] ADD [AccountType] int NOT NULL DEFAULT 0;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118212645_AddAccountType'
)
BEGIN
    UPDATE Users SET AccountType = 1 WHERE Id IN (SELECT DISTINCT OwnerId FROM Businesses)
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118212645_AddAccountType'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261118212645_AddAccountType', N'8.0.11');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118215839_FixPlaceholderPublicUrls'
)
BEGIN
    UPDATE PublicProfileSettings SET PermanentUrl = 'https://quiree.runasp.net' + SUBSTRING(PermanentUrl, LEN('https://yourdomain.com') + 1, 300) WHERE PermanentUrl LIKE 'https://yourdomain.com/%'
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261118215839_FixPlaceholderPublicUrls'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261118215839_FixPlaceholderPublicUrls', N'8.0.11');
END;
GO

COMMIT;
GO

BEGIN TRANSACTION;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [Subscriptions] ADD [CancelReason] nvarchar(500) NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [Subscriptions] ADD [CancelledAt] datetime2 NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [Subscriptions] ADD [ReminderSentAt] datetime2 NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [Subscriptions] ADD [ReplacesSubscriptionId] uniqueidentifier NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [Subscriptions] ADD [SuspendedAt] datetime2 NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [Subscriptions] ADD [SuspendedReason] nvarchar(500) NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [SubscriptionPlans] ADD [BillingInterval] int NOT NULL DEFAULT 0;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [SubscriptionPlans] ADD [FeatureKeys] nvarchar(1000) NOT NULL DEFAULT N'';
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [SubscriptionPlans] ADD [Highlights] nvarchar(2000) NOT NULL DEFAULT N'';
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [SubscriptionPlans] ADD [IsFeatured] bit NOT NULL DEFAULT CAST(0 AS bit);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [SubscriptionPlans] ADD [MaxBusinesses] int NOT NULL DEFAULT 1;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [SubscriptionPlans] ADD [PromoLabel] nvarchar(60) NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [SubscriptionPlans] ADD [PromoPriceInPaise] bigint NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [SubscriptionPlans] ADD [Tier] int NOT NULL DEFAULT 0;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [ProfileTemplates] ADD [ArchivedAt] datetime2 NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [ProfileTemplates] ADD [Audience] nvarchar(20) NOT NULL DEFAULT N'Personal';
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [ProfileTemplates] ADD [Category] nvarchar(40) NOT NULL DEFAULT N'personal';
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [ProfileTemplates] ADD [Features] nvarchar(2000) NOT NULL DEFAULT N'';
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [ProfileTemplates] ADD [PreviewImageUrl] nvarchar(500) NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [ProfileTemplates] ADD [RequiredTier] int NOT NULL DEFAULT 0;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [ProfileModes] ADD [AppearanceJson] nvarchar(4000) NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [Payments] ADD [Purpose] nvarchar(20) NOT NULL DEFAULT N'new';
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [Payments] ADD [ReceiptNumber] nvarchar(40) NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    ALTER TABLE [Businesses] ADD [TemplateKey] nvarchar(50) NULL;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE TABLE [AdminAuditLogs] (
        [Id] uniqueidentifier NOT NULL,
        [AdminUserId] uniqueidentifier NOT NULL,
        [Action] nvarchar(60) NOT NULL,
        [EntityType] nvarchar(60) NOT NULL,
        [EntityId] nvarchar(60) NOT NULL,
        [Details] nvarchar(2000) NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_AdminAuditLogs] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE TABLE [PaymentWebhookEvents] (
        [Id] uniqueidentifier NOT NULL,
        [EventId] nvarchar(100) NOT NULL,
        [EventType] nvarchar(60) NOT NULL,
        [RazorpayOrderId] nvarchar(100) NULL,
        [RazorpayPaymentId] nvarchar(100) NULL,
        [PayloadHash] nvarchar(64) NOT NULL,
        [Outcome] nvarchar(200) NOT NULL,
        [ProcessedAt] datetime2 NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_PaymentWebhookEvents] PRIMARY KEY ([Id])
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE TABLE [ProfileAnalyticsEvents] (
        [Id] uniqueidentifier NOT NULL,
        [UserId] uniqueidentifier NOT NULL,
        [ModeId] uniqueidentifier NULL,
        [EventType] int NOT NULL,
        [Detail] nvarchar(40) NULL,
        [VisitorHash] nvarchar(64) NOT NULL,
        [OccurredAt] datetime2 NOT NULL,
        [CreatedAt] datetime2 NOT NULL,
        [UpdatedAt] datetime2 NOT NULL,
        CONSTRAINT [PK_ProfileAnalyticsEvents] PRIMARY KEY ([Id]),
        CONSTRAINT [FK_ProfileAnalyticsEvents_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
    );
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [ArchivedAt] = NULL, [Audience] = N''Personal'', [Category] = N''personal'', [Features] = N'''', [PreviewImageUrl] = NULL, [RequiredTier] = 0, [SortOrder] = 15
    WHERE [Id] = 1;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [ArchivedAt] = NULL, [Audience] = N''Personal'', [Category] = N''professional'', [Features] = N'''', [PreviewImageUrl] = NULL, [RequiredTier] = 1, [SortOrder] = 17
    WHERE [Id] = 2;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [ArchivedAt] = NULL, [Audience] = N''Personal'', [Category] = N''personal'', [Features] = N'''', [PreviewImageUrl] = NULL, [RequiredTier] = 0, [SortOrder] = 16
    WHERE [Id] = 3;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [ArchivedAt] = NULL, [Audience] = N''Personal'', [Category] = N''corporate'', [Features] = N'''', [PreviewImageUrl] = NULL, [RequiredTier] = 0, [SortOrder] = 20
    WHERE [Id] = 4;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [ArchivedAt] = NULL, [Audience] = N''Personal'', [Category] = N''creator'', [Features] = N'''', [PreviewImageUrl] = NULL, [RequiredTier] = 1, [SortOrder] = 18
    WHERE [Id] = 5;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [ArchivedAt] = NULL, [Audience] = N''Personal'', [Category] = N''portfolio'', [Features] = N'''', [PreviewImageUrl] = NULL, [RequiredTier] = 1, [SortOrder] = 19
    WHERE [Id] = 6;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [ArchivedAt] = NULL, [Audience] = N''Personal'', [Category] = N''personal'', [Features] = N'''', [PreviewImageUrl] = NULL, [RequiredTier] = 0, [SortOrder] = 23
    WHERE [Id] = 7;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [ArchivedAt] = NULL, [Audience] = N''Personal'', [Category] = N''professional'', [Features] = N'''', [PreviewImageUrl] = NULL, [RequiredTier] = 1, [SortOrder] = 21
    WHERE [Id] = 8;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [ArchivedAt] = NULL, [Audience] = N''Personal'', [Category] = N''portfolio'', [Features] = N'''', [PreviewImageUrl] = NULL, [RequiredTier] = 1, [SortOrder] = 22
    WHERE [Id] = 9;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [ProfileTemplates] SET [ArchivedAt] = NULL, [Audience] = N''Personal'', [Category] = N''professional'', [Features] = N'''', [PreviewImageUrl] = NULL, [RequiredTier] = 1, [SortOrder] = 14
    WHERE [Id] = 10;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'ArchivedAt', N'Audience', N'Category', N'Description', N'Features', N'IsActive', N'IsPremium', N'Key', N'Name', N'PreviewImageUrl', N'RequiredTier', N'SortOrder') AND [object_id] = OBJECT_ID(N'[ProfileTemplates]'))
        SET IDENTITY_INSERT [ProfileTemplates] ON;
    EXEC(N'INSERT INTO [ProfileTemplates] ([Id], [ArchivedAt], [Audience], [Category], [Description], [Features], [IsActive], [IsPremium], [Key], [Name], [PreviewImageUrl], [RequiredTier], [SortOrder])
    VALUES (11, NULL, N''Personal'', N''personal'', N''A calm, typographic profile that puts your name and story first.'', CONCAT(CAST(N''Profile photo & cover'' AS nvarchar(max)), nchar(10), N''Contact buttons'', nchar(10), N''Social links'', nchar(10), N''Save contact (vCard)''), CAST(1 AS bit), CAST(0 AS bit), N''minimal-personal'', N''Minimal Personal'', NULL, 0, 1),
    (12, NULL, N''Personal'', N''professional'', N''Clean two-tone header with experience and skills at a glance.'', CONCAT(CAST(N''Experience timeline'' AS nvarchar(max)), nchar(10), N''Skills'', nchar(10), N''Contact buttons'', nchar(10), N''Save contact (vCard)''), CAST(1 AS bit), CAST(0 AS bit), N''professional-profile'', N''Professional Profile'', NULL, 0, 2),
    (13, NULL, N''Personal'', N''business'', N''Introduce your business, services and how to reach you.'', CONCAT(CAST(N''Business introduction'' AS nvarchar(max)), nchar(10), N''Services list'', nchar(10), N''WhatsApp & call buttons'', nchar(10), N''Save contact (vCard)''), CAST(1 AS bit), CAST(0 AS bit), N''basic-business'', N''Basic Business Profile'', NULL, 0, 3),
    (14, NULL, N''Personal'', N''creator'', N''Link-in-bio style stack of large, tappable social buttons.'', CONCAT(CAST(N''Big social buttons'' AS nvarchar(max)), nchar(10), N''Short bio'', nchar(10), N''Contact buttons'', nchar(10), N''Save contact (vCard)''), CAST(1 AS bit), CAST(0 AS bit), N''social-profile'', N''Social Media Profile'', NULL, 0, 4),
    (15, NULL, N''Personal'', N''portfolio'', N''A tidy grid of your projects with a short introduction.'', CONCAT(CAST(N''Project grid'' AS nvarchar(max)), nchar(10), N''Skills'', nchar(10), N''Contact buttons'', nchar(10), N''Save contact (vCard)''), CAST(1 AS bit), CAST(0 AS bit), N''simple-portfolio'', N''Simple Portfolio'', NULL, 0, 5),
    (16, NULL, N''Personal'', N''personal'', N''A classic business card that flips straight into your contact details.'', CONCAT(CAST(N''Business-card layout'' AS nvarchar(max)), nchar(10), N''One-tap contact actions'', nchar(10), N''Social links'', nchar(10), N''Save contact (vCard)''), CAST(1 AS bit), CAST(0 AS bit), N''contact-card'', N''Personal Contact Card'', NULL, 0, 6),
    (17, NULL, N''Personal'', N''professional'', N''Black, charcoal and gold presentation for leaders and consultants.'', CONCAT(CAST(N''Animated introduction'' AS nvarchar(max)), nchar(10), N''Achievements & experience'', nchar(10), N''Project portfolio'', nchar(10), N''Premium cover'', nchar(10), N''Custom colours & fonts''), CAST(1 AS bit), CAST(1 AS bit), N''executive-elite'', N''Executive Elite'', NULL, 1, 7),
    (18, NULL, N''Personal'', N''creator'', N''Colourful creator hub with video intro, latest work and collaborations.'', CONCAT(CAST(N''Video introduction'' AS nvarchar(max)), nchar(10), N''Media showcase'', nchar(10), N''Collaborations'', nchar(10), N''Social hub'', nchar(10), N''Custom colours & fonts''), CAST(1 AS bit), CAST(1 AS bit), N''creator-studio'', N''Creator Studio'', NULL, 1, 8),
    (19, NULL, N''Personal'', N''portfolio'', N''Editorial portfolio with featured work, skills and testimonials.'', CONCAT(CAST(N''Featured projects'' AS nvarchar(max)), nchar(10), N''Project gallery'', nchar(10), N''Skills & achievements'', nchar(10), N''Testimonials'', nchar(10), N''Custom colours & fonts''), CAST(1 AS bit), CAST(1 AS bit), N''portfolio-pro'', N''Creative Portfolio Pro'', NULL, 1, 9),
    (20, NULL, N''Personal'', N''personal'', N''Cinematic cover and refined serif typography for personal brands.'', CONCAT(CAST(N''Cinematic cover'' AS nvarchar(max)), nchar(10), N''Luxury typography'', nchar(10), N''Animated sections'', nchar(10), N''Premium colour themes''), CAST(1 AS bit), CAST(1 AS bit), N''luxury-personal'', N''Luxury Personal'', NULL, 1, 10),
    (21, NULL, N''Business'', N''business'', N''Corporate storefront with services, products, gallery and map.'', CONCAT(CAST(N''Logo & cover'' AS nvarchar(max)), nchar(10), N''Services & products'', nchar(10), N''Business gallery'', nchar(10), N''Google Maps location'', nchar(10), N''WhatsApp & enquiry''), CAST(1 AS bit), CAST(1 AS bit), N''business-signature'', N''Business Signature'', NULL, 2, 11),
    (22, NULL, N''Business'', N''restaurant'', N''Full-bleed food photography, menu categories, offers and reservations.'', CONCAT(CAST(N''Menu categories & prices'' AS nvarchar(max)), nchar(10), N''Special offers'', nchar(10), N''WhatsApp ordering'', nchar(10), N''Table reservation enquiry'', nchar(10), N''Opening hours & map''), CAST(1 AS bit), CAST(1 AS bit), N''restaurant-pro'', N''Restaurant Pro'', NULL, 2, 12),
    (23, NULL, N''Business'', N''corporate'', N''Organisation page with company story, departments and contacts.'', CONCAT(CAST(N''Company information'' AS nvarchar(max)), nchar(10), N''Departments (service groups)'', nchar(10), N''Contact directory'', nchar(10), N''Organisation branding''), CAST(1 AS bit), CAST(1 AS bit), N''corporate-enterprise'', N''Corporate Enterprise'', NULL, 2, 13)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'ArchivedAt', N'Audience', N'Category', N'Description', N'Features', N'IsActive', N'IsPremium', N'Key', N'Name', N'PreviewImageUrl', N'RequiredTier', N'SortOrder') AND [object_id] = OBJECT_ID(N'[ProfileTemplates]'))
        SET IDENTITY_INSERT [ProfileTemplates] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [SubscriptionPlans] SET [BillingInterval] = 0, [Description] = N''Get started with 2 profile modes and the free template collection.'', [FeatureKeys] = N''basic_customization,basic_qr,vcard'', [Highlights] = CONCAT(CAST(N''Free templates'' AS nvarchar(max)), nchar(10), N''Basic profile customization'', nchar(10), N''Basic QR code'', nchar(10), N''Contact sharing & vCard'', nchar(10), N''Basic social links''), [IsFeatured] = CAST(0 AS bit), [MaxBusinesses] = 1, [PromoLabel] = NULL, [PromoPriceInPaise] = NULL, [Tier] = 0
    WHERE [Id] = 1;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [SubscriptionPlans] SET [BillingInterval] = 1, [Description] = N''Premium personal templates, advanced customization and analytics.'', [FeatureKeys] = N''basic_customization,basic_qr,vcard,advanced_customization,video_profile,premium_qr,profile_analytics,premium_themes'', [Highlights] = CONCAT(CAST(N''Everything in Free'' AS nvarchar(max)), nchar(10), N''All premium personal templates'', nchar(10), N''Custom colours, fonts & buttons'', nchar(10), N''Video profile'', nchar(10), N''Premium QR design'', nchar(10), N''Profile analytics'', nchar(10), N''Up to 10 profile modes''), [IsFeatured] = CAST(1 AS bit), [MaxBusinesses] = 1, [PromoLabel] = NULL, [PromoPriceInPaise] = NULL, [Tier] = 1
    WHERE [Id] = 2;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    EXEC(N'UPDATE [SubscriptionPlans] SET [BillingInterval] = 2, [FeatureKeys] = N''basic_customization,basic_qr,vcard,advanced_customization,video_profile,premium_qr,profile_analytics,premium_themes'', [Highlights] = CONCAT(CAST(N''Everything in Free'' AS nvarchar(max)), nchar(10), N''All premium personal templates'', nchar(10), N''Custom colours, fonts & buttons'', nchar(10), N''Video profile'', nchar(10), N''Premium QR design'', nchar(10), N''Profile analytics'', nchar(10), N''Up to 10 profile modes''), [IsFeatured] = CAST(0 AS bit), [MaxBusinesses] = 1, [PromoLabel] = NULL, [PromoPriceInPaise] = NULL, [Tier] = 1
    WHERE [Id] = 3;
    SELECT @@ROWCOUNT');
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'AllowsPremiumTemplates', N'BillingInterval', N'Code', N'Currency', N'Description', N'DurationDays', N'FeatureKeys', N'Highlights', N'IsActive', N'IsFeatured', N'MaxBusinesses', N'MaxModes', N'Name', N'PriceInPaise', N'PromoLabel', N'PromoPriceInPaise', N'SortOrder', N'Tier') AND [object_id] = OBJECT_ID(N'[SubscriptionPlans]'))
        SET IDENTITY_INSERT [SubscriptionPlans] ON;
    EXEC(N'INSERT INTO [SubscriptionPlans] ([Id], [AllowsPremiumTemplates], [BillingInterval], [Code], [Currency], [Description], [DurationDays], [FeatureKeys], [Highlights], [IsActive], [IsFeatured], [MaxBusinesses], [MaxModes], [Name], [PriceInPaise], [PromoLabel], [PromoPriceInPaise], [SortOrder], [Tier])
    VALUES (4, CAST(1 AS bit), 1, N''business-monthly'', N''INR'', N''Business templates, showcase, analytics and multiple business profiles.'', 30, N''basic_customization,basic_qr,vcard,advanced_customization,video_profile,premium_qr,profile_analytics,premium_themes,business_templates,business_showcase,business_analytics,multiple_businesses,team_profiles'', CONCAT(CAST(N''Everything in Pro'' AS nvarchar(max)), nchar(10), N''Business, restaurant & corporate templates'', nchar(10), N''Products & services showcase'', nchar(10), N''Business gallery & enquiries'', nchar(10), N''Business analytics'', nchar(10), N''Up to 5 business profiles''), CAST(1 AS bit), CAST(0 AS bit), 5, 20, N''Business Monthly'', CAST(59900 AS bigint), NULL, NULL, 4, 2),
    (5, CAST(1 AS bit), 2, N''business-yearly'', N''INR'', N''Everything in Business, billed yearly (2 months free).'', 365, N''basic_customization,basic_qr,vcard,advanced_customization,video_profile,premium_qr,profile_analytics,premium_themes,business_templates,business_showcase,business_analytics,multiple_businesses,team_profiles'', CONCAT(CAST(N''Everything in Pro'' AS nvarchar(max)), nchar(10), N''Business, restaurant & corporate templates'', nchar(10), N''Products & services showcase'', nchar(10), N''Business gallery & enquiries'', nchar(10), N''Business analytics'', nchar(10), N''Up to 5 business profiles''), CAST(1 AS bit), CAST(0 AS bit), 5, 20, N''Business Yearly'', CAST(599000 AS bigint), NULL, NULL, 5, 2)');
    IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'AllowsPremiumTemplates', N'BillingInterval', N'Code', N'Currency', N'Description', N'DurationDays', N'FeatureKeys', N'Highlights', N'IsActive', N'IsFeatured', N'MaxBusinesses', N'MaxModes', N'Name', N'PriceInPaise', N'PromoLabel', N'PromoPriceInPaise', N'SortOrder', N'Tier') AND [object_id] = OBJECT_ID(N'[SubscriptionPlans]'))
        SET IDENTITY_INSERT [SubscriptionPlans] OFF;
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE INDEX [IX_Subscriptions_Status_ExpiresAt] ON [Subscriptions] ([Status], [ExpiresAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE INDEX [IX_ProfileTemplates_IsActive_Audience_SortOrder] ON [ProfileTemplates] ([IsActive], [Audience], [SortOrder]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE INDEX [IX_Payments_Status_CreatedAt] ON [Payments] ([Status], [CreatedAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE INDEX [IX_AdminAuditLogs_CreatedAt] ON [AdminAuditLogs] ([CreatedAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE INDEX [IX_AdminAuditLogs_EntityType_EntityId] ON [AdminAuditLogs] ([EntityType], [EntityId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE INDEX [IX_PaymentWebhookEvents_CreatedAt] ON [PaymentWebhookEvents] ([CreatedAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE UNIQUE INDEX [IX_PaymentWebhookEvents_EventId] ON [PaymentWebhookEvents] ([EventId]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE INDEX [IX_ProfileAnalyticsEvents_UserId_EventType_OccurredAt] ON [ProfileAnalyticsEvents] ([UserId], [EventType], [OccurredAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    CREATE INDEX [IX_ProfileAnalyticsEvents_UserId_OccurredAt] ON [ProfileAnalyticsEvents] ([UserId], [OccurredAt]);
END;
GO

IF NOT EXISTS (
    SELECT * FROM [__EFMigrationsHistory]
    WHERE [MigrationId] = N'20261214064740_AddPremiumPlatform'
)
BEGIN
    INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
    VALUES (N'20261214064740_AddPremiumPlatform', N'8.0.11');
END;
GO

COMMIT;
GO

