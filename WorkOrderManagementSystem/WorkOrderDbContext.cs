using Microsoft.EntityFrameworkCore;
using WorkOrderManagementSystem.Model;

namespace WorkOrderManagementSystem

{
    public class WorkOrderDbContext : DbContext
    {
        public WorkOrderDbContext(DbContextOptions<WorkOrderDbContext> options) : base(options)
        {
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // WorkOrder - WorkorderItem (one-to-many)
            modelBuilder.Entity<WorkOrder>()
                .HasMany(w => w.Items)
                .WithOne(i => i.WorkOrder)
                .HasForeignKey(i => i.WorkOrderId);

            modelBuilder.Entity<WorkOrder>()
                .Property(w => w.TotalPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<WorkOrder>()
                .Property(w => w.Status)
                .HasMaxLength(20)
                .HasDefaultValue("New");

            modelBuilder.Entity<WorkOrderItem>()
                .Property(i => i.UnitPrice)
                .HasPrecision(18, 2);
        }

        public DbSet<WorkOrder> WorkOrders { get; set; }

        public DbSet<WorkOrderItem> WorkOrderItems { get; set; }
    }
}
