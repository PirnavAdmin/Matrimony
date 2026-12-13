using Microsoft.EntityFrameworkCore;
using MatrimonyAPI.Models;

namespace MatrimonyAPI.Data;

// AppDbContext is our "session" with the database.
// EF Core uses it to read/write data and to build the schema (code-first).
public class AppDbContext : DbContext
{
    // The options (connection string, SQL Server provider) are passed in from Program.cs.
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    // Each DbSet is a queryable table.
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<MatrimonialProfile> Profiles => Set<MatrimonialProfile>();
    public DbSet<InterestRequest> InterestRequests => Set<InterestRequest>();
    public DbSet<Plan> Plans => Set<Plan>();
    public DbSet<Subscription> Subscriptions => Set<Subscription>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<SupportTicket> SupportTickets => Set<SupportTicket>();
    public DbSet<TicketMessage> TicketMessages => Set<TicketMessage>();
    public DbSet<ProfileView> ProfileViews => Set<ProfileView>();

    // SQL Server's datetime2 does not remember that our times are UTC.
    // Without this, dates come back without a "Z" and browsers show them
    // in the wrong time zone. This marks every DateTime read from the
    // database as UTC (it does not change the database columns).
    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<DateTime>().HaveConversion<UtcDateTimeConverter>();
    }

    // Fluent API: describes the exact table/column/index rules.
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ---------------------------------------------------------------
        // Users table
        // ---------------------------------------------------------------
        modelBuilder.Entity<AppUser>(entity =>
        {
            // Table name is "Users"; primary key is UserId.
            // The check constraint allows only the three known roles.
            entity.ToTable("Users", t => t.HasCheckConstraint(
                "CK_Users_Role", "[Role] IN ('User','Support','Admin')"));
            entity.HasKey(u => u.UserId);

            // Required text columns with maximum lengths.
            entity.Property(u => u.FullName)
                  .IsRequired()
                  .HasMaxLength(100);

            entity.Property(u => u.Email)
                  .IsRequired()
                  .HasMaxLength(150);

            // Unique index: no two users can share an email.
            entity.HasIndex(u => u.Email).IsUnique();

            // Hashed password can be long, so use nvarchar(max).
            entity.Property(u => u.PasswordHash)
                  .IsRequired()
                  .HasColumnType("nvarchar(max)");

            // Role defaults to 'User' when not provided.
            entity.Property(u => u.Role)
                  .IsRequired()
                  .HasMaxLength(20)
                  .HasDefaultValue("User");

            // The database fills in the current UTC time on insert.
            entity.Property(u => u.CreatedAt)
                  .HasDefaultValueSql("GETUTCDATE()");
        });

        // ---------------------------------------------------------------
        // MatrimonialProfiles table
        // ---------------------------------------------------------------
        modelBuilder.Entity<MatrimonialProfile>(entity =>
        {
            // The DbSet is called Profiles, so we set the table name explicitly.
            entity.ToTable("MatrimonialProfiles");
            entity.HasKey(p => p.ProfileId);

            // One-to-one: one user has at most one profile.
            // UserId is the foreign key; deleting a user deletes their profile.
            entity.HasOne(p => p.User)
                  .WithOne(u => u.Profile)
                  .HasForeignKey<MatrimonialProfile>(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            // Unique index on UserId enforces the one-to-one rule in the database.
            entity.HasIndex(p => p.UserId).IsUnique();

            entity.Property(p => p.Gender)
                  .IsRequired()
                  .HasMaxLength(20);

            // DateOnly maps to the SQL "date" type (no time part).
            entity.Property(p => p.DateOfBirth)
                  .HasColumnType("date");

            // Optional text columns (nullable in the model).
            entity.Property(p => p.Religion).HasMaxLength(50);
            entity.Property(p => p.Caste).HasMaxLength(50);
            entity.Property(p => p.MotherTongue).HasMaxLength(50);

            entity.Property(p => p.MaritalStatus)
                  .IsRequired()
                  .HasMaxLength(30)
                  .HasDefaultValue("Never Married");

            entity.Property(p => p.Location)
                  .IsRequired()
                  .HasMaxLength(100);

            entity.Property(p => p.Education)
                  .IsRequired()
                  .HasMaxLength(100);

            entity.Property(p => p.Profession)
                  .IsRequired()
                  .HasMaxLength(100);

            entity.Property(p => p.AnnualIncome).HasMaxLength(50);
            entity.Property(p => p.FatherName).HasMaxLength(100);
            entity.Property(p => p.MotherName).HasMaxLength(100);

            // Defaults to 0 siblings.
            entity.Property(p => p.SiblingsCount)
                  .HasDefaultValue(0);

            entity.Property(p => p.FamilyType).HasMaxLength(30);
            entity.Property(p => p.AboutMe).HasMaxLength(1000);
            entity.Property(p => p.PhotoUrl).HasMaxLength(300);
            entity.Property(p => p.Phone).HasMaxLength(15);

            entity.Property(p => p.UpdatedAt)
                  .HasDefaultValueSql("GETUTCDATE()");
        });

        // ---------------------------------------------------------------
        // InterestRequests table
        // ---------------------------------------------------------------
        modelBuilder.Entity<InterestRequest>(entity =>
        {
            // Table name plus two CHECK constraints (rules the database enforces).
            entity.ToTable("InterestRequests", t =>
            {
                // Status may only be one of three values.
                t.HasCheckConstraint(
                    "CK_InterestRequests_Status",
                    "[Status] IN ('Pending','Accepted','Rejected')");

                // A user cannot send an interest to themselves.
                t.HasCheckConstraint(
                    "CK_InterestRequests_NotSelf",
                    "[SenderId] <> [ReceiverId]");
            });

            entity.HasKey(i => i.InterestId);

            // Both relationships point to the same Users table.
            // They use Restrict (no cascade delete) because SQL Server rejects
            // multiple cascade paths: if deleting a user cascaded through both
            // SenderId and ReceiverId, SQL Server would see two paths to the
            // same rows and refuse to create the foreign keys.
            // So a user with interests must have them removed first.
            entity.HasOne(i => i.Sender)
                  .WithMany(u => u.SentInterests)
                  .HasForeignKey(i => i.SenderId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(i => i.Receiver)
                  .WithMany(u => u.ReceivedInterests)
                  .HasForeignKey(i => i.ReceiverId)
                  .OnDelete(DeleteBehavior.Restrict);

            // New requests start as 'Pending'.
            entity.Property(i => i.Status)
                  .IsRequired()
                  .HasMaxLength(20)
                  .HasDefaultValue("Pending");

            entity.Property(i => i.Message).HasMaxLength(500);

            entity.Property(i => i.SentAt)
                  .HasDefaultValueSql("GETUTCDATE()");

            // A sender can send only one interest to the same receiver.
            entity.HasIndex(i => new { i.SenderId, i.ReceiverId })
                  .IsUnique()
                  .HasDatabaseName("UQ_Sender_Receiver");
        });

        // ---------------------------------------------------------------
        // Plans table (+ the three starting plans)
        // ---------------------------------------------------------------
        modelBuilder.Entity<Plan>(entity =>
        {
            entity.ToTable("Plans");
            entity.HasKey(p => p.PlanId);
            entity.Property(p => p.Name).IsRequired().HasMaxLength(50);
            entity.HasIndex(p => p.Name).IsUnique();
            entity.Property(p => p.Description).IsRequired().HasMaxLength(300);

            // decimal(10,2) = up to 99,999,999.99 with exactly 2 decimals (paise).
            entity.Property(p => p.PriceInr).HasColumnType("decimal(10,2)");

            // HasData puts these rows into the migration, so every database starts with them.
            entity.HasData(
                new Plan
                {
                    PlanId = 1, Name = "Free", PriceInr = 0m, DurationDays = 0, InterestsPerMonth = 5,
                    Description = "Get started: search and send up to 5 interests a month.",
                    CanSeeProfileViewers = false, CanSeeContactDetails = false, IsFeatured = false,
                    IsActive = true, IsFree = true, SortOrder = 1
                },
                new Plan
                {
                    PlanId = 2, Name = "Gold", PriceInr = 999m, DurationDays = 90, InterestsPerMonth = null,
                    Description = "Unlimited interests and see who viewed your profile.",
                    CanSeeProfileViewers = true, CanSeeContactDetails = false, IsFeatured = false,
                    IsActive = true, IsFree = false, SortOrder = 2
                },
                new Plan
                {
                    PlanId = 3, Name = "Platinum", PriceInr = 1999m, DurationDays = 180, InterestsPerMonth = null,
                    Description = "Everything in Gold, contact details after an accepted interest, and a Featured badge in search.",
                    CanSeeProfileViewers = true, CanSeeContactDetails = true, IsFeatured = true,
                    IsActive = true, IsFree = false, SortOrder = 3
                });
        });

        // ---------------------------------------------------------------
        // Subscriptions table
        // ---------------------------------------------------------------
        modelBuilder.Entity<Subscription>(entity =>
        {
            entity.ToTable("Subscriptions", t => t.HasCheckConstraint(
                "CK_Subscriptions_Status", "[Status] IN ('Active','Cancelled')"));
            entity.HasKey(s => s.SubscriptionId);
            entity.Property(s => s.Status).IsRequired().HasMaxLength(20);
            entity.Property(s => s.CancelledReason).HasMaxLength(100);
            entity.Property(s => s.CreatedAt).HasDefaultValueSql("GETUTCDATE()");

            // Restrict = a user, plan or payment cannot be deleted while subscriptions point to it.
            entity.HasOne(s => s.User).WithMany().HasForeignKey(s => s.UserId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(s => s.Plan).WithMany().HasForeignKey(s => s.PlanId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(s => s.Payment).WithMany().HasForeignKey(s => s.PaymentId).OnDelete(DeleteBehavior.Restrict);

            // Speeds up "what is this user's current plan?".
            entity.HasIndex(s => new { s.UserId, s.Status, s.EndUtc });
        });

        // ---------------------------------------------------------------
        // Payments table
        // ---------------------------------------------------------------
        modelBuilder.Entity<Payment>(entity =>
        {
            entity.ToTable("Payments", t => t.HasCheckConstraint(
                "CK_Payments_Status", "[Status] IN ('Pending','Success','Failed','Refunded')"));
            entity.HasKey(p => p.PaymentId);
            entity.Property(p => p.Reference).IsRequired().HasMaxLength(30);
            entity.HasIndex(p => p.Reference).IsUnique();
            entity.Property(p => p.AmountInr).HasColumnType("decimal(10,2)");
            entity.Property(p => p.Status).IsRequired().HasMaxLength(20);
            entity.Property(p => p.CardHolderName).IsRequired().HasMaxLength(100);
            entity.Property(p => p.CardLast4).IsRequired().HasMaxLength(4);
            entity.Property(p => p.FailureReason).HasMaxLength(200);
            entity.Property(p => p.ResolutionNote).HasMaxLength(300);
            entity.Property(p => p.CreatedAt).HasDefaultValueSql("GETUTCDATE()");

            entity.HasOne(p => p.User).WithMany().HasForeignKey(p => p.UserId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(p => p.Plan).WithMany().HasForeignKey(p => p.PlanId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(p => p.ResolvedBy).WithMany().HasForeignKey(p => p.ResolvedByUserId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(p => p.RefundedBy).WithMany().HasForeignKey(p => p.RefundedByUserId).OnDelete(DeleteBehavior.Restrict);
        });

        // ---------------------------------------------------------------
        // SupportTickets table
        // ---------------------------------------------------------------
        modelBuilder.Entity<SupportTicket>(entity =>
        {
            entity.ToTable("SupportTickets", t =>
            {
                t.HasCheckConstraint("CK_SupportTickets_Status",
                    "[Status] IN ('Open','InProgress','Resolved','Closed')");
                t.HasCheckConstraint("CK_SupportTickets_Category",
                    "[Category] IN ('Login','Payment','Profile','Other')");
            });
            entity.HasKey(t => t.TicketId);
            entity.Property(t => t.Reference).IsRequired().HasMaxLength(12);
            entity.Property(t => t.ContactName).IsRequired().HasMaxLength(100);
            entity.Property(t => t.ContactEmail).IsRequired().HasMaxLength(150);
            entity.Property(t => t.AccessCode).IsRequired().HasMaxLength(6);
            entity.Property(t => t.Category).IsRequired().HasMaxLength(20);
            entity.Property(t => t.Subject).IsRequired().HasMaxLength(150);
            entity.Property(t => t.Status).IsRequired().HasMaxLength(20);
            entity.Property(t => t.CreatedAt).HasDefaultValueSql("GETUTCDATE()");
            entity.Property(t => t.UpdatedAt).HasDefaultValueSql("GETUTCDATE()");

            // The reference is set right after the first save (it contains the TicketId),
            // so it is NOT unique-indexed: two new tickets briefly share the empty value.
            entity.HasIndex(t => t.Reference);
            entity.HasIndex(t => new { t.ContactEmail, t.CreatedAt });

            entity.HasOne(t => t.User).WithMany().HasForeignKey(t => t.UserId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(t => t.AssignedTo).WithMany().HasForeignKey(t => t.AssignedToUserId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(t => t.RelatedPayment).WithMany().HasForeignKey(t => t.RelatedPaymentId).OnDelete(DeleteBehavior.Restrict);
        });

        // ---------------------------------------------------------------
        // TicketMessages table
        // ---------------------------------------------------------------
        modelBuilder.Entity<TicketMessage>(entity =>
        {
            entity.ToTable("TicketMessages");
            entity.HasKey(m => m.MessageId);
            entity.Property(m => m.Body).IsRequired().HasMaxLength(2000);
            entity.Property(m => m.CreatedAt).HasDefaultValueSql("GETUTCDATE()");

            // Messages cannot exist without their ticket, so deleting a ticket deletes its messages.
            entity.HasOne(m => m.Ticket).WithMany(t => t.Messages).HasForeignKey(m => m.TicketId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(m => m.Sender).WithMany().HasForeignKey(m => m.SenderUserId).OnDelete(DeleteBehavior.Restrict);
        });

        // ---------------------------------------------------------------
        // ProfileViews table
        // ---------------------------------------------------------------
        modelBuilder.Entity<ProfileView>(entity =>
        {
            entity.ToTable("ProfileViews");
            entity.HasKey(v => v.ProfileViewId);
            entity.Property(v => v.ViewedAt).HasDefaultValueSql("GETUTCDATE()");

            // One row per (viewer, viewed) pair.
            entity.HasIndex(v => new { v.ViewerUserId, v.ViewedUserId }).IsUnique();

            entity.HasOne(v => v.Viewer).WithMany().HasForeignKey(v => v.ViewerUserId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(v => v.Viewed).WithMany().HasForeignKey(v => v.ViewedUserId).OnDelete(DeleteBehavior.Restrict);
        });
    }
}
