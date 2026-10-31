using System.ComponentModel.DataAnnotations;

namespace WorkOrderManagementSystem.Dtos.WorkOrderItem
{
    public class CreateWorkOrderItemDto
    {
        [Range(1, long.MaxValue)]
        public long DrugId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }
    }
}
