using CsvHelper;
using InventoryManagementSystem.DTOs;
using InventoryManagementSystem.Model;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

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

        [HttpPost("import-csv")]
        public async Task<IActionResult> ImportCsv(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                {
                    return BadRequest("Please upload a valid CSV file.");
                }

                const long maxFileSize = 5 * 1024 * 1024; // 5 MB

                if(file.Length > maxFileSize)
                {
                    return BadRequest("File size cannot exceed 5 MB.");
                }

                if (!Path.GetExtension(file.FileName).Equals(".csv", StringComparison.OrdinalIgnoreCase))
                {
                    return BadRequest("Only CSV files are allowed.");
                }

                List<DrugCsvDto> csvDrugs;

                try
                {
                    using var stream = file.OpenReadStream();
                    using var reader = new StreamReader(stream);
                    using var csv = CsvReader.Create(reader);

                    var headers = csv.Headers;

                    var duplicateHeaders = headers
                        .GroupBy(
                        header => header.Trim(),
                        StringComparer.OrdinalIgnoreCase
                        )
                        .Where(group => group.Count() > 1)
                        .Select(group => group.Key)
                        .ToList();

                    if (duplicateHeaders.Count > 0)
                    {
                        return BadRequest(new
                        {
                            message = "The CSV file contains duplicate columns.",
                            duplicateColumns = duplicateHeaders
                        });
                    }

                    // Define required columns
                    var requiredHeaders = new[]
                    {
                        "Name",
                        "Manufacturer",
                        "Quantity",
                        "Price"
                    };

                    // Find missing columns
                    var missingHeaders = requiredHeaders
                        .Where(required => !headers.Any(header =>
                            string.Equals(
                                header.Trim(),
                                required,
                                StringComparison.OrdinalIgnoreCase
                            )))
                        .ToList();

                    if (missingHeaders.Count > 0)
                    {
                        return BadRequest(new
                        {
                            message = "The CSV file is missing required columns.",
                            missingColumns = missingHeaders
                        });
                    }

                    // Read CSV records
                    csvDrugs = csv.GetRecords<DrugCsvDto>().ToList();
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Invalid CSV file uploaded.");

                    return BadRequest("The uploaded file contains invalid CSV data.");
                }

                if (csvDrugs.Count == 0)
                {
                    return BadRequest("No drugs found in the CSV file.");
                }

                var existingDrugs = await _dbContext.Drugs
                    .Select(d => new
                    {
                        d.Name,
                        d.Manufacturer
                    }).ToArrayAsync();

                var drugKeys = existingDrugs
                    .Select(d => (
                        Name: d.Name.Trim().ToUpperInvariant(),
                        Manufacturer: d.Manufacturer.Trim().ToUpperInvariant()
                    )).ToHashSet();

                var validDrugs = new List<Drug>();
                var errors = new List<object>();

                int rowNumber = 1;

                foreach (var csvDrug in csvDrugs)
                {
                    rowNumber++;

                    var messages = new List<string>();

                    var validationResults = new List<ValidationResult>();

                    var validationContext = new ValidationContext(csvDrug);

                    bool isValid = Validator.TryValidateObject(
                        csvDrug,
                        validationContext,
                        validationResults,
                        validateAllProperties: true
                    );

                    if (!isValid)
                    {
                        messages.AddRange(
                            validationResults.Select(e => e.ErrorMessage ?? "Invalid value.")
                        );
                    }

                    bool quantityIsValid = int.TryParse(
                        csvDrug.Quantity,
                        System.Globalization.NumberStyles.Integer,
                        System.Globalization.CultureInfo.InvariantCulture,
                        out int quantity
                    );

                    if (!quantityIsValid || quantity < 0)
                    {
                        messages.Add("Quantity must be a valid number greater than or equal to 0.");
                    }

                    bool priceIsValid = decimal.TryParse(
                        csvDrug.Price,
                        System.Globalization.NumberStyles.Number,
                        System.Globalization.CultureInfo.InvariantCulture,
                        out decimal price
                    );

                    if (!priceIsValid || price < 0.01m)
                    {
                        messages.Add("Price must be a valid number greater than 0.");
                    }

                    if (messages.Count > 0)
                    {
                        errors.Add(new
                        {
                            row = rowNumber,
                            messages
                        });

                        continue;
                    }

                    var drugKey = (
                        Name: csvDrug.Name.Trim().ToUpperInvariant(),
                        Manufacturer: csvDrug.Manufacturer.Trim().ToUpperInvariant()
                    );

                    if (!drugKeys.Add(drugKey))
                    {
                        errors.Add(new
                        {
                            row = rowNumber,
                            messages = new[]
                            {
                                "This drug already exists with the same manufacturer."
                            }
                        });
                        continue;
                    }

                    validDrugs.Add(new Drug
                    {
                        Name = csvDrug.Name.Trim(),
                        Description = string.IsNullOrWhiteSpace(csvDrug.Description) ? null : csvDrug.Description.Trim(),
                        Manufacturer = csvDrug.Manufacturer.Trim(),
                        Quantity = quantity,
                        Price = price
                    });
                }

                if (validDrugs.Count > 0)
                {
                    await using var transaction = await _dbContext.Database.BeginTransactionAsync();

                    try
                    {
                        _dbContext.Drugs.AddRange(validDrugs);

                        await _dbContext.SaveChangesAsync();

                        await transaction.CommitAsync();
                    }
                    catch
                    {
                        await transaction.RollbackAsync();

                        throw;
                    }
                }

                _logger.LogInformation(
                    "CSV import completed. Total rows: {TotalRows}, Imported: {ImportedCount}, Failed: {FailedCount}",
                    csvDrugs.Count,
                    validDrugs.Count,
                    errors.Count
                    );

                return Ok(new
                {
                    message = "CSV import completed.",
                    totalRows = csvDrugs.Count,
                    importedCount = validDrugs.Count,
                    failedCount = errors.Count,
                    errors
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while importing drugs from CSV.");
                return StatusCode(500, "An unexpected error occurred.");
            }
        }


        [HttpPost("upsert-csv")]
        public async Task<IActionResult> UpsertCsv(IFormFile file)
        {
            try
            {
                if (file == null || file.Length == 0)
                {
                    return BadRequest("Please upload a valid CSV file.");
                }

                const long maxFileSize = 5 * 1024 * 1024; // 5 MB

                if (file.Length > maxFileSize)
                {
                    return BadRequest("File size cannot exceed 5 MB.");
                }

                if (!Path.GetExtension(file.FileName).Equals(".csv", StringComparison.OrdinalIgnoreCase))
                {
                    return BadRequest("Only CSV files are allowed.");
                }

                List<DrugUpsertCsvDto> csvDrugs;

                using var stream = file.OpenReadStream();
                using var reader = new StreamReader(stream);
                using var csv = CsvReader.Create(reader);

                var headers = csv.Headers;

                if (headers == null)
                {
                    return BadRequest("CSV headers are missing.");
                }

                var duplicateHeaders = headers
                    .GroupBy(
                    header => header.Trim(),
                    StringComparer.OrdinalIgnoreCase
                    )
                    .Where(group => group.Count() > 1)
                    .Select(group => group.Key)
                    .ToList();

                if (duplicateHeaders.Count > 0)
                {
                    return BadRequest(new
                    {
                        message = "The CSV file contains duplicate columns.",
                        duplicateColumns = duplicateHeaders
                    });
                }

                var requiredHeaders = new[]
                {
                    "DrugId",
                    "Price"
                };

                var missingHeaders = requiredHeaders
                    .Where(required => !headers.Any(header =>
                        string.Equals(
                            header.Trim(),
                            required,
                            StringComparison.OrdinalIgnoreCase)))
                    .ToList();

                if (missingHeaders.Count > 0)
                {
                    return BadRequest(new
                    {
                        message = "The CSV file is missing required columns.",
                        missingColumns = missingHeaders
                    });
                }

                bool priceOnlyFile = headers.All(header =>
                    header.Trim().Equals("DrugId", StringComparison.OrdinalIgnoreCase) ||
                    header.Trim().Equals("Price", StringComparison.OrdinalIgnoreCase));

                if (priceOnlyFile)
                {
                    var priceRows = csv.GetRecords<DrugPriceUpdateCsvDto>().ToList();

                    csvDrugs = priceRows.Select(row => new DrugUpsertCsvDto
                    {
                        DrugId = row.DrugId,
                        Price = row.Price
                    }).ToList();
                }
                else
                {
                    var insertRequiredHeaders = new[]
                    {
                        "Name",
                        "Manufacturer",
                        "Quantity"
                    };

                    var missingInsertHeaders = insertRequiredHeaders
                        .Where(required => !headers.Any(header =>
                            string.Equals(
                                header.Trim(),
                                required,
                                StringComparison.OrdinalIgnoreCase)))
                        .ToList();

                    if (missingInsertHeaders.Count > 0)
                    {
                        return BadRequest(new
                        {
                            message = "The CSV file is missing required columns for inserting new drugs.",
                            missingColumns = missingInsertHeaders
                        });
                    }

                    csvDrugs = csv.GetRecords<DrugUpsertCsvDto>().ToList();
                }

                if (csvDrugs.Count == 0)
                {
                    return BadRequest("No drugs found in the CSV file.");
                }

                var errors = new List<object>();
                var validDrugs = new List<Drug>();

                int rowNumber = 1;
                int updateCount = 0;

                var processedDrugIds = new HashSet<long>();

                var processedDrugNames = new HashSet<string>(
                    StringComparer.OrdinalIgnoreCase
                );

                foreach (var csvDrug in csvDrugs)
                {
                    rowNumber++;

                    var messages = new List<string>();

                    // Validate DrugId
                    long? drugId = null;

                    if (!string.IsNullOrWhiteSpace(csvDrug.DrugId))
                    {
                        if (!long.TryParse(csvDrug.DrugId, out long parsedDrugId) || parsedDrugId <= 0)
                        {
                            messages.Add("DrugId must be a valid positive number.");
                        }
                        else
                        {
                            drugId = parsedDrugId;
                        }
                    }

                    if (messages.Count > 0)
                    {
                        errors.Add(new
                        {
                            row = rowNumber,
                            messages
                        });

                        continue;
                    }

                    if (drugId.HasValue && !processedDrugIds.Add(drugId.Value))
                    {
                        errors.Add(new
                        {
                            row = rowNumber,
                            messages = new List<string>
                    {
                        "Duplicate DrugId found in the CSV file."
                    }
                        });

                        continue;
                    }

                    Drug? existingDrug = null;

                    if (drugId.HasValue)
                    {
                        existingDrug = await _dbContext.Drugs
                            .FirstOrDefaultAsync(d => d.DrugId == drugId.Value);
                    }

                    int quantity = 0;

                    if (existingDrug == null)
                    {
                        // Validate Name
                        if (string.IsNullOrWhiteSpace(csvDrug.Name))
                        {
                            messages.Add("Name is required.");
                        }

                        // Validate Manufacturer
                        if (string.IsNullOrWhiteSpace(csvDrug.Manufacturer))
                        {
                            messages.Add("Manufacturer is required.");
                        }

                        // Check duplicate Name and Manufacturer
                        if (!string.IsNullOrWhiteSpace(csvDrug.Name) &&
                            !string.IsNullOrWhiteSpace(csvDrug.Manufacturer))
                        {
                            string drugKey = $"{csvDrug.Name.Trim()}|{csvDrug.Manufacturer.Trim()}";

                            if (processedDrugNames.Contains(drugKey))
                            {
                                messages.Add("Duplicate drug Name and Manufacturer found in the CSV file.");
                            }
                        }

                        // Validate Name length
                        if (csvDrug.Name?.Length > 100)
                        {
                            messages.Add("Name cannot exceed 100 characters.");
                        }

                        // Validate Manufacturer length
                        if (csvDrug.Manufacturer?.Length > 100)
                        {
                            messages.Add("Manufacturer cannot exceed 100 characters.");
                        }

                        // Validate Description length
                        if (csvDrug.Description?.Length > 500)
                        {
                            messages.Add("Description cannot exceed 500 characters.");
                        }

                        // Validate Quantity
                        bool quantityIsValid = int.TryParse(csvDrug.Quantity, out quantity);

                        if (!quantityIsValid || quantity < 0)
                        {
                            messages.Add("Quantity must be a valid number greater than or equal to 0.");
                        }

                        // Check if drug already exists in database
                        if (!string.IsNullOrWhiteSpace(csvDrug.Name) &&
                            !string.IsNullOrWhiteSpace(csvDrug.Manufacturer))
                        {
                            bool drugAlreadyExists = await _dbContext.Drugs.AnyAsync(d =>
                                d.Name.ToLower() == csvDrug.Name.Trim().ToLower() &&
                                d.Manufacturer.ToLower() == csvDrug.Manufacturer.Trim().ToLower()
                            );

                            if (drugAlreadyExists)
                            {
                                messages.Add("Drug with the same Name and Manufacturer already exists in database.");
                            }
                        }
                    }

                    // Validate Price
                    bool priceIsValid = decimal.TryParse(
                        csvDrug.Price,
                        System.Globalization.NumberStyles.Number,
                        System.Globalization.CultureInfo.InvariantCulture,
                        out decimal price
                    );

                    if (!priceIsValid || price <= 0)
                    {
                        messages.Add("Price must be a valid number greater than 0.");
                    }

                    // Check validation errors
                    if (messages.Count > 0)
                    {
                        errors.Add(new
                        {
                            row = rowNumber,
                            messages
                        });

                        continue;
                    }

                    if (existingDrug == null)
                    {
                        string drugKey = $"{csvDrug.Name.Trim()}|{csvDrug.Manufacturer.Trim()}";
                        processedDrugNames.Add(drugKey);
                    }

                    if (existingDrug != null)
                    {
                        // Update price only
                        existingDrug.Price = price;
                        updateCount++;
                    }
                    else
                    {
                        // Add new drug
                        var newDrug = new Drug
                        {
                            Name = csvDrug.Name.Trim(),
                            Description = string.IsNullOrWhiteSpace(csvDrug.Description) ? null : csvDrug.Description.Trim(),
                            Manufacturer = csvDrug.Manufacturer.Trim(),
                            Quantity = quantity,
                            Price = price
                        };

                        validDrugs.Add(newDrug);
                    }
                }

                // Add new drugs
                if (validDrugs.Count > 0)
                {
                    await _dbContext.Drugs.AddRangeAsync(validDrugs);
                }

                // Save all changes
                await _dbContext.SaveChangesAsync();

                return Ok(new
                {
                    message = "CSV processed successfully.",
                    totalRows = csvDrugs.Count,
                    insertedCount = validDrugs.Count,
                    updatedCount = updateCount,
                    failedCount = errors.Count,
                    errors
                });
            }
            catch (CsvFormatException ex)
            {
                _logger.LogWarning(ex, "Invalid CSV file uploaded.");

                return BadRequest("The CSV file format is invalid or contains malformed data.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error while processing CSV file.");

                return StatusCode(500, "An unexpected error occurred.");
            }
        }

        [HttpGet("filter")]
        public async Task<ActionResult<IEnumerable<DrugResponseDto>>> FilterDrugs([FromQuery] DrugFilterDto filter)
        {
            try
            {
                var query = _dbContext.Drugs.AsQueryable();

                if (filter.DrugId.HasValue)
                {
                    query = query.Where(d => d.DrugId == filter.DrugId.Value);
                }

                if (!string.IsNullOrWhiteSpace(filter.Name))
                {
                    query = query.Where(d => d.Name.Contains(filter.Name));
                }

                if (!string.IsNullOrWhiteSpace(filter.Description))
                {
                    query = query.Where(d => d.Description != null && d.Description.Contains(filter.Description));
                }

                if (!string.IsNullOrWhiteSpace(filter.Manufacturer))
                {
                    query = query.Where(d => d.Manufacturer.Contains(filter.Manufacturer));
                }

                if (filter.MinQuantity.HasValue)
                {
                    query = query.Where(d => d.Quantity >= filter.MinQuantity.Value);
                }

                if (filter.MaxQuantity.HasValue)
                {
                    query = query.Where(d => d.Quantity <= filter.MaxQuantity.Value);
                }

                if (filter.MinPrice.HasValue)
                {
                    query = query.Where(d => d.Price >= filter.MinPrice.Value);
                }

                if (filter.MaxPrice.HasValue)
                {
                    query = query.Where(d => d.Price <= filter.MaxPrice.Value);
                }

                var drugs = await query
                    .OrderBy(d => d.DrugId)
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
                _logger.LogError(ex, "Error while filtering drugs.");
                return StatusCode(500, "An unexpected error occurred.");
            }
        }
    }
}
