namespace InventoryManagementSystem.DTOs
{
    public class DrugFilterDto
    {
        public long? DrugId { get; set; }

        public string? Name { get; set; }

        public string? Description { get; set; }

        public string? Manufacturer { get; set; }

        public int? MinQuantity { get; set; }

        public int? MaxQuantity { get; set; }

        public decimal? MinPrice { get; set; }

        public decimal? MaxPrice { get; set; }
    }
}
