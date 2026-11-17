using WorkOrderManagementSystem.Dtos.WorkOrderItem;

namespace WorkOrderManagementSystem.Dtos.WorkOrder
{
    public class GetWorkOrderDto
    {
        public long WorkOrderId { get; set; }

        public long PatientId { get; set; }

        public string PatientName { get; set; } = string.Empty;
        
        public decimal TotalPrice { get; set; }

        public string Status { get; set; } = "New";

        public DateTime CreatedAt { get; set; }

        public List<GetWorkOrderItemDto> Items { get; set; } = new List<GetWorkOrderItemDto>();
    }
}
