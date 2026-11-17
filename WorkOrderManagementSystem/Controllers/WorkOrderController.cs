using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorkOrderManagementSystem.Dtos.WorkOrder;
using WorkOrderManagementSystem.Dtos.WorkOrderItem;
using WorkOrderManagementSystem.Dtos.Inventory;
using WorkOrderManagementSystem.Model;

namespace WorkOrderManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class WorkOrderController : ControllerBase
    {
        private readonly WorkOrderDbContext _dbContext;
        private readonly IHttpClientFactory _httpClientFactory;

        private readonly ILogger<WorkOrderController> _logger;

        public WorkOrderController(WorkOrderDbContext dbContext, IHttpClientFactory httpClientFactory, ILogger<WorkOrderController> logger)
        {
            _dbContext = dbContext;
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<GetWorkOrderDto>>> GetWorkOrders()
        {
            var workOrders = await _dbContext.WorkOrders.Include(w => w.Items).Select(w => new GetWorkOrderDto
            {
                WorkOrderId = w.WorkOrderId,
                PatientId = w.PatientId,
                PatientName = w.PatientName,
                TotalPrice = w.TotalPrice,
                Status = w.Status,
                CreatedAt = w.CreatedAt,
                Items = w.Items.Select(i => new GetWorkOrderItemDto
                {
                    Id = i.Id,
                    DrugId = i.DrugId,
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice
                }).ToList()
            }).ToListAsync();

            return Ok(workOrders);
        }

        [HttpGet("{id:long}")]
        public async Task<ActionResult<GetWorkOrderDto>> GetWorkOrder(long id)
        {
            var workOrder = await _dbContext.WorkOrders
                .Where(w => w.WorkOrderId == id)
                .Select(w => new GetWorkOrderDto
                {
                    WorkOrderId = w.WorkOrderId,
                    PatientId = w.PatientId,
                    PatientName = w.PatientName,
                    TotalPrice = w.TotalPrice,
                    Status = w.Status,
                    CreatedAt = w.CreatedAt,
                    Items = w.Items.Select(i => new GetWorkOrderItemDto
                    {
                        Id = i.Id,
                        DrugId = i.DrugId,
                        Quantity = i.Quantity,
                        UnitPrice = i.UnitPrice
                    }).ToList()
                }).FirstOrDefaultAsync();

            if(workOrder == null)
            {
                return NotFound("Work order not found");
            }

            return Ok(workOrder);
        }

        [HttpPost]
        public async Task<IActionResult> CreateWorkOrder([FromBody] CreateWorkOrderDto createWorkOrderDto)
        {
            var client = _httpClientFactory.CreateClient("InventoryApi");

            if (createWorkOrderDto.Items
                .GroupBy(i => i.DrugId)
                .Any(g => g.Count() > 1))
            {
                return BadRequest("Duplicate drugs are not allowed in the same work order.");
            }

            var workOrder = new WorkOrder
            {
                PatientId = createWorkOrderDto.PatientId,
                PatientName = createWorkOrderDto.PatientName,
                CreatedAt = DateTime.UtcNow,
                Items = new List<WorkOrderItem>()
            };

            foreach(var item in createWorkOrderDto.Items)
            {
                var response = await client.GetAsync($"api/Drugs/{item.DrugId}");
                if(response.StatusCode == System.Net.HttpStatusCode.NotFound)
                {
                    return BadRequest($"Drug with ID {item.DrugId} not found in inventory.");
                }

                if (!response.IsSuccessStatusCode)
                {
                    return StatusCode(502, "Could not retrieve drug information from Inventory API.");
                }


                var drug = await response.Content.ReadFromJsonAsync<DrugResponseDto>();
                if(drug == null)
                {
                    return StatusCode(502, "Invalid response from Inventory API.");
                }

                if(drug.Quantity < item.Quantity)
                {
                    return BadRequest($"Insufficient stock for drug {drug.Name}");
                }

                workOrder.Items.Add(new WorkOrderItem
                {
                    DrugId = item.DrugId,
                    Quantity = item.Quantity,
                    UnitPrice = drug.Price
                });

                workOrder.TotalPrice += drug.Price * item.Quantity;
            }

            var deductedItems = new List<WorkOrderItem>();

            await using var transaction = await _dbContext.Database.BeginTransactionAsync();

            try
            {
                foreach(var item in workOrder.Items)
                {
                    var stockResponse = await client.PatchAsJsonAsync(
                        $"api/Drugs/{item.DrugId}/decrease-stock",
                        new { Quantity = item.Quantity });
                    if (!stockResponse.IsSuccessStatusCode)
                    {
                        await transaction.RollbackAsync();

                        foreach (var deductedItem in deductedItems)
                        {
                            try
                            {
                                var restoreResponse = await client.PatchAsJsonAsync(
                                    $"api/Drugs/{deductedItem.DrugId}/increase-stock",
                                    new { Quantity = deductedItem.Quantity });

                                if (!restoreResponse.IsSuccessStatusCode)
                                {
                                    _logger.LogError(
                                        "Failed to restore stock for Drug ID {DrugId}. Quantity: {Quantity}. StatusCode: {StatusCode}",
                                        deductedItem.DrugId,
                                        deductedItem.Quantity,
                                        restoreResponse.StatusCode);
                                }
                            }
                            catch (Exception e)
                            {
                                _logger.LogError(
                                    e,
                                    "Error restoring stock for Drug ID {DrugId}. Quantity: {Quantity}",
                                    deductedItem.DrugId,
                                    deductedItem.Quantity);
                            }
                        }

                        if (stockResponse.StatusCode == System.Net.HttpStatusCode.BadRequest)
                        {
                            return BadRequest($"Could not decrease stock for drug ID {item.DrugId}. Check available stock.");
                        }

                        return StatusCode(502,$"Inventory API failed while updating drug ID {item.DrugId}.");
                    }

                    deductedItems.Add(item);
                }

                _dbContext.WorkOrders.Add(workOrder);

                await _dbContext.SaveChangesAsync();

                await transaction.CommitAsync();
            }
            catch(Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Failed to create work order for Patient ID {PatientId}",
                    workOrder.PatientId);
                await transaction.RollbackAsync();

                foreach (var item in deductedItems)
                {
                    try
                    {
                        await client.PatchAsJsonAsync(
                            $"api/Drugs/{item.DrugId}/increase-stock",
                            new { Quantity = item.Quantity });
                    }
                    catch(Exception e)
                    {
                        _logger.LogError(
                            e,
                            "Failed to restore stock for Drug ID {DrugId}. Quantity: {Quantity}",
                            item.DrugId,
                            item.Quantity);
                    }
                }

                return StatusCode(500, "Failed to create work order.");
            }

            return CreatedAtAction(
                nameof(GetWorkOrder),

                new { id = workOrder.WorkOrderId },
                new GetWorkOrderDto
                {
                    WorkOrderId = workOrder.WorkOrderId,
                    PatientId = workOrder.PatientId,
                    PatientName = workOrder.PatientName,
                    TotalPrice = workOrder.TotalPrice,
                    Status = workOrder.Status,
                    CreatedAt = workOrder.CreatedAt,
                    Items = workOrder.Items.Select(i => new GetWorkOrderItemDto
                    {
                        Id = i.Id,
                        DrugId = i.DrugId,
                        Quantity = i.Quantity,
                        UnitPrice = i.UnitPrice
                    }).ToList()
                });
        }

        [HttpPut("{id:long}")]
        public async Task<IActionResult> UpdateWorkOrder(long id, [FromBody] UpdateWorkOrderDto updateWorkOrderDto)
        {
            var workOrder = await _dbContext.WorkOrders
                .Include(w => w.Items)
                .FirstOrDefaultAsync(w => w.WorkOrderId == id);
            if(workOrder == null)
            {
                return NotFound("Work order not found");
            }

            // Prevent editing completed or cancelled work orders
            if (workOrder.Status == "Cancelled" ||
                workOrder.Status == "Delivered" ||
                workOrder.Status == "Received")
            {
                return BadRequest("Cannot edit a cancelled, delivered or received work order.");
            }

            // Validate work order data
            if (updateWorkOrderDto.Items == null ||
                !updateWorkOrderDto.Items.Any())
            {
                return BadRequest("Work order must contain at least one item.");
            }

            if (updateWorkOrderDto.Items.Any(i => i.Quantity <= 0))
            {
                return BadRequest("Quantity must be greater than zero.");
            }

            if (updateWorkOrderDto.Items.Any(i => i.DrugId <= 0))
            {
                return BadRequest("Invalid Drug ID.");
            }

            if (updateWorkOrderDto.PatientId <= 0)
            {
                return BadRequest("Invalid Patient ID.");
            }

            if (string.IsNullOrWhiteSpace(updateWorkOrderDto.PatientName))
            {
                return BadRequest("Patient name is required.");
            }

            if (updateWorkOrderDto.Items
                .GroupBy(i => i.DrugId)
                .Any(g => g.Count() > 1))
            {
                return BadRequest("Duplicate drugs are not allowed in the same work order.");
            }

            var client = _httpClientFactory.CreateClient("InventoryApi");

            var newItems = new List<WorkOrderItem>();
            decimal newTotalPrice = 0;

            foreach (var item in updateWorkOrderDto.Items)
            {
                var response = await client.GetAsync($"api/Drugs/{item.DrugId}");
                if(response.StatusCode == System.Net.HttpStatusCode.NotFound)
                {
                    return BadRequest($"Drug with ID {item.DrugId} not found in inventory.");
                }

                if (!response.IsSuccessStatusCode)
                {
                    return StatusCode(502, "Could not retrieve drug information from Inventory API.");
                }

                var drug = await response.Content.ReadFromJsonAsync<DrugResponseDto>();
                if (drug == null)
                {
                    return StatusCode(502, "Invalid response from Inventory API.");
                }

                newItems.Add(new WorkOrderItem
                {
                    DrugId = item.DrugId,
                    Quantity = item.Quantity,
                    UnitPrice = drug.Price
                });

                newTotalPrice += drug.Price * item.Quantity;
            }

            var oldQuantities = workOrder.Items
                .GroupBy(i => i.DrugId) // يعني تجميع العناصر حسب DrugId
                .ToDictionary(g => g.Key, g => g.Sum(i => i.Quantity)); // يعني إنشاء قاموس يحتوي على DrugId كمفتاح وإجمالي الكمية كمقدار

            var newQuantities = newItems
                .ToDictionary(i => i.DrugId, i => i.Quantity); // يعني إنشاء قاموس يحتوي على DrugId كمفتاح والكمية الجديدة كمقدار

            var drugIds = oldQuantities.Keys // يعني الحصول على مجموعة DrugId القديمة
                .Union(newQuantities.Keys); // يعني دمج مجموعتي DrugId القديمة والجديدة

            var stockChanges = new List<(long DrugId, int QuantityChange)>();

            foreach(var drugId in drugIds)
            {
                oldQuantities.TryGetValue(drugId, out var oldQuantity); // يعني الحصول على الكمية القديمة إذا كانت موجودة، وإلا فستكون صفر
                newQuantities.TryGetValue(drugId, out var newQuantity); // يعني الحصول على الكمية الجديدة إذا كانت موجودة، وإلا فستكون صفر

                var difference = newQuantity - oldQuantity; // يعني حساب الفرق بين الكمية الجديدة والقديمة
                if(difference != 0)
                {
                    stockChanges.Add((drugId, difference)); // يعني إضافة التغيير في المخزون إلى القائمة
                }
            }

            foreach(var change in stockChanges.Where(c => c.QuantityChange > 0))
            {
                var response = await client.GetAsync($"api/Drugs/{change.DrugId}");
                if (!response.IsSuccessStatusCode)
                {
                    return StatusCode(502, "Cloud not check available stock.");
                }

                var drug = await response.Content.ReadFromJsonAsync<DrugResponseDto>();
                if (drug == null)
                {
                    return StatusCode(502, "Invalid response from Inventory API.");
                }

                if(drug.Quantity < change.QuantityChange)
                {
                    return BadRequest($"Insufficient stock for drug {drug.Name}");
                }
            }

            var appliedChanges = new List<(long DrugId, int QuantityChange)>();

            await using var transaction = await _dbContext.Database.BeginTransactionAsync();

            try
            {
                foreach(var change in stockChanges)
                {
                    HttpResponseMessage stockResponse;
                    if(change.QuantityChange > 0)
                    {
                        stockResponse = await client.PatchAsJsonAsync(
                            $"api/Drugs/{change.DrugId}/decrease-stock",
                            new { Quantity = change.QuantityChange });
                    }
                    else
                    {
                        stockResponse = await client.PatchAsJsonAsync(
                            $"api/Drugs/{change.DrugId}/increase-stock",
                            new { Quantity = -change.QuantityChange });
                    }

                    if (!stockResponse.IsSuccessStatusCode)
                    {
                        await transaction.RollbackAsync();

                        foreach(var applied in appliedChanges)
                        {
                            try
                            {
                                HttpResponseMessage restoreResponse;

                                if (applied.QuantityChange > 0)
                                {
                                    restoreResponse = await client.PatchAsJsonAsync(
                                        $"api/Drugs/{applied.DrugId}/increase-stock",
                                        new { Quantity = applied.QuantityChange });
                                }
                                else
                                {
                                    restoreResponse = await client.PatchAsJsonAsync(
                                        $"api/Drugs/{applied.DrugId}/decrease-stock",
                                        new { Quantity = -applied.QuantityChange });
                                }
                                if (!restoreResponse.IsSuccessStatusCode)
                                {
                                    _logger.LogError(
                                        "Failed to restore stock for Drug ID {DrugId}.",
                                        applied.DrugId);
                                }
                            }
                            catch(Exception ex)
                            {
                                _logger.LogError(
                                    ex,
                                    "Error restoring stock for Drug ID {DrugId}.",
                                    applied.DrugId);
                            }
                        }

                        if(stockResponse.StatusCode == System.Net.HttpStatusCode.BadRequest)
                        {
                            return BadRequest($"Could not update stock for drug ID {change.DrugId}. Check available stock.");
                        }

                        return StatusCode(502, "Inventory API failed while updating stock.");
                    }

                    appliedChanges.Add(change);
                }

                // Update work order information
                workOrder.PatientId = updateWorkOrderDto.PatientId;
                workOrder.PatientName = updateWorkOrderDto.PatientName;
                workOrder.TotalPrice = newTotalPrice;

                // Update existing items and add new ones
                foreach (var newItem in newItems)
                {
                    var existingItem = workOrder.Items
                        .FirstOrDefault(i => i.DrugId == newItem.DrugId);

                    if (existingItem != null)
                    {
                        existingItem.Quantity = newItem.Quantity;
                        existingItem.UnitPrice = newItem.UnitPrice;
                    }
                    else
                    {
                        workOrder.Items.Add(newItem);
                    }
                }

                // Remove items that are no longer in the updated order
                var itemsToRemove = workOrder.Items
                    .Where(oldItem => !newItems.Any(newItem => newItem.DrugId == oldItem.DrugId))
                    .ToList();

                foreach (var item in itemsToRemove)
                {
                    workOrder.Items.Remove(item);
                }

                await _dbContext.SaveChangesAsync();

                await transaction.CommitAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Failed to update Work Order ID {WorkOrderId}.",
                    id);

                await transaction.RollbackAsync();

                // Restore inventory changes
                foreach(var applied in appliedChanges)
                {
                    try
                    {
                        HttpResponseMessage restoreResponse;

                        if(applied.QuantityChange > 0)
                        {
                            restoreResponse = await client.PatchAsJsonAsync(
                                $"api/Drugs/{applied.DrugId}/increase-stock",
                                new { Quantity = applied.QuantityChange });
                        }
                        else
                        {
                            restoreResponse = await client.PatchAsJsonAsync(
                                $"api/Drugs/{applied.DrugId}/decrease-stock",
                                new { Quantity = -applied.QuantityChange });
                        }

                        if (!restoreResponse.IsSuccessStatusCode)
                        {
                            _logger.LogError(
                                "Failed to restore stock for Drug ID {DrugId}. Status: {StatusCode}",
                                applied.DrugId,
                                restoreResponse.StatusCode);
                        }
                    }
                    catch(Exception e)
                    {
                        _logger.LogError(
                            e,
                            "Error restoring stock for Drug ID {DrugId}.",
                            applied.DrugId);
                    }
                }

                return StatusCode(500, "Failed to update work order.");
            }

            // Return the updated work order
            return Ok(new GetWorkOrderDto
            {
                WorkOrderId = workOrder.WorkOrderId,
                PatientId = workOrder.PatientId,
                PatientName = workOrder.PatientName,
                TotalPrice = workOrder.TotalPrice,
                Status = workOrder.Status,
                CreatedAt = workOrder.CreatedAt,
                Items = workOrder.Items.Select(i => new GetWorkOrderItemDto
                {
                    Id = i.Id,
                    DrugId = i.DrugId,
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice
                }).ToList()
            });
        }

        [HttpDelete("{id:long}")]
        public async Task<IActionResult> DeleteWorkOrder(long id)
        {
            var workOrder = await _dbContext.WorkOrders
                .Include(w => w.Items)
                .FirstOrDefaultAsync(w => w.WorkOrderId == id);
            if(workOrder == null)
            {
                return NotFound("Work order not found");
            }

            if (workOrder.Status == "Cancelled")
            {
                return BadRequest("Cannot delete a cancelled work order because its stock was already restored.");
            }

            var client = _httpClientFactory.CreateClient("InventoryApi");

            var restoredItems = new List<WorkOrderItem>();

            foreach(var item in workOrder.Items)
            {
                var response = await client.PatchAsJsonAsync(
                    $"api/Drugs/{item.DrugId}/increase-stock",
                    new { Quantity = item.Quantity });

                if (response.StatusCode == System.Net.HttpStatusCode.NotFound)
                {
                    _logger.LogWarning(
                        "Cannot restore stock for Drug ID {DrugId} because the drug no longer exists in inventory.",
                        item.DrugId);

                    continue;
                }

                if (!response.IsSuccessStatusCode)
                {
                    foreach (var restoredItem in restoredItems)
                    {
                        try
                        {
                            var rollbackResponse = await client.PatchAsJsonAsync(
                                $"api/Drugs/{restoredItem.DrugId}/decrease-stock",
                                new { Quantity = restoredItem.Quantity });

                            if (!rollbackResponse.IsSuccessStatusCode)
                            {
                                _logger.LogError(
                                    "Failed to rollback stock for Drug ID {DrugId}. Status: {StatusCode}",
                                    restoredItem.DrugId,
                                    rollbackResponse.StatusCode);
                            }
                        }
                        catch (Exception ex)
                        {
                            _logger.LogError(
                                ex,
                                "Error rolling back stock for Drug ID {DrugId}",
                                restoredItem.DrugId);
                        }
                    }

                    return StatusCode(StatusCodes.Status502BadGateway, $"Failed to restore stock for drug ID {item.DrugId}.");
                }

                restoredItems.Add(item);
            }

            try
            {
                _dbContext.WorkOrders.Remove(workOrder);

                await _dbContext.SaveChangesAsync();

                return NoContent();
            }
            catch(Exception ex)
            {
                _logger.LogError(ex, "Error deleting work order {WorkOrderId}", id);

                foreach (var restoredItem in restoredItems)
                {
                    try
                    {
                        var rollbackResponse = await client.PatchAsJsonAsync(
                            $"api/Drugs/{restoredItem.DrugId}/decrease-stock",
                            new { Quantity = restoredItem.Quantity });

                        if (!rollbackResponse.IsSuccessStatusCode)
                        {
                            _logger.LogError(
                                "Failed to rollback stock for Drug ID {DrugId}. Status: {StatusCode}",
                                restoredItem.DrugId,
                                rollbackResponse.StatusCode);
                        }
                    }
                    catch (Exception rollbackException)
                    {
                        _logger.LogError(
                            rollbackException,
                            "Error rolling back stock for Drug ID {DrugId}",
                            restoredItem.DrugId);
                    }
                }

                return StatusCode(500, "An error occurred while deleting the work order.");
            }
        }

        [HttpPatch("{id:long}/status")]
        public async Task<IActionResult> UpdateWorkOrderStatus(long id, [FromBody] UpdateWorkOrderStatusDto updateStatusDto)
        {
            var workOrder = await _dbContext.WorkOrders.Include(w => w.Items).FirstOrDefaultAsync(w => w.WorkOrderId == id);
            if (workOrder == null)
            {
                return NotFound("Work order not found");
            }

            var allowedStatuses = new[]
            {
                "New",
                "OnWay",
                "Delivered",
                "Received",
                "Cancelled"
            };

            if (!allowedStatuses.Contains(updateStatusDto.Status))
            {
                return BadRequest("Invalid status");
            }

            if(workOrder.Status == "Cancelled")
            {
                return BadRequest("Work order is already cancelled");
            }

            if (updateStatusDto.Status == "Cancelled" && (workOrder.Status == "Delivered" || workOrder.Status == "Received"))
            {
                return BadRequest("Cannot cancel a delivered or received work order.");
            }

            if (updateStatusDto.Status == "Cancelled")
            {
                var client = _httpClientFactory.CreateClient("InventoryApi");

                var restoredItems = new List<WorkOrderItem>();

                foreach (var item in workOrder.Items)
                {
                    try
                    {
                        var response = await client.PatchAsJsonAsync(
                            $"api/Drugs/{item.DrugId}/increase-stock",
                            new { Quantity = item.Quantity });
                        
                        if (!response.IsSuccessStatusCode)
                        {
                            foreach (var restoredItem in restoredItems)
                            {
                                await client.PatchAsJsonAsync(
                                    $"api/Drugs/{restoredItem.DrugId}/decrease-stock",
                                    new { Quantity = restoredItem.Quantity });
                            }
                            
                            return StatusCode(502,
                                $"Failed to restore stock for drug ID {item.DrugId}.");
                        }
                        
                        restoredItems.Add(item);
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex,
                            "Error restoring stock for Drug ID {DrugId}",
                            item.DrugId);

                        foreach (var restoredItem in restoredItems)
                        {
                            try
                            {
                                await client.PatchAsJsonAsync(
                                    $"api/Drugs/{restoredItem.DrugId}/decrease-stock",
                                    new { Quantity = restoredItem.Quantity });
                            }
                            catch (Exception rollbackException)
                            {
                                _logger.LogError(rollbackException,
                                    "Error rolling back stock for Drug ID {DrugId}",
                                    restoredItem.DrugId);
                            }
                        }

                        return StatusCode(502, "Could not restore inventory stock.");
                    }
                }
            }

            workOrder.Status = updateStatusDto.Status;

            try
            {
                await _dbContext.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating work order status");

                if (updateStatusDto.Status == "Cancelled")
                {
                    var client = _httpClientFactory.CreateClient("InventoryApi");

                    foreach (var item in workOrder.Items)
                    {
                        try
                        {
                            await client.PatchAsJsonAsync(
                                $"api/Drugs/{item.DrugId}/decrease-stock",
                                new { Quantity = item.Quantity });
                        }
                        catch (Exception rollbackException)
                        {
                            _logger.LogError(rollbackException,
                                "Error rolling back stock for Drug ID {DrugId}",
                                item.DrugId);
                        }
                    }
                }

                return StatusCode(500, "Failed to update work order status.");
            }

            return Ok(new
            {
                workOrder.WorkOrderId,
                workOrder.Status
            });
        }

        [HttpGet("filter")]
        public async Task<ActionResult<IEnumerable<GetWorkOrderDto>>> FilterWorkOrders(
    [FromQuery] WorkOrderFilterDto filter)
        {
            try
            {
                var query = _dbContext.WorkOrders
                    .Include(w => w.Items)
                    .AsQueryable();

                if (filter.WorkOrderId.HasValue)
                    query = query.Where(w => w.WorkOrderId == filter.WorkOrderId.Value);

                if (filter.PatientId.HasValue)
                    query = query.Where(w => w.PatientId == filter.PatientId.Value);

                if (!string.IsNullOrWhiteSpace(filter.PatientName))
                    query = query.Where(w => w.PatientName.Contains(filter.PatientName));

                if (!string.IsNullOrWhiteSpace(filter.Status))
                    query = query.Where(w => w.Status == filter.Status);

                if (filter.FromDate.HasValue)
                    query = query.Where(w => w.CreatedAt >= filter.FromDate.Value);

                if (filter.ToDate.HasValue)
                {
                    var endDate = filter.ToDate.Value.Date.AddDays(1);
                    query = query.Where(w => w.CreatedAt < endDate);
                }

                if (filter.MinTotalPrice.HasValue)
                    query = query.Where(w => w.TotalPrice >= filter.MinTotalPrice.Value);

                if (filter.MaxTotalPrice.HasValue)
                    query = query.Where(w => w.TotalPrice <= filter.MaxTotalPrice.Value);

                if (filter.DrugId.HasValue)
                    query = query.Where(w =>
                        w.Items.Any(i => i.DrugId == filter.DrugId.Value));

                var workOrders = await query
                    .OrderByDescending(w => w.CreatedAt)
                    .Select(w => new GetWorkOrderDto
                    {
                        WorkOrderId = w.WorkOrderId,
                        PatientId = w.PatientId,
                        PatientName = w.PatientName,
                        TotalPrice = w.TotalPrice,
                        CreatedAt = w.CreatedAt,
                        Status = w.Status,
                        Items = w.Items.Select(i => new GetWorkOrderItemDto
                        {
                            Id = i.Id,
                            DrugId = i.DrugId,
                            Quantity = i.Quantity,
                            UnitPrice = i.UnitPrice
                        }).ToList()
                    })
                    .ToListAsync();

                return Ok(workOrders);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while filtering work orders.");
                return StatusCode(500, "An unexpected error occurred.");
            }
        }
    }
}
