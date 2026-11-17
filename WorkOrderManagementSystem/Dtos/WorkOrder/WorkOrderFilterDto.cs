
namespace WorkOrderManagementSystem.Dtos.WorkOrder
{
    public class WorkOrderFilterDto
    {
        public long? WorkOrderId { get; set; }

        public long? PatientId { get; set; }

        public string? PatientName { get; set; }

        public string? Status { get; set; }

        public DateTime? FromDate { get; set; }

        public DateTime? ToDate { get; set; }

        public decimal? MinTotalPrice { get; set; }

        public decimal? MaxTotalPrice { get; set; }

        public long? DrugId { get; set; }
    }
}
