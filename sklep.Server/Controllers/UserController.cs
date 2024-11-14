using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using sklep.Server.Models;


namespace sklep.Server.Controllers
{
    [ApiController]
    [Route("user")]
    public class UserController : Controller
    {
        private readonly UserManager<User> _userManager;
        private readonly SignInManager<User> _signInManager;
        private readonly ModelContext _modelContext;

        public UserController(
            UserManager<User> userManager,
            SignInManager<User> signInManager,
            ModelContext context)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _modelContext = context;
        }

        [Authorize]
        [HttpGet("userGet")]
        public async Task<IActionResult> GetCurrentUser()
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null)
            {
                return NotFound(new { error = "user not found" });
            }
            return Ok(user);
        }

        [Authorize]
        [HttpPut("userUpdate")]
        public async Task<IActionResult> UpdateUserInfo([FromBody] User user)
        {
            try
            {
                if (ModelState.IsValid)
                {
                    var userInfo = await _userManager.GetUserAsync(User);
                    if (userInfo == null)
                    {
                        return NotFound();
                    }
                    else
                    {
                        if (!string.IsNullOrEmpty(user.Email))
                        {
                            userInfo.Email = user.Email;
                            userInfo.UserName = user.Email;
                        }
                        if (!string.IsNullOrEmpty(user.PhoneNumber))
                        {
                            //regex
                            userInfo.PhoneNumber = user.PhoneNumber;
                        }
                        var result = await _userManager.UpdateAsync(userInfo);
                        if (result.Succeeded)
                        {
                            return Ok();
                        }
                        else
                        {
                            return BadRequest();
                        }
                    }
                }
                else
                {
                    return BadRequest();
                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [Authorize]
        [HttpGet("protected-endpoint")]
        public IActionResult GetProtectedData()
        {
            return Ok(new { message = "This is protected data." });
        }

        [Authorize]
        [HttpDelete("userDelete")]
        public async Task<IActionResult> DeleteUser()
        {
            try
            {
                var user = await _userManager.GetUserAsync(User);
                if (user == null)
                {
                    return NotFound();
                }
                else
                {
                    var userData = await _modelContext.UserDatas.FirstOrDefaultAsync(a => a.UserId == user.Id);

                    if (userData != null)
                    {
                        _modelContext.UserDatas.Remove(userData);
                        await _modelContext.SaveChangesAsync();
                    }
                    var result = await _userManager.DeleteAsync(user);

                    if (result.Succeeded)
                    {
                        await _signInManager.SignOutAsync();
                        return Ok();
                    }
                    else
                    {
                        return BadRequest();
                    }

                }
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}