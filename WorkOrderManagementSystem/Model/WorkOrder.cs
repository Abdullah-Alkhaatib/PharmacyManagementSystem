using System.ComponentModel.DataAnnotations;

namespace WorkOrderManagementSystem.Model
{
    public class WorkOrder
    {
        public long WorkOrderId { get; set; }

        [Range(1, long.MaxValue)]
        public long PatientId { get; set; }

        [Required]
        [StringLength(100)]
        public string PatientName { get; set; } = string.Empty;

        public decimal TotalPrice { get; set; }

        public string Status { get; set; } = "New";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<WorkOrderItem> Items { get; set; } = new List<WorkOrderItem>();
    }
}
