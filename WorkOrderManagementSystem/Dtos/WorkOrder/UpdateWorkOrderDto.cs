using System.ComponentModel.DataAnnotations;
using WorkOrderManagementSystem.Dtos.WorkOrderItem;

namespace WorkOrderManagementSystem.Dtos.WorkOrder
{
    public class UpdateWorkOrderDto
    {
        [Range(1, long.MaxValue)]
        public long PatientId { get; set; }

        [Required]
        [StringLength(100)]
        public string PatientName { get; set; } = string.Empty;

        [Required]
        [MinLength(1)]
        public List<CreateWorkOrderItemDto> Items { get; set; } = new List<CreateWorkOrderItemDto>();
    }
}
