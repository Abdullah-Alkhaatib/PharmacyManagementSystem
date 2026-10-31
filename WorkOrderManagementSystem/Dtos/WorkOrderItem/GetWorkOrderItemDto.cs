namespace WorkOrderManagementSystem.Dtos.WorkOrderItem
{
    public class GetWorkOrderItemDto
    {
        public long Id { get; set; }

        public long DrugId { get; set; }

        public int Quantity { get; set; }

        public decimal UnitPrice { get; set; }
    }
}
