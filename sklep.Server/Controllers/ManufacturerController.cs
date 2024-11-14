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
    [Route("manufacturer")]
    public class ManufacturerController : ControllerBase
    {
        private readonly UserManager<User> _userManager;
        private readonly ModelContext _modelContext;

        public ManufacturerController(UserManager<User> userManager, ModelContext modelContext)
        {
            _userManager = userManager;
            _modelContext = modelContext;
        }

        [HttpGet("GetAllManufacturers")]
        public async Task<IActionResult> GetAllManufacturers()
        {
            try
            {
                var manufacturers = await _modelContext.Set<Manufacturer>().ToListAsync();
                return Ok(manufacturers);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("GetManufacturerById/{id}")]
        public async Task<IActionResult> GetManufacturerById([FromRoute] string id)
        {
            try
            {
                var manufacturer = await _modelContext.Set<Manufacturer>().FirstOrDefaultAsync(m => m.ManufacturerId == id);
                if (manufacturer == null)
                {
                    return NotFound(new { error = "Manufacturer not found" });
                }
                return Ok(manufacturer);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("AddManufacturer")]
        public async Task<IActionResult> AddManufacturer([FromBody] Manufacturer manufacturer)
        {
            try
            {
                manufacturer.ManufacturerId = Guid.NewGuid().ToString();

                _modelContext.Set<Manufacturer>().Add(manufacturer);
                await _modelContext.SaveChangesAsync();

                return Ok(manufacturer);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("EditManufacturerById/{id}")]
        public async Task<IActionResult> EditManufacturerById([FromRoute] string id, [FromBody] Manufacturer manufacturer)
        {
            try
            {
                var existingManufacturer = await _modelContext.Set<Manufacturer>().FirstOrDefaultAsync(m => m.ManufacturerId == id);
                if (existingManufacturer == null)
                {
                    return NotFound(new { error = "Manufacturer not found" });
                }

                existingManufacturer.ManufacturerName = manufacturer.ManufacturerName;
                _modelContext.Set<Manufacturer>().Update(existingManufacturer);
                await _modelContext.SaveChangesAsync();

                return Ok(existingManufacturer);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("DeleteManufacturerById/{id}")]
        public async Task<IActionResult> DeleteManufacturerById( [FromRoute] string id)
        {
            try
            {
                var manufacturer = await _modelContext.Set<Manufacturer>().FirstOrDefaultAsync(m => m.ManufacturerId == id);
                if (manufacturer == null)
                {
                    return NotFound(new { error = "Manufacturer not found" });
                }

                _modelContext.Set<Manufacturer>().Remove(manufacturer);
                await _modelContext.SaveChangesAsync();

                return Ok(new { message = "Manufacturer deleted successfully" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
    }
}
