using CsvHelper;
using System.ComponentModel.DataAnnotations;
namespace InventoryManagementSystem.DTOs
{
    [CsvRecord]
    public partial class DrugUpsertCsvDto
    {
        public string? DrugId { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Description { get; set; }

        [Required]
        [MaxLength(100)]
        public string Manufacturer { get; set; } = string.Empty;

        public string? Quantity { get; set; }

        public string? Price { get; set; }
    }
}
