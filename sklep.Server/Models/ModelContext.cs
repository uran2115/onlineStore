using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace sklep.Server.Models
{
    public partial class ModelContext : IdentityDbContext<User>
    {
        private readonly IConfiguration _config;

        public ModelContext(DbContextOptions<ModelContext> options, IConfiguration config) : base(options)
        {
            _config = config ?? throw new ArgumentNullException(nameof(config));
        }

        public virtual DbSet<UserData> UserDatas { get; set; }
        public virtual DbSet<Cart> Carts { get; set; }
        public virtual DbSet<Category> Categories { get; set; }
        public virtual DbSet<Manufacturer> Manufacturers { get; set; }
        public virtual DbSet<Order> Orders { get; set; }
        public virtual DbSet<OrderProduct> OrderProducts { get; set; }
        public virtual DbSet<Product> Products { get; set; }
        public virtual DbSet<ProductImage> ProductImages { get; set; }
        public virtual DbSet<Review> Reviews { get; set; }
        public virtual DbSet<Spec> Specs { get; set; }
        public virtual DbSet<CartProduct> CartProducts { get; set; }
        public virtual DbSet<ProductSpec> ProductSpecs { get; set; }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            if (!optionsBuilder.IsConfigured)
            {
                var connectionString = _config.GetConnectionString("DefaultConnection");
                if (string.IsNullOrEmpty(connectionString))
                {
                    throw new InvalidOperationException("Connection string not found");
                }
                optionsBuilder.UseSqlServer(connectionString);
                optionsBuilder.EnableSensitiveDataLogging();
            }
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.HasDefaultSchema("dbo");

            modelBuilder.Entity<IdentityUserLogin<string>>()
                .ToTable("UserLogins");

            modelBuilder.Entity<IdentityUserRole<string>>()
                .ToTable("UserRoles");

            modelBuilder.Entity<IdentityUserToken<string>>()
                .ToTable("UserTokens");

            modelBuilder.Entity<IdentityRole>()
                .ToTable("Roles");

            modelBuilder.Entity<IdentityUserClaim<string>>()
                .ToTable("UserClaims");

            modelBuilder.Entity<IdentityRoleClaim<string>>()
                .ToTable("RoleClaims");

            modelBuilder.Entity<User>(entity =>
            {
                entity.ToTable("Users");

                entity.HasMany(u => u.Orders)
                    .WithOne(o => o.Users)
                    .HasForeignKey(o => o.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(u => u.Carts)
                    .WithOne(c => c.Users)
                    .HasForeignKey(c => c.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(u => u.Reviews)
                    .WithOne(r => r.Users)
                    .HasForeignKey(r => r.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<UserData>(entity =>
            {
                entity.ToTable("UserDatas");

                entity.HasKey(e => e.UserDataId).HasName("PK_UserData");

                entity.HasOne(ud => ud.Users)
                      .WithOne(u => u.UserDatas)
                      .HasForeignKey<UserData>(ud => ud.UserId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.Property(e => e.UserFirstName)
                    .IsRequired()
                    .HasMaxLength(80)
                    .IsUnicode(true)
                    .HasColumnName("UserDataFirstName");

                entity.Property(e => e.UserSurname)
                    .IsRequired()
                    .HasMaxLength(80)
                    .IsUnicode(true)
                    .HasColumnName("UserDataSurname");

                entity.Property(e => e.UserCountry)
                    .IsRequired()
                    .HasMaxLength(80)
                    .IsUnicode(true)
                    .HasColumnName("UserDataCountry");

                entity.Property(e => e.UserTown)
                    .IsRequired()
                    .HasMaxLength(80)
                    .IsUnicode(true)
                    .HasColumnName("UserDataTown");

                entity.Property(e => e.UserStreet)
                    .IsRequired()
                    .HasMaxLength(80)
                    .IsUnicode(true)
                    .HasColumnName("UserDataStreet");

                entity.Property(e => e.UserHomeNumber)
                    .IsRequired()
                    .HasMaxLength(80)
                    .IsUnicode(true)
                    .HasColumnName("UserDataHomeNumber");

                entity.Property(e => e.UserFlatNumber)
                    .IsRequired()
                    .HasMaxLength(80)
                    .HasColumnName("UserDataFlatNumber");

                entity.Property(e => e.UserPostalCode)
                    .IsRequired()
                    .HasMaxLength(7)
                    .IsUnicode(true)
                    .HasColumnName("UserPostalCode");
            });

            modelBuilder.Entity<Review>(entity =>
            {
                entity.ToTable("Reviews");

                entity.HasKey(r => r.ReviewId).HasName("PK_Review");

                entity.HasOne(r => r.Users)
                    .WithMany(u => u.Reviews)
                    .HasForeignKey(r => r.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(r => r.Product)
                    .WithMany(p => p.Reviews)
                    .HasForeignKey(r => r.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.Property(r => r.ReviewTitle)
                    .IsRequired()
                    .HasMaxLength(100)
                    .IsUnicode(true)
                    .HasColumnName("ReviewTitle");

                entity.Property(r => r.ReviewContent)
                    .IsRequired()
                    .HasMaxLength(1000)
                    .IsUnicode(true)
                    .HasColumnName("ReviewContent");

                entity.Property(r => r.ReviewRate)
                    .IsRequired()
                    .HasDefaultValue(1)
                    .HasColumnName("ReviewRate");

                entity.Property(r => r.CreatedDate)
                   .IsRequired()
                   .HasDefaultValueSql("GETDATE()")
                   .HasColumnName("CreatedDate");
            });

            modelBuilder.Entity<Cart>(entity =>
            {
                entity.ToTable("Carts");

                entity.HasKey(c => c.CartId).HasName("PK_Cart");

                entity.HasOne(c => c.Users)
                    .WithMany(u => u.Carts)
                    .HasForeignKey(c => c.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(c => c.CartProducts)
                    .WithOne(cp => cp.Carts)
                    .HasForeignKey(cp => cp.CartId)
                    .OnDelete(DeleteBehavior.Cascade);

            });

            modelBuilder.Entity<Order>(entity =>
            {
                entity.ToTable("Orders");

                entity.HasKey(o => o.OrderId).HasName("PK_Order");

                entity.HasOne(o => o.Users)
                    .WithMany(u => u.Orders)
                    .HasForeignKey(o => o.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.Property(o => o.OrderTotalPrice)
                    .IsRequired()
                    .HasColumnType("decimal(8,2)")
                    .HasColumnName("OrderTotalPrice");

                entity.Property(o => o.OrderQuantity)
                    .IsRequired()
                    .HasColumnName("OrderQuantity");

                entity.Property(o => o.OrderNumber)
                    .IsRequired()
                    .HasColumnName("OrderNumber");

                entity.Property(o => o.OrderDateOfOrder)
                    .IsRequired()
                    .HasColumnName("OrderDateOfOrder");

                entity.Property(o => o.OrderStatus)
                    .IsRequired()
                    .HasColumnName("OrderStatus");

            });

            modelBuilder.Entity<OrderProduct>(entity =>
            {
                entity.ToTable("OrderProducts");

                entity.HasKey(op => op.OrderProductId).HasName("PK_OrderProduct");

                entity.HasOne(op => op.Orders)
                    .WithMany(o => o.OrderProducts)
                    .HasForeignKey(op => op.OrderId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(op => op.Products)
                    .WithMany(p => p.OrderProducts)
                    .HasForeignKey(op => op.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.Property(op => op.OrderProductQuantity)
                    .IsRequired()
                    .HasColumnName("OrderProductQuantity");
            });

            modelBuilder.Entity<Product>(entity =>
            {
                entity.ToTable("Products");

                entity.HasKey(p => p.ProductId).HasName("PK_Product");

                entity.HasMany(p => p.CartProducts)
                    .WithOne(cp => cp.Products)
                    .HasForeignKey(cp => cp.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(p => p.OrderProducts)
                    .WithOne(op => op.Products)
                    .HasForeignKey(op => op.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(p => p.ProductSpecs)
                    .WithOne(ps => ps.Products)
                    .HasForeignKey(ps => ps.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(p => p.ProductImages)
                    .WithOne(pi => pi.Products)
                    .HasForeignKey(pi => pi.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(p => p.Manufacturers)
                    .WithMany(m => m.Products)
                    .HasForeignKey(p => p.ManufacturerId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(p => p.Categories)
                    .WithMany(c => c.Products)
                    .HasForeignKey(p => p.CategoryId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasMany(p => p.Reviews)
                    .WithOne(r => r.Product)
                    .HasForeignKey(r => r.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.Property(p => p.ProductPrice)
                    .IsRequired()
                    .HasColumnType("decimal(8,2)")
                    .HasColumnName("ProductPrice");

                entity.Property(p => p.ProductDescription)
                    .IsRequired()
                    .IsUnicode(true)
                    .HasMaxLength(1000)
                    .HasColumnName("ProductDescription");

                entity.Property(p => p.ProductName)
                    .IsRequired()
                    .IsUnicode(true)
                    .HasMaxLength(100)
                    .HasColumnName("ProductName");

                entity.Property(p => p.ProductQuantity)
                    .IsRequired()
                    .HasColumnName("ProductQuantity");
            });

            modelBuilder.Entity<Spec>(entity =>
            {
                entity.ToTable("Specs");

                entity.HasKey(s => s.SpecId).HasName("PK_Spec");


                entity.Property(s => s.SpecName)
                    .IsRequired()
                    .IsUnicode(true)
                    .HasMaxLength(100)
                    .HasColumnName("SpecName");

                entity.Property(s => s.SpecValue)
                    .IsRequired()
                    .HasColumnName("SpecValue");
            });

            modelBuilder.Entity<ProductSpec>(entity =>
            {
                entity.ToTable("ProductSpecs");

                entity.HasKey(ps => ps.ProductSpecId).HasName("PK_ProductSpec");

                entity.HasOne(ps => ps.Products)
                    .WithMany(p => p.ProductSpecs)
                    .HasForeignKey(ps => ps.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(ps => ps.Specs)
                    .WithMany(s => s.ProductSpecs)
                    .HasForeignKey(ps => ps.SpecId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<Manufacturer>(entity =>
            {
                entity.ToTable("Manufacturers");

                entity.HasKey(m => m.ManufacturerId).HasName("PK_Manufacturer");

                entity.HasMany(m => m.Products)
                    .WithOne(p => p.Manufacturers)
                    .HasForeignKey(p => p.ManufacturerId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.Property(m => m.ManufacturerName)
                    .IsRequired()
                    .IsUnicode(true)
                    .HasMaxLength(100)
                    .HasColumnName("ManufacturerName");
            });

            modelBuilder.Entity<Category>(entity =>
            {
                entity.ToTable("Categories");

                entity.HasKey(c => c.CategoryId).HasName("PK_Category");

                entity.HasMany(c => c.Products)
                    .WithOne(p => p.Categories)
                    .HasForeignKey(p => p.CategoryId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.Property(c => c.CategoryName)
                    .IsRequired()
                    .IsUnicode(true)
                    .HasMaxLength(50)
                    .HasColumnName("CategoryName");
            });

            modelBuilder.Entity<ProductImage>(entity =>
            {
                entity.ToTable("ProductImages");

                entity.HasKey(pi => pi.ProductImageId).HasName("PK_ProductImage");

                entity.HasOne(pi => pi.Products)
                    .WithMany(p => p.ProductImages)
                    .HasForeignKey(pi => pi.ProductId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.Property(pi => pi.ProductImageDescription)
                    .IsRequired()
                    .IsUnicode(true)
                    .HasMaxLength(100)
                    .HasColumnName("ProductImageDescription");

                entity.Property(pi => pi.ProductImagePath)
                    .IsRequired()
                    .IsUnicode(true)
                    .HasMaxLength(500)
                    .HasColumnName("ProductImagePath");
            });

            modelBuilder.Entity<CartProduct>(entity =>
            {
                entity.ToTable("CartProducts");

                entity.HasKey(op => op.CartProductId).HasName("PK_CartProduct");
                entity.Property(op => op.CartProductId).IsRequired();

                entity.Property(c => c.CartProductQuantity)
                   .IsRequired()
                   .HasColumnName("CartProductQuantity");

                entity.Property(c => c.CartProductPrice)
                    .IsRequired()
                    .HasColumnType("decimal(8,2)")
                    .HasColumnName("CartProductPrice");
            });

            OnModelCreatingPartial(modelBuilder);
        }

        partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
    }
}
