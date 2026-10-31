using System.ComponentModel.DataAnnotations;

namespace InventoryManagementSystem.DTOs
{
    public class DrugStockUpdateDto
    {
        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }
    }
}
