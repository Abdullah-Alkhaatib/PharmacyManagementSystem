using System.ComponentModel.DataAnnotations;

namespace InventoryManagementSystem.DTOs
{
    public class DrugCreateDto
    {
        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Description { get; set; }

        [Required]
        [StringLength(100)]
        public string Manufacturer { get; set; } = string.Empty;

        [Range(0, int.MaxValue)] // يعني أن الكمية يجب أن تكون غير سالبة
        public int Quantity { get; set; }

        [Range(typeof(decimal), "0", "9999999999999999.99")]
        public decimal Price { get; set; }
    }
}
