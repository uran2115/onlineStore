using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using sklep.Server.Models;
using System;
using System.Threading.Tasks;

namespace sklep.Server.Controllers
{
    [ApiController]
    [Route("userData")]
    public class UserDataController : Controller
    {
        private readonly UserManager<User> _userManager;
        private readonly SignInManager<User> _signInManager;
        private readonly ModelContext _modelContext;
        private readonly RoleManager<IdentityRole> _roleManager;

        public UserDataController(
            UserManager<User> userManager,
            SignInManager<User> signInManager,
            ModelContext context,
            RoleManager<IdentityRole> roleManager)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _modelContext = context;
            _roleManager = roleManager;
        }

        [Authorize]
        [HttpPost("AddUserData")]
        public async Task<ActionResult<UserData>> AddUserData([FromBody] UserData userData)
        {
            try
            {
                if (userData.UserDataId == null)
                {
                    userData.UserDataId = Guid.NewGuid().ToString();
                }

                var user = await _userManager.GetUserAsync(User);

                if (user == null)
                {
                    return Unauthorized();
                }
                else
                {
                    userData.UserId = user.Id;
                }

                _modelContext.Set<UserData>().Add(userData);
                await _modelContext.SaveChangesAsync();

                if (!await _roleManager.RoleExistsAsync("Client"))
                {
                    var createRoleResult = await _roleManager.CreateAsync(new IdentityRole("Client"));
                    if (!createRoleResult.Succeeded)
                    {
                        return StatusCode(500, new { error = $"Could not create the 'Client' role: {string.Join(", ", createRoleResult.Errors.Select(e => e.Description))}" });
                    }
                }

                if (!await _userManager.IsInRoleAsync(user, "Client"))
                {
                    var addRoleToUserResult = await _userManager.AddToRoleAsync(user, "Client");
                    if (!addRoleToUserResult.Succeeded)
                    {
                        return StatusCode(500, new { error = $"Could not add the 'Client' role: {string.Join(", ", addRoleToUserResult.Errors.Select(e => e.Description))}" });
                    }
                }

                // Refresh the user's sign-in to apply the new role immediately
                await _signInManager.RefreshSignInAsync(user);

                return Ok(userData);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [Authorize]
        [HttpGet("CheckRoles")]
        public async Task<IActionResult> CheckUserRoles()
        {
            var user = await _userManager.GetUserAsync(User);

            if (user == null)
            {
                return Unauthorized();
            }

            var roles = await _userManager.GetRolesAsync(user);

            return Ok(new
            {
                Roles = roles
            });
        }

        [Authorize]
        [HttpDelete("DeleteUserData")]
        public async Task<IActionResult> DeleteUserData()
        {
            try
            {
                var user = await _userManager.GetUserAsync(User);

                if (user == null)
                {
                    return Unauthorized();
                }

                var address = await _modelContext.Set<UserData>().FirstOrDefaultAsync(a => a.UserId == user.Id);
                if (address == null)
                {
                    return NotFound(new { error = "UserData not found" });
                }

                _modelContext.Set<UserData>().Remove(address);
                await _modelContext.SaveChangesAsync();

                if (await _userManager.IsInRoleAsync(user, "Client"))
                {
                    var removeRoleResult = await _userManager.RemoveFromRoleAsync(user, "Client");
                    if (!removeRoleResult.Succeeded)
                    {
                        return StatusCode(500, new { error = $"Could not remove the 'Client' role: {string.Join(", ", removeRoleResult.Errors.Select(e => e.Description))}" });
                    }
                }

                // Refresh the user's sign-in to apply the changes immediately
                await _signInManager.RefreshSignInAsync(user);

                return Ok(new { message = "UserData deleted and 'Client' role removed successfully" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }
        [Authorize]
        [HttpPut("EditUserData")]
        public async Task<IActionResult> EditUserData([FromBody] UserData userData)
        {
            try
            {
                var user = await _userManager.GetUserAsync(User);

                if (user == null)
                {
                    return Unauthorized();
                }

                var existingUserData = await _modelContext.Set<UserData>().FirstOrDefaultAsync(a => a.UserId == user.Id);
                if (existingUserData == null)
                {
                    return NotFound(new { error = "UserData not found" });
                }

                // Update the existing user data with new values
                existingUserData.UserStreet = userData.UserStreet;
                existingUserData.UserTown = userData.UserTown;
                existingUserData.UserPostalCode = userData.UserPostalCode;
                existingUserData.UserCountry = userData.UserCountry;
                existingUserData.UserFlatNumber = userData.UserFlatNumber;
                existingUserData.UserFirstName = userData.UserFirstName;
                existingUserData.UserSurname = userData.UserSurname;
                existingUserData.UserHomeNumber = userData.UserHomeNumber;

                _modelContext.Set<UserData>().Update(existingUserData);
                await _modelContext.SaveChangesAsync();

                return Ok(existingUserData);
            }
            catch (Exception ex)
            {
                var errorMessage = ex.Message;
                if (ex.InnerException != null)
                {
                    errorMessage += " - " + ex.InnerException.Message;
                }
                return BadRequest(new { error = errorMessage });
            }
        }

        [Authorize]
        [HttpGet("GetUserData")]
        public async Task<IActionResult> GetUserData()
        {
            try
            {
                var user = await _userManager.GetUserAsync(User);

                if (user == null)
                {
                    return Unauthorized();
                }

                var userData = await _modelContext.Set<UserData>().FirstOrDefaultAsync(ud => ud.UserId == user.Id);

                if (userData == null)
                {
                    return Ok(null); // Return OK with null if no user data found
                }

                // Dodaj userDataId do zwracanych danych
                return Ok(new
                {
                    userData.UserDataId,
                    userData.UserFirstName,
                    userData.UserSurname,
                    userData.UserCountry,
                    userData.UserTown,
                    userData.UserStreet,
                    userData.UserHomeNumber,
                    userData.UserPostalCode,
                    userData.UserFlatNumber
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

    }
}
