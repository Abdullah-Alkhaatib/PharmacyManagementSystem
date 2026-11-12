using CsvHelper;

namespace InventoryManagementSystem.DTOs
{
    [CsvRecord]
    public partial class DrugUpsertCsvDto
    {
        public string? DrugId { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public string? Manufacturer { get; set; }
        public string? Quantity { get; set; }
        public string? Price { get; set; }
    }
}