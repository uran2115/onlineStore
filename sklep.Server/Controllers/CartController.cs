using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using sklep.Server.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace sklep.Server.Controllers
{
    [Authorize]
    [ApiController]
    [Route("cart")]
    public class CartController : ControllerBase
    {
        private readonly ModelContext _context;
        private readonly ILogger<CartController> _logger;

        public CartController(ModelContext context, ILogger<CartController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpPost("AddToCart/{productId}")]
        public async Task<ActionResult> AddToCart([FromRoute] string productId, [FromBody] CartProduct cartProduct)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (userId == null)
            {
                return Unauthorized();
            }

            var cart = await _context.Carts
                .Include(c => c.CartProducts)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
            {
                cart = new Cart
                {
                    CartId = Guid.NewGuid().ToString(),
                    UserId = userId,
                    CartProducts = new List<CartProduct>()
                };

                _context.Carts.Add(cart);
            }

            var product = await _context.Products.FindAsync(productId);

            if (product == null)
            {
                return NotFound(new { error = "Product not found." });
            }

            // Sprawdź, czy produkt już istnieje w koszyku
            var existingCartProduct = cart.CartProducts.FirstOrDefault(cp => cp.ProductId == productId);

            if (existingCartProduct != null)
            {
                // Jeśli produkt już jest w koszyku, zwiększ jego ilość
                existingCartProduct.CartProductQuantity += cartProduct.CartProductQuantity;
                existingCartProduct.CartProductPrice = Math.Round(product.ProductPrice * existingCartProduct.CartProductQuantity, 2);
            }
            else
            {
                // Jeśli produkt nie jest w koszyku, dodaj nowy wpis
                cartProduct.CartProductId = Guid.NewGuid().ToString();
                cartProduct.ProductId = productId;
                cartProduct.CartId = cart.CartId;
                cartProduct.CartProductPrice = Math.Round(product.ProductPrice * cartProduct.CartProductQuantity, 2);

                cart.CartProducts.Add(cartProduct);
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Product added to cart successfully",
                cartProduct = new
                {
                    cartProduct.CartProductQuantity,
                    CartProductPrice = existingCartProduct != null ? existingCartProduct.CartProductPrice : cartProduct.CartProductPrice
                }
            });
        }

        [HttpGet("GetCart")]
        public async Task<ActionResult> GetCart()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (userId == null)
            {
                return Unauthorized();
            }

            var cart = await _context.Carts
                .Include(c => c.CartProducts)
                .ThenInclude(cp => cp.Products)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
            {
                return Ok(new { cart = new List<object>(), totalPrice = 0.00m });
            }

            var cartProducts = cart.CartProducts.Select(cp => new
            {
                cp.CartProductId, // Ensure this is included
                cp.ProductId,
                cp.Products.ProductName,
                cp.CartProductQuantity,
                ProductPrice = Math.Round(cp.Products.ProductPrice, 2),
                CartProductTotalPrice = Math.Round(cp.CartProductPrice, 2)
            }).ToList();

            var totalPrice = cartProducts.Sum(cp => cp.CartProductTotalPrice);

            return Ok(new { cart = cartProducts, totalPrice = Math.Round(totalPrice, 2) });
        }


        [HttpDelete("RemoveFromCart/{cartProductId}")]
        public async Task<ActionResult> RemoveFromCart(string cartProductId)
        {
            var cartProduct = await _context.CartProducts.FindAsync(cartProductId);

            if (cartProduct == null)
            {
                return NotFound();
            }

            _context.CartProducts.Remove(cartProduct);

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("ClearCart")]
        public async Task<ActionResult> ClearCart()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (userId == null)
            {
                return Unauthorized();
            }

            var cart = await _context.Carts
                .Include(c => c.CartProducts)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
            {
                return NotFound();
            }

            _context.CartProducts.RemoveRange(cart.CartProducts);
            _context.Carts.Remove(cart);

            await _context.SaveChangesAsync();

            return NoContent();
        }

        public class UpdateCartProductQuantityDto
        {
            public int NewQuantity { get; set; }
        }

        [HttpPatch("EditCartProduct/{cartProductId}")]
        public async Task<IActionResult> EditCartProduct(string cartProductId, [FromBody] UpdateCartProductQuantityDto dto)
        {
            if (dto.NewQuantity < 1)
            {
                return BadRequest(new { error = "Quantity must be at least 1." });
            }

            var cartProduct = await _context.CartProducts
                .Include(cp => cp.Products)
                .FirstOrDefaultAsync(cp => cp.CartProductId == cartProductId);

            if (cartProduct == null)
            {
                return NotFound(new { error = "Cart product not found." });
            }

            cartProduct.CartProductQuantity = dto.NewQuantity;
            cartProduct.CartProductPrice = Math.Round(cartProduct.Products.ProductPrice * dto.NewQuantity, 2);

            _context.Entry(cartProduct).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
                _logger.LogInformation("Saved changes to the database for cart product with ID: {CartProductId}", cartProductId);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while saving changes to the database for cart product with ID: {CartProductId}", cartProductId);
                throw;
            }

            return NoContent();
        }


    }
}
