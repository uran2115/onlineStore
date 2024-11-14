using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using sklep.Server.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace sklep.Server.Controllers
{
    [ApiController]
    [Route("review")]
    public class ReviewController : ControllerBase
    {
        private readonly UserManager<User> _userManager;
        private readonly ModelContext _modelContext;

        public ReviewController(UserManager<User> userManager, ModelContext modelContext)
        {
            _userManager = userManager;
            _modelContext = modelContext;
        }

        [Authorize(Roles = "Client,Admin")]
        [HttpGet("GetUserReview/{productId}")]
        public async Task<IActionResult> GetUserReview(string productId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
            {
                return Unauthorized();
            }

            var review = await _modelContext.Reviews
                .FirstOrDefaultAsync(r => r.ProductId == productId && r.UserId == userId);

            if (review == null)
            {
                return Ok(new { message = "Review not found" });
            }

            return Ok(review);
        }

        [HttpGet("GetRecentReviews/{productId}/{startIndex}/{count}")]
        public async Task<IActionResult> GetRecentReviews(string productId, int startIndex, int count)
        {
            try
            {
                var reviews = await _modelContext.Reviews
                    .Where(r => r.ProductId == productId)
                    .OrderByDescending(r => r.CreatedDate)
                    .Skip(startIndex)
                    .Take(count)
                    .ToListAsync();

                var reviewWithUserData = new List<object>();

                foreach (var review in reviews)
                {
                    // Pobieramy dane użytkownika na podstawie UserId z tabeli UserData
                    var userData = await _modelContext.Set<UserData>()
                        .Where(ud => ud.UserId == review.UserId)
                        .Select(ud => new
                        {
                            ud.UserFirstName,
                            ud.UserSurname
                        })
                        .FirstOrDefaultAsync();

                    // Dodajemy dane użytkownika do recenzji
                    reviewWithUserData.Add(new
                    {
                        review.ReviewId,
                        review.ReviewTitle,
                        review.ReviewContent,
                        review.ReviewRate,
                        review.CreatedDate,
                        Author = userData != null ? $"{userData.UserFirstName} {userData.UserSurname}" : "Anonimowy użytkownik"
                    });
                }

                return Ok(reviewWithUserData);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [Authorize(Roles = "Client,Admin")]
        [HttpPut("EditReviewById/{id}")]
        public async Task<IActionResult> EditReviewById([FromRoute] string id, [FromBody] Review review)
        {
            try
            {
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

                if (userId == null)
                {
                    return Unauthorized();
                }

                var existingReview = await _modelContext.Reviews.FirstOrDefaultAsync(r => r.ReviewId == id && r.UserId == userId);
                if (existingReview == null)
                {
                    return NotFound(new { error = "Review not found" });
                }

                existingReview.ReviewTitle = review.ReviewTitle;
                existingReview.ReviewContent = review.ReviewContent;
                existingReview.ReviewRate = review.ReviewRate;
                existingReview.CreatedDate = DateTime.UtcNow; // Update the CreatedDate to current date and time

                _modelContext.Reviews.Update(existingReview);
                await _modelContext.SaveChangesAsync();

                return Ok(existingReview);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [Authorize(Roles = "Client,Admin")]
        [HttpDelete("DeleteReviewById/{id}")]
        public async Task<IActionResult> DeleteReviewById(string id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
            {
                return Unauthorized();
            }

            var review = await _modelContext.Reviews
                .FirstOrDefaultAsync(r => r.ReviewId == id && r.UserId == userId);

            if (review == null)
            {
                return NotFound(new { error = "Review not found" });
            }

            _modelContext.Reviews.Remove(review);
            await _modelContext.SaveChangesAsync();

            return Ok(new { message = "Review deleted successfully" });
        }

        [AllowAnonymous]
        [HttpGet("GetProductReviewsSummary/{productId}")]
        public async Task<ActionResult> GetProductReviewsSummary(string productId)
        {
            var reviews = await _modelContext.Reviews
                                             .Where(r => r.ProductId == productId)
                                             .ToListAsync();

            if (!reviews.Any())
            {
                return Ok(new { averageRating = 0, reviewCount = 0 });
            }

            var averageRating = reviews.Average(r => r.ReviewRate);  // Zakładamy, że `ReviewRate` to ocena
            var reviewCount = reviews.Count();

            return Ok(new { averageRating, reviewCount });
        }

        [Authorize(Roles = "Client,Admin")]
        [HttpPost("AddReview")]
        public async Task<IActionResult> AddReview([FromBody] Review review)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
            {
                return Unauthorized();
            }

            var product = await _modelContext.Products.FindAsync(review.ProductId);
            if (product == null)
            {
                return BadRequest(new { error = "Product not found" });
            }

            review.ReviewId = Guid.NewGuid().ToString();
            review.UserId = userId; // Set the user ID here
            review.Product = product;

            _modelContext.Reviews.Add(review);
            await _modelContext.SaveChangesAsync();

            return Ok(new { message = "Review added successfully", reviewId = review.ReviewId });
        }
    }
}
