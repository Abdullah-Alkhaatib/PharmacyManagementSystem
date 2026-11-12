using CsvHelper;

namespace InventoryManagementSystem.DTOs
{
    [CsvRecord]
    public partial class DrugPriceUpdateCsvDto
    {
        public string? DrugId { get; set; }
        public string? Price { get; set; }
    }
}