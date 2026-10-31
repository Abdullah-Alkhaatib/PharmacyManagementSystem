namespace WorkOrderManagementSystem.Dtos.Inventory
{
    public class DrugResponseDto
    {
        public long DrugId { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        public string Manufacturer { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public decimal Price { get; set; }

    }
}
