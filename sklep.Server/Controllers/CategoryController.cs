using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using sklep.Server.Models;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

namespace sklep.Server.Controllers
{
    [ApiController]
    [Route("category")]
    public class CategoryController : ControllerBase
    {
        private readonly UserManager<User> _userManager;
        private readonly ModelContext _modelContext;

        private readonly Dictionary<string, int> categoryOrderMap = new Dictionary<string, int>
            {
                { "Procesory", 0 },
                { "Karty graficzne", 1 },
                { "Płyty główne", 2 },
                { "Pamięci RAM", 3 },
                { "Chłodzenia komputerowe", 4 },
                { "Zasilacze komputerowe", 5 },
                { "Obudowy komputerowe", 6 }
            };

        public CategoryController(UserManager<User> userManager, ModelContext modelContext)
        {
            _userManager = userManager;
            _modelContext = modelContext;
        }

        [HttpGet("GetAllCategories")]
        public async Task<IActionResult> GetAllCategories()
        {
            try
            {
                var categories = await _modelContext.Set<Category>().ToListAsync();

                // Sortowanie kategorii na podstawie zdefiniowanej mapy
                var sortedCategories = categories
                    .OrderBy(c => categoryOrderMap.ContainsKey(c.CategoryName) ? categoryOrderMap[c.CategoryName] : int.MaxValue)
                    .ToList();

                return Ok(sortedCategories);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("GetCategoryById/{id}")]
        public async Task<IActionResult> GetCategoryById([FromRoute] string id)
        {
            try
            {
                var category = await _modelContext.Set<Category>().FirstOrDefaultAsync(c => c.CategoryId == id);
                if (category == null)
                {
                    return NotFound(new { error = "Category not found" });
                }
                return Ok(category);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("AddCategory")]
        public async Task<IActionResult> AddCategory([FromBody] Category category)
        {
            try
            {
                category.CategoryId = Guid.NewGuid().ToString();

                _modelContext.Set<Category>().Add(category);
                await _modelContext.SaveChangesAsync();

                return Ok(category);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("EditCategoryById/{id}")]
        public async Task<IActionResult> EditCategoryById([FromRoute] string id, [FromBody] Category category)
        {
            try
            {
                var existingCategory = await _modelContext.Set<Category>().FirstOrDefaultAsync(c => c.CategoryId == id);
                if (existingCategory == null)
                {
                    return NotFound(new { error = "Category not found" });
                }

                existingCategory.CategoryName = category.CategoryName;
                _modelContext.Set<Category>().Update(existingCategory);
                await _modelContext.SaveChangesAsync();

                return Ok(existingCategory);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("DeleteCategoryById/{id}")]
        public async Task<IActionResult> DeleteCategoryById([FromRoute] string id)
        {
            try
            {
                var category = await _modelContext.Set<Category>().FirstOrDefaultAsync(c => c.CategoryId == id);
                if (category == null)
                {
                    return NotFound(new { error = "Category not found" });
                }

                _modelContext.Set<Category>().Remove(category);
                await _modelContext.SaveChangesAsync();

                return Ok(new { message = "Category deleted successfully" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }
}
