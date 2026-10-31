using System.ComponentModel.DataAnnotations;

namespace InventoryManagementSystem.Model
{
    public class Drug
    {
        public long DrugId { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; }

        [StringLength(500)]
        public string? Description { get; set; }

        [Required]
        [StringLength(100)]
        public string Manufacturer { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public decimal Price { get; set; }
    }
}
