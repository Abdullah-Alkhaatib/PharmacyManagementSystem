using System.ComponentModel.DataAnnotations;

namespace WorkOrderManagementSystem.Dtos.WorkOrder
{
    public class UpdateWorkOrderStatusDto
    {
        [Required]
        public string Status { get; set; } = string.Empty;
    }
}