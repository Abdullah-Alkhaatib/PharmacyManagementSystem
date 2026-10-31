using System.ComponentModel.DataAnnotations;

namespace WorkOrderManagementSystem.Model
{
    public class WorkOrderItem
    {
        public long Id { get; set; }

        public long WorkOrderId { get; set; }

        [Range(1, long.MaxValue)]
        public long DrugId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        [Range(typeof(decimal), "0.01", "9999999999999999.99")]
        public decimal UnitPrice { get; set; }

        public WorkOrder WorkOrder { get; set; } = null!;
    }
}
