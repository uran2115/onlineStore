using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using sklep.Server.DTO;
using sklep.Server.Models;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace sklep.Server.Controllers
{
    [ApiController]
    [Route("product")]
    public class ProductController : ControllerBase
    {
        private readonly ModelContext _context;
        private readonly ILogger<ProductController> _logger;

        public ProductController(ModelContext context, ILogger<ProductController> logger)
        {
            _context = context;
            _logger = logger;
        }

        private readonly Dictionary<string, Dictionary<string, int>> specOrderMaps = new Dictionary<string, Dictionary<string, int>>
        {
            { "Karty graficzne", new Dictionary<string, int>
                {
                    { "Układ graficzny", 0 },
                    { "Rodzaj złącza", 1 },
                    { "Pamięć", 2 },
                    { "Rodzaj pamięci", 3 },
                    { "Szyna pamięci", 4 },
                    { "Taktowanie rdzenia", 5 },
                    { "Rdzenie CUDA", 6 },
                    { "Liczba wentylatorów", 7 },
                    { "Rodzaje wyjść", 8 },
                    { "Złącze zasilania", 9 },
                    { "Rekomendowana moc zasilacza", 10 },
                    { "Długość", 11 },
                    { "Szerokość", 12 },
                    { "Wysokość", 13 },
                    { "Format PCB", 14 },
                    { "Liczba zajmowanych slotów", 15 },
                    { "Gwarancja", 16 }
                }
            },
            { "Procesory", new Dictionary<string, int>
                {
                    { "Rodzina procesorów", 0 },
                    { "Seria procesora", 1 },
                    { "Gniazdo procesora (socket)", 2 },
                    { "Obsługiwany chipset", 3 },
                    { "Rekomendowany chipset", 4 },
                    { "Architektura", 5 },
                    { "Taktowanie rdzenia", 6 },
                    { "Liczba rdzeni fizycznych", 7 },
                    { "Typy rdzeni", 8 },
                    { "Liczba wątków", 9 },
                    { "Odblokowany mnożnik", 10 },
                    { "Pamięć podręczna", 11 },
                    { "Zintegrowany układ graficzny", 12 },
                    { "Model układu graficznego", 13 },
                    { "Rodzaj obsługiwanej pamięci", 14 },
                    { "Pobór mocy (TDP)", 15 },
                    { "Maksymalna Moc Turbo (MTP)", 16 },
                    { "Zastosowane technologie", 17 },
                    { "Chłodzenie w zestawie", 18 },
                    { "Gwarancja", 19 }
                }
            },
            { "Płyty główne", new Dictionary<string, int>
                {
                    { "Obsługiwane rodziny procesorów", 0},
                    { "Gniazdo procesora", 1 },
                    { "Chipset", 2},
                    { "Architektura procesora", 3},
                    { "Typ obsługiwanej pamięci", 4},
                    { "Typ obsługiwanej pamięci OC", 5},
                    { "Liczba banków pamięci", 6},
                    { "Maksymalna wielkość pamięci RAM", 7},
                    { "Architektura pamięci", 8},
                    { "Wewnętrzne złącza", 9},
                    { "Zewnętrzne złącza", 10},
                    { "Obsługa RAID", 11},
                    { "Obsługa wielu kart graficznych", 12},
                    { "Obsługa układów graficznych w procesorach", 13},
                    { "Układ audio", 14},
                    { "Łączność bezprzewodowa", 15},
                    { "Format", 16},
                    { "Szerokość", 17 },
                    { "Wysokość", 18},
                    { "Kolor", 19},
                    { "Gwarancja", 20}
                }
            },
            { "Pamięci RAM", new Dictionary<string, int>
                {
                    { "Seria", 0},
                    { "Rodzaj pamięci", 1},
                    { "Pojemność całkowita", 2},
                    { "Pojemność kości", 3},
                    { "Liczba modułów", 4},
                    { "Taktowanie", 5},
                    { "Opóźnienia (cycle latency)", 6},
                    { "Timingi", 7},
                    { "Napięcie", 8},
                    { "Obsługiwane profile OC", 9},
                    { "Chłodzenie", 10},
                    { "Pamięć ECC", 11},
                    { "Podświetlenie pamięci", 12},
                    { "Kolor", 13},
                    { "Gwarancja", 14}
                }
            },
            { "Zasilacze komputerowe", new Dictionary<string, int>
                {
                    { "Moc maksymalna", 0},
                    { "Standard", 1},
                    { "Wyprowadzone złącza", 2},
                    { "Certyfikat", 3},
                    { "Zabezpieczenia", 4},
                    { "Typ okablowania", 5},
                    { "Średnica wentylatora", 6},
                    { "Kolor", 7},
                    { "Dołączone akcesoria", 8},
                    { "Wysokość", 9},
                    { "Szerokość", 10},
                    { "Głębokość", 11},
                    { "Gwarancja", 12}
                }
            },
            { "Chłodzenia komputerowe", new Dictionary<string, int>
                {
                    { "Rodzaj chłodzenia", 0},
                    { "Kompatybilność", 1},
                    { "Rozmiar radiatora", 2},
                    { "Materiał radiatora", 3},
                    { "Ciepłowody", 4},
                    { "Liczba wentylatorów", 5},
                    { "Kontrola obrotów", 6},
                    { "Prędkość obrotowa", 7},
                    { "Rodzaj łożyska", 8},
                    { "Rozmiar wentylatora", 9},
                    { "Złącze", 10},
                    { "Napięcie zasilające", 11},
                    { "Podświetlenie", 12},
                    { "Żywotność MTBF", 13},
                    { "TDP", 14},
                    { "Wysokość", 15},
                    { "Szerokość", 16},
                    { "Głębokość", 17},
                    { "Waga", 18},
                    { "Dołączone akcesoria", 19},
                    { "Gwarancja", 20}
                }
            },
            { "Obudowy komputerowe", new Dictionary<string, int>
                {
                    { "Typ obudowy", 0},
                    { "Panel boczny", 1},
                    { "Podświetlenie", 2},
                    { "Standard płyty głównej", 3},
                    { "Standard zasilacza", 4},
                    { "Maksymalna długość karty graficznej", 5},
                    { "Maksymalna wysokość chłodzenia CPU", 6},
                    { "Maksymalna liczba wentylatorów", 7},
                    { "Opcje montażu chłodzenia wodnego", 8},
                    { "Liczba zainstalowanych wentylatorów", 9},
                    { "Zainstalowane wentylatory", 10},
                    { "Wyprowadzone złącza", 11},
                    { "Materiał", 12},
                    { "Kolor", 13},
                    { "Wysokość", 14},
                    { "Szerokość", 15},
                    { "Głębokość", 16},
                    { "Waga", 17},
                    { "Gwarancja", 18}
                }
            }

        };

        [AllowAnonymous]
        [HttpGet("search")]
        public async Task<ActionResult<IEnumerable<ProductDto>>> SearchProducts([FromQuery] string query)
        {
            if (string.IsNullOrWhiteSpace(query))
            {
                return BadRequest("Query cannot be empty");
            }

            // Normalizacja zapytania, usunięcie polskich znaków
            string normalizedQuery = RemoveDiacritics(query).ToLower();

            // Pobieranie produktów z uwzględnieniem ocen i liczby recenzji
            var products = await _context.Products
                .Include(p => p.Manufacturers)
                .Include(p => p.Categories)
                .Include(p => p.ProductSpecs)
                    .ThenInclude(ps => ps.Specs)
                .Include(p => p.ProductImages)
                .Select(p => new
                {
                    Product = p,
                    AverageRating = _context.Reviews.Where(r => r.ProductId == p.ProductId).Average(r => (double?)r.ReviewRate) ?? 0,
                    ReviewCount = _context.Reviews.Count(r => r.ProductId == p.ProductId)
                })
                .Where(p => p.Product.ProductName.ToLower().Contains(normalizedQuery) || p.Product.ProductDescription.ToLower().Contains(normalizedQuery))
                .ToListAsync();

            if (!products.Any())
            {
                return NotFound("No products found.");
            }

            // Zwracanie danych o produktach
            var productDtos = products.Select(p => new ProductDto
            {
                ProductId = p.Product.ProductId,
                ProductName = p.Product.ProductName,
                ProductDescription = p.Product.ProductDescription,
                ProductPrice = p.Product.ProductPrice,
                ProductQuantity = p.Product.ProductQuantity,
                Manufacturers = new ManufacturerDto
                {
                    ManufacturerId = p.Product.Manufacturers.ManufacturerId,
                    ManufacturerName = p.Product.Manufacturers.ManufacturerName
                },
                Categories = new CategoryDto
                {
                    CategoryId = p.Product.Categories.CategoryId,
                    CategoryName = p.Product.Categories.CategoryName
                },
                ProductSpecs = p.Product.ProductSpecs
                    .GroupBy(ps => ps.Specs.SpecName)
                    .Select(group => new ProductSpecDto
                    {
                        ProductSpecId = group.First().ProductSpecId,
                        ProductId = group.First().ProductId,
                        SpecId = group.First().SpecId,
                        Specs = new SpecDto
                        {
                            SpecName = group.Key,
                            SpecValue = group.Select(g => g.Specs.SpecValue).ToList()
                        }
                    }).ToList(),
                ProductImages = p.Product.ProductImages.Select(pi => new ProductImageDto
                {
                    ProductImageId = pi.ProductImageId,
                    ProductImageDescription = pi.ProductImageDescription,
                    ProductImagePath = pi.ProductImagePath
                }).ToList(),

                // Dodajemy średnią ocenę i liczbę recenzji
                AverageRating = p.AverageRating,
                ReviewCount = p.ReviewCount,

                // SpecOrderMap z kontrolera
                SpecOrderMap = specOrderMaps.ContainsKey(p.Product.Categories.CategoryName)
                    ? specOrderMaps[p.Product.Categories.CategoryName]
                    : new Dictionary<string, int>()
            }).ToList();

            return Ok(productDtos);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("AddProduct")]
        public async Task<ActionResult<Product>> AddProduct([FromBody] ProductDto body)
        {
            _logger.LogInformation("Received request to create product.");

            try
            {
                var manufacturer = await _context.Manufacturers
                    .FirstOrDefaultAsync(m => m.ManufacturerName == body.Manufacturers.ManufacturerName);
                if (manufacturer == null)
                {
                    return NotFound(new { error = "Manufacturer not found." });
                }

                var category = await _context.Categories
                    .FirstOrDefaultAsync(c => c.CategoryName == body.Categories.CategoryName);
                if (category == null)
                {
                    return NotFound(new { error = "Category not found." });
                }

                var product = new Product
                {
                    ProductId = Guid.NewGuid().ToString(),
                    ProductName = body.ProductName,
                    ProductDescription = body.ProductDescription,
                    ProductPrice = body.ProductPrice,
                    ProductQuantity = body.ProductQuantity,
                    ManufacturerId = manufacturer.ManufacturerId,
                    CategoryId = category.CategoryId
                };

                _context.Products.Add(product);
                await _context.SaveChangesAsync();

                // Adding Specs and ProductSpecs
                if (body.ProductSpecs != null)
                {
                    foreach (var productSpec in body.ProductSpecs)
                    {
                        foreach (var value in productSpec.Specs.SpecValue)
                        {
                            var spec = new Spec
                            {
                                SpecId = Guid.NewGuid().ToString(),
                                ProductId = product.ProductId,
                                SpecName = productSpec.Specs.SpecName,
                                SpecValue = value
                            };
                            _context.Specs.Add(spec);

                            var productSpecEntry = new ProductSpec
                            {
                                ProductSpecId = Guid.NewGuid().ToString(),
                                ProductId = product.ProductId,
                                SpecId = spec.SpecId
                            };
                            _context.ProductSpecs.Add(productSpecEntry);
                        }
                    }
                }

                // Adding ProductImages
                if (body.ProductImages != null)
                {
                    foreach (var image in body.ProductImages)
                    {
                        var productImage = new ProductImage
                        {
                            ProductImageId = string.IsNullOrEmpty(image.ProductImageId) ? Guid.NewGuid().ToString() : image.ProductImageId,
                            ProductId = product.ProductId,
                            ProductImageDescription = image.ProductImageDescription,
                            ProductImagePath = image.ProductImagePath
                        };
                        _context.ProductImages.Add(productImage);
                    }
                }

                await _context.SaveChangesAsync();
                _logger.LogInformation("Saved changes to the database.");

                return Ok(new { message = "Product created successfully", productId = product.ProductId });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while creating product.");
                return StatusCode(500, "Internal server error: " + ex.Message);
            }
        }

        [AllowAnonymous]
        [HttpGet("GetProducts")]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetProducts()
        {
            _logger.LogInformation("Received request to get all products.");

            // Pobieranie produktów z powiązanymi danymi
            var products = await _context.Products
                .Include(p => p.Manufacturers)
                .Include(p => p.Categories)
                .Include(p => p.ProductSpecs)
                    .ThenInclude(ps => ps.Specs)
                .Include(p => p.ProductImages)
                .ToListAsync();

            // Pobieranie ocen i liczby recenzji osobno
            var productReviews = await _context.Reviews
                .GroupBy(r => r.ProductId)
                .Select(g => new
                {
                    ProductId = g.Key,
                    AverageRating = g.Average(r => (double?)r.ReviewRate) ?? 0,
                    ReviewCount = g.Count()
                })
                .ToListAsync();

            // Mapowanie produktów na DTO
            var productDtos = products.Select(p => {
                // Znalezienie danych o ocenach i recenzjach dla danego produktu
                var reviewData = productReviews.FirstOrDefault(r => r.ProductId == p.ProductId);

                return new ProductDto
                {
                    ProductId = p.ProductId,
                    ProductName = p.ProductName,
                    ProductDescription = p.ProductDescription,
                    ProductPrice = p.ProductPrice,
                    ProductQuantity = p.ProductQuantity,
                    Manufacturers = new ManufacturerDto
                    {
                        ManufacturerId = p.Manufacturers.ManufacturerId,
                        ManufacturerName = p.Manufacturers.ManufacturerName
                    },
                    Categories = new CategoryDto
                    {
                        CategoryId = p.Categories.CategoryId,
                        CategoryName = p.Categories.CategoryName
                    },
                    ProductSpecs = p.ProductSpecs
                        .GroupBy(ps => ps.Specs.SpecName)
                        .Select(group => new ProductSpecDto
                        {
                            ProductSpecId = group.First().ProductSpecId,
                            ProductId = group.First().ProductId,
                            SpecId = group.First().SpecId,
                            Specs = new SpecDto
                            {
                                SpecName = group.Key,
                                SpecValue = group.Select(g => g.Specs.SpecValue).ToList()
                            }
                        }).ToList(),
                    ProductImages = p.ProductImages.Select(pi => new ProductImageDto
                    {
                        ProductImageId = pi.ProductImageId,
                        ProductImageDescription = pi.ProductImageDescription,
                        ProductImagePath = pi.ProductImagePath
                    }).ToList(),

                    // Dodajemy średnią ocenę i liczbę recenzji
                    AverageRating = reviewData?.AverageRating ?? 0,
                    ReviewCount = reviewData?.ReviewCount ?? 0,

                    // SpecOrderMap z kontrolera
                    SpecOrderMap = specOrderMaps.ContainsKey(p.Categories.CategoryName)
                        ? specOrderMaps[p.Categories.CategoryName]
                        : new Dictionary<string, int>()
                };
            }).ToList();

            return Ok(productDtos);
        }
        [AllowAnonymous]
        [HttpGet("GetProductById/{id}")]
        public async Task<ActionResult<ProductDto>> GetProductById([FromRoute] string id)
        {
            _logger.LogInformation("Received request to get product by ID: {ProductId}", id);

            // Pobieranie produktu z powiązanymi danymi
            var product = await _context.Products
                                        .Include(p => p.Manufacturers)
                                        .Include(p => p.Categories)
                                        .Include(p => p.ProductSpecs)
                                            .ThenInclude(ps => ps.Specs)
                                        .Include(p => p.ProductImages)
                                        .FirstOrDefaultAsync(p => p.ProductId == id);

            if (product == null)
            {
                return NotFound();
            }

            // Pobieranie ocen i liczby recenzji dla danego produktu
            var reviewData = await _context.Reviews
                .Where(r => r.ProductId == id)
                .GroupBy(r => r.ProductId)
                .Select(g => new
                {
                    AverageRating = g.Average(r => (double?)r.ReviewRate) ?? 0,
                    ReviewCount = g.Count()
                })
                .FirstOrDefaultAsync();

            // Wybór odpowiedniej mapy sortowania na podstawie kategorii produktu
            specOrderMaps.TryGetValue(product.Categories.CategoryName, out var specOrderMap);

            if (specOrderMap == null)
            {
                specOrderMap = new Dictionary<string, int>(); // Domyślna mapa, która nie sortuje specyfikacji
            }

            // Tworzenie DTO dla produktu
            var productDto = new ProductDto
            {
                ProductId = product.ProductId,
                ProductName = product.ProductName,
                ProductDescription = product.ProductDescription,
                ProductPrice = product.ProductPrice,
                ProductQuantity = product.ProductQuantity,
                Manufacturers = new ManufacturerDto
                {
                    ManufacturerId = product.Manufacturers.ManufacturerId,
                    ManufacturerName = product.Manufacturers.ManufacturerName
                },
                Categories = new CategoryDto
                {
                    CategoryId = product.Categories.CategoryId,
                    CategoryName = product.Categories.CategoryName
                },
                // Sortowanie specyfikacji na podstawie zdefiniowanej mapy
                ProductSpecs = product.ProductSpecs
                    .OrderBy(ps => specOrderMap.ContainsKey(ps.Specs.SpecName) ? specOrderMap[ps.Specs.SpecName] : int.MaxValue)
                    .GroupBy(ps => ps.Specs.SpecName)
                    .Select(group => new ProductSpecDto
                    {
                        ProductSpecId = group.First().ProductSpecId,
                        ProductId = group.First().ProductId,
                        SpecId = group.First().SpecId,
                        Specs = new SpecDto
                        {
                            SpecName = group.Key,
                            SpecValue = group.Select(g => g.Specs.SpecValue).ToList() // Zwracamy List<string>
                        }
                    }).ToList(),
                ProductImages = product.ProductImages.Select(pi => new ProductImageDto
                {
                    ProductImageId = pi.ProductImageId,
                    ProductImageDescription = pi.ProductImageDescription,
                    ProductImagePath = pi.ProductImagePath
                }).ToList(),

                // Dodajemy średnią ocenę i liczbę recenzji
                AverageRating = reviewData?.AverageRating ?? 0,
                ReviewCount = reviewData?.ReviewCount ?? 0
            };

            return Ok(productDto);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("EditProduct/{id}")]
        public async Task<IActionResult> EditProduct([FromRoute] string id, [FromBody] ProductDto body)
        {
            _logger.LogInformation("Received request to edit product with ID: {ProductId}", id);

            var existingProduct = await _context.Products
                .Include(p => p.Manufacturers)
                .Include(p => p.Categories)
                .Include(p => p.ProductSpecs).ThenInclude(ps => ps.Specs)
                .Include(p => p.ProductImages)
                .FirstOrDefaultAsync(p => p.ProductId == id);

            if (existingProduct == null)
            {
                return NotFound(new { error = "Product not found." });
            }

            var manufacturer = await _context.Manufacturers
                .FirstOrDefaultAsync(m => m.ManufacturerName == body.Manufacturers.ManufacturerName);
            if (manufacturer == null) return NotFound(new { error = "Manufacturer not found." });

            var category = await _context.Categories
                .FirstOrDefaultAsync(c => c.CategoryName == body.Categories.CategoryName);
            if (category == null) return NotFound(new { error = "Category not found." });

            existingProduct.ProductName = body.ProductName;
            existingProduct.ProductDescription = body.ProductDescription;
            existingProduct.ProductPrice = body.ProductPrice;
            existingProduct.ProductQuantity = body.ProductQuantity;
            existingProduct.ManufacturerId = manufacturer.ManufacturerId;
            existingProduct.CategoryId = category.CategoryId;

            // Usuń specyfikacje, które nie są już potrzebne
            var specsToRemove = existingProduct.ProductSpecs
                .Where(ps => !body.ProductSpecs.Any(bps => bps.Specs.SpecName == ps.Specs.SpecName))
                .ToList();
            _context.ProductSpecs.RemoveRange(specsToRemove);
            _context.Specs.RemoveRange(specsToRemove.Select(ps => ps.Specs));

            // Dodaj lub zaktualizuj specyfikacje
            foreach (var productSpec in body.ProductSpecs)
            {
                foreach (var value in productSpec.Specs.SpecValue)
                {
                    var existingSpec = existingProduct.ProductSpecs
                        .FirstOrDefault(ps => ps.Specs.SpecName == productSpec.Specs.SpecName && ps.Specs.SpecValue == value);

                    if (existingSpec == null)
                    {
                        // Nowa specyfikacja
                        var spec = new Spec
                        {
                            SpecId = Guid.NewGuid().ToString(),
                            ProductId = existingProduct.ProductId,
                            SpecName = productSpec.Specs.SpecName,
                            SpecValue = value
                        };
                        _context.Specs.Add(spec);

                        var productSpecEntry = new ProductSpec
                        {
                            ProductSpecId = Guid.NewGuid().ToString(),
                            ProductId = existingProduct.ProductId,
                            SpecId = spec.SpecId
                        };
                        _context.ProductSpecs.Add(productSpecEntry);
                    }
                    else
                    {
                        // Aktualizacja istniejącej specyfikacji
                        existingSpec.Specs.SpecValue = value;
                    }
                }
            }

            _context.ProductImages.RemoveRange(existingProduct.ProductImages);
            if (body.ProductImages != null)
            {
                foreach (var image in body.ProductImages)
                {
                    var productImage = new ProductImage
                    {
                        ProductImageId = string.IsNullOrEmpty(image.ProductImageId) ? Guid.NewGuid().ToString() : image.ProductImageId,
                        ProductId = existingProduct.ProductId,
                        ProductImageDescription = image.ProductImageDescription,
                        ProductImagePath = image.ProductImagePath
                    };
                    _context.ProductImages.Add(productImage);
                }
            }

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("Saved changes to the database for product with ID: {ProductId}", id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while saving changes to the database for product with ID: {ProductId}", id);
                throw;
            }

            return NoContent();
        }

        // Delete product
        [Authorize(Roles = "Admin")]
        [HttpDelete("DeleteProduct/{id}")]
        public async Task<IActionResult> DeleteProduct([FromRoute] string id)
        {
            _logger.LogInformation("Received request to delete product with ID: {ProductId}", id);
            var product = await _context.Products
                                        .Include(p => p.ProductSpecs)
                                        .Include(p => p.ProductImages)
                                        .FirstOrDefaultAsync(p => p.ProductId == id);

            if (product == null)
            {
                return NotFound();
            }

            var productSpecs = await _context.ProductSpecs.Where(ps => ps.ProductId == id).ToListAsync();
            var specs = await _context.Specs.Where(s => s.ProductId == id).ToListAsync();
            var images = await _context.ProductImages.Where(pi => pi.ProductId == id).ToListAsync();

            _context.ProductSpecs.RemoveRange(productSpecs);
            _context.Specs.RemoveRange(specs);
            _context.ProductImages.RemoveRange(images);
            _context.Products.Remove(product);

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("Deleted product with ID: {ProductId}", id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while deleting product with ID: {ProductId}", id);
                throw;
            }

            return NoContent();
        }

        [AllowAnonymous]
        [HttpGet("GetProductsByCategory")]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetProductsByCategory(string category)
        {
            var products = await _context.Products
                                         .Include(p => p.Manufacturers)
                                         .Include(p => p.Categories)
                                         .Include(p => p.ProductSpecs)
                                             .ThenInclude(ps => ps.Specs)
                                         .Include(p => p.ProductImages)
                                         .Where(p => p.Categories.CategoryName == category)
                                         .ToListAsync();

            var productDtos = products.Select(p => new ProductDto
            {
                ProductId = p.ProductId,
                ProductName = p.ProductName,
                ProductDescription = p.ProductDescription,
                ProductPrice = p.ProductPrice,
                ProductQuantity = p.ProductQuantity,
                Manufacturers = new ManufacturerDto
                {
                    ManufacturerId = p.Manufacturers.ManufacturerId,
                    ManufacturerName = p.Manufacturers.ManufacturerName
                },
                Categories = new CategoryDto
                {
                    CategoryId = p.Categories.CategoryId,
                    CategoryName = p.Categories.CategoryName
                },
                ProductSpecs = p.ProductSpecs
                    .GroupBy(ps => ps.Specs.SpecName)
                    .Select(group => new ProductSpecDto
                    {
                        ProductSpecId = group.First().ProductSpecId,
                        ProductId = group.First().ProductId,
                        SpecId = group.First().SpecId,
                        Specs = new SpecDto
                        {
                            SpecName = group.Key,
                            SpecValue = group.Select(g => g.Specs.SpecValue).ToList() // Zwracamy List<string>
                        }
                    }).ToList(),
                ProductImages = p.ProductImages.Select(pi => new ProductImageDto
                {
                    ProductImageId = pi.ProductImageId,
                    ProductImageDescription = pi.ProductImageDescription,
                    ProductImagePath = pi.ProductImagePath
                }).ToList()
            }).ToList();

            return Ok(productDtos);
        }
        private string RemoveDiacritics(string text)
        {
            if (string.IsNullOrEmpty(text))
                return text;

            var normalizedString = text.Normalize(NormalizationForm.FormD);
            var stringBuilder = new StringBuilder();

            foreach (var c in normalizedString)
            {
                var unicodeCategory = CharUnicodeInfo.GetUnicodeCategory(c);
                if (unicodeCategory != UnicodeCategory.NonSpacingMark)
                {
                    stringBuilder.Append(c);
                }
            }

            return stringBuilder.ToString().Normalize(NormalizationForm.FormC);
        }
    }
}
