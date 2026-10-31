using InventoryManagementSystem.DTOs;
using InventoryManagementSystem.Model;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DrugsController : ControllerBase
    {
        private readonly InventoryDbContext _dbContext;
        private readonly ILogger<DrugsController> _logger;

        public DrugsController(InventoryDbContext dbContext, ILogger<DrugsController> logger)
        {
            _dbContext = dbContext;
            _logger = logger;
        }
        //
        [HttpGet]
        public async Task<ActionResult<IEnumerable<DrugResponseDto>>> GetDrugs()
        {
            try
            {
                var drugs = await _dbContext.Drugs
                    .Select(d => new DrugResponseDto
                    {
                        DrugId = d.DrugId,
                        Name = d.Name,
                        Description = d.Description,
                        Manufacturer = d.Manufacturer,
                        Quantity = d.Quantity,
                        Price = d.Price
                    }).ToListAsync();

                return Ok(drugs);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while retrieving all drugs.");
                return StatusCode(500, "An unexpected error occurred.");
            }
        }

        [HttpGet("{id:long}")]
        public async Task<ActionResult<DrugResponseDto>> GetDrugById(long id)
        {
            try
            {
                var drug = await _dbContext.Drugs
                    .Where(d => d.DrugId == id)
                    .Select(d => new DrugResponseDto
                    {
                        DrugId = d.DrugId,
                        Name = d.Name,
                        Description = d.Description,
                        Manufacturer = d.Manufacturer,
                        Quantity = d.Quantity,
                        Price = d.Price
                    }).FirstOrDefaultAsync();

                if (drug == null)
                {
                    return NotFound("Drug not found.");
                }

                return Ok(drug);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while retrieving drug with ID {DrugId}", id);
                return StatusCode(500, "An unexpected error occurred.");
            }
        }

        [HttpPost]
        public async Task<ActionResult<DrugResponseDto>> CreateDrug([FromBody] DrugCreateDto drugCreateDto)
        {
            try
            {
                var drug = new Drug
                {
                    Name = drugCreateDto.Name,
                    Description = drugCreateDto.Description,
                    Manufacturer = drugCreateDto.Manufacturer,
                    Quantity = drugCreateDto.Quantity,
                    Price = drugCreateDto.Price
                };

                _dbContext.Drugs.Add(drug);
                await _dbContext.SaveChangesAsync();

                var response = new DrugResponseDto
                {
                    DrugId = drug.DrugId,
                    Name = drug.Name,
                    Description = drug.Description,
                    Manufacturer = drug.Manufacturer,
                    Quantity = drug.Quantity,
                    Price = drug.Price
                };

                return CreatedAtAction(
                    nameof(GetDrugById),
                    new { id = drug.DrugId },
                    response
                    );
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while creating a drug.");
                return StatusCode(500, "An unexpected error occurred.");
            }
        }

        [HttpPut("{id:long}")]
        public async Task<IActionResult> UpdateDrug(long id, [FromBody] DrugUpdateDto drugUpdateDto)
        {
            try
            {
                var drug = await _dbContext.Drugs.FirstOrDefaultAsync(d => d.DrugId == id);
                if (drug == null)
                {
                    return NotFound("Drug not found.");
                }

                drug.Name = drugUpdateDto.Name;
                drug.Description = drugUpdateDto.Description;
                drug.Manufacturer = drugUpdateDto.Manufacturer;
                drug.Quantity = drugUpdateDto.Quantity;
                drug.Price = drugUpdateDto.Price;

                await _dbContext.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while updating drug with ID {DrugId}", id);
                return StatusCode(500, "An unexpected error occurred.");
            }
        }

        [HttpDelete("{id:long}")]
        public async Task<IActionResult> DeleteDrug(long id)
        {
            try
            {
                var drug = await _dbContext.Drugs.FirstOrDefaultAsync(d => d.DrugId == id);
                if (drug == null)
                {
                    return NotFound("Drug not found.");
                }

                _dbContext.Drugs.Remove(drug);
                await _dbContext.SaveChangesAsync();

                return NoContent();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while deleting drug with ID {DrugId}", id);
                return StatusCode(500, "An unexpected error occurred.");
            }
        }


        [HttpPatch("{id:long}/decrease-stock")]
        public async Task<IActionResult> DecreaseStock(long id, [FromBody] DrugStockUpdateDto drugStockUpdateDto)
        {
            try
            {
                if (drugStockUpdateDto.Quantity <= 0)
                {
                    return BadRequest("Quantity must be greater than zero.");
                }

                var affectedRows = await _dbContext.Drugs // عشان تحديث الكمية في قاعدة البيانات مباشرة دون الحاجة لجلب الكائن أولاً
                    .Where(d => d.DrugId == id && d.Quantity >= drugStockUpdateDto.Quantity)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(
                            d => d.Quantity,
                            d => d.Quantity - drugStockUpdateDto.Quantity));
                if (affectedRows == 0)
                {
                    var drugExists = await _dbContext.Drugs
                        .AnyAsync(d => d.DrugId == id);

                    if (!drugExists)
                    {
                        return NotFound("Drug not found.");
                    }
                    else
                    {
                        return BadRequest("Insufficient stock.");
                    }
                }

                var remainingQuantity = await _dbContext.Drugs
                        .Where(d => d.DrugId == id)
                        .Select(d => d.Quantity)
                        .FirstAsync();

                return Ok(new
                {
                    message = "Stock Updated Successfully",
                    DrugId = id,
                    Quantity = remainingQuantity
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while decreasing stock for drug ID {DrugId}", id);
                return StatusCode(500, "An unexpected error occurred.");
            }
        }

        [HttpPatch("{id:long}/increase-stock")]
        public async Task<IActionResult> IncreaseStock(long id, [FromBody] DrugStockUpdateDto drugStockUpdateDto)
        {
            try
            {
                if (drugStockUpdateDto.Quantity <= 0)
                {
                    return BadRequest("Quantity must be greater than zero.");
                }

                var affectedRows = await _dbContext.Drugs
                    .Where(d => d.DrugId == id)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(
                            d => d.Quantity,
                            d => d.Quantity + drugStockUpdateDto.Quantity));
                if (affectedRows == 0)
                {
                    return NotFound("Drug not found.");

                }

                return Ok(new
                {
                    message = "Stock Increased Successfully",
                    DrugId = id,
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while increasing stock for drug ID {DrugId}", id);
                return StatusCode(500, "An unexpected error occurred.");
            }
        } 
    }
}
