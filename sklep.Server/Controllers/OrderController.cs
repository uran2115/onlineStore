using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using sklep.Server.Models;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace sklep.Server.Controllers
{
    [Authorize]
    [ApiController]
    [Route("order")]
    public class OrderController : ControllerBase
    {
        private readonly ModelContext _context;

        public OrderController(ModelContext context)
        {
            _context = context;
        }

        [Authorize(Roles = "Client,Admin")]
        [HttpPost("CreateOrder")]
        public async Task<IActionResult> CreateOrder()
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

            if (cart == null || !cart.CartProducts.Any())
            {
                return BadRequest(new { error = "Cart is empty or not found." });
            }

            var order = new Order
            {
                OrderId = Guid.NewGuid().ToString(),
                UserId = userId,
                OrderQuantity = cart.CartProducts.Sum(cp => cp.CartProductQuantity),
                OrderTotalPrice = cart.CartProducts.Sum(cp => cp.CartProductPrice),
                OrderDateOfOrder = DateOnly.FromDateTime(DateTime.UtcNow),
                OrderStatus = "New",
                OrderNumber = new Random().Next(100000, 999999),
                OrderProducts = cart.CartProducts.Select(cp => new OrderProduct
                {
                    OrderProductId = Guid.NewGuid().ToString(),
                    ProductId = cp.ProductId,
                    OrderId = cp.CartId,
                    OrderProductQuantity = cp.CartProductQuantity // Ustawienie ilości produktów w zamówieniu
                }).ToList()
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Order created successfully", orderId = order.OrderId, orderNumber = order.OrderNumber });
        }

        [Authorize(Roles = "Client,Admin")]
        [HttpPost("ConfirmOrder/{orderId}")]
        public async Task<IActionResult> ConfirmOrder(string orderId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
            {
                return Unauthorized();
            }

            var order = await _context.Orders
                                      .Include(o => o.OrderProducts)
                                      .ThenInclude(op => op.Products)
                                      .FirstOrDefaultAsync(o => o.OrderId == orderId && o.UserId == userId);
            if (order == null)
            {
                return NotFound(new { error = "Order not found." });
            }

            foreach (var orderProduct in order.OrderProducts)
            {
                var product = await _context.Products.FindAsync(orderProduct.ProductId);
                if (product != null)
                {
                    product.ProductQuantity -= orderProduct.OrderProductQuantity;
                    if (product.ProductQuantity < 0)
                    {
                        return BadRequest(new { error = "Insufficient stock for product: " + product.ProductName });
                    }
                }
            }

            var cart = await _context.Carts
                                     .Include(c => c.CartProducts)
                                     .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart != null)
            {
                _context.CartProducts.RemoveRange(cart.CartProducts);
                _context.Carts.Remove(cart);
            }

            order.OrderStatus = "Confirmed";
            await _context.SaveChangesAsync();

            return Ok(new { message = "Order confirmed successfully" });
        }

        [Authorize(Roles = "Client,Admin")]
        [HttpGet("GetUserOrders")]
        public async Task<IActionResult> GetUserOrders()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
            {
                return Unauthorized();
            }

            var orders = await _context.Orders
                                       .Include(o => o.OrderProducts)
                                       .ThenInclude(op => op.Products)
                                       .ThenInclude(p => p.ProductImages)
                                       .Where(o => o.UserId == userId && o.OrderStatus == "Confirmed")
                                       .ToListAsync();

            var orderDtos = orders.Select(o => new
            {
                o.OrderId,
                o.OrderNumber,
                o.OrderTotalPrice,
                o.OrderStatus,
                o.OrderDateOfOrder,
                OrderProducts = o.OrderProducts.Select(op => new
                {
                    op.ProductId,
                    op.OrderProductQuantity,
                    ProductName = op.Products.ProductName,
                    ProductImagePath = op.Products.ProductImages.FirstOrDefault()?.ProductImagePath
                }).ToList()
            }).ToList();

            return Ok(orderDtos);
        }

        [Authorize(Roles = "Client,Admin")]
        [HttpPut("UpdateOrder/{orderId}")]
        public async Task<IActionResult> UpdateOrder(string orderId, [FromBody] Order orderUpdate)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null)
            {
                return NotFound(new { error = "Order not found." });
            }

            order.OrderStatus = orderUpdate.OrderStatus;
            _context.Orders.Update(order);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Order updated successfully" });
        }


        [HttpDelete("DeleteOrder/{orderId}")]
        public async Task<IActionResult> DeleteOrder(string orderId)
        {
            var order = await _context.Orders
                                      .Include(o => o.OrderProducts)
                                      .FirstOrDefaultAsync(o => o.OrderId == orderId);
            if (order == null)
            {
                return NotFound(new { error = "Order not found." });
            }

            _context.OrderProducts.RemoveRange(order.OrderProducts);
            _context.Orders.Remove(order);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Order deleted successfully" });
        }

        [Authorize(Roles = "Client,Admin")]
        [HttpGet("GetOrderById/{orderId}")]
        public async Task<IActionResult> GetOrderById(string orderId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
            {
                return Unauthorized();
            }

            var order = await _context.Orders
                                      .Include(o => o.OrderProducts)
                                      .ThenInclude(op => op.Products)
                                      .ThenInclude(p => p.ProductImages)
                                      .FirstOrDefaultAsync(o => o.OrderId == orderId && o.UserId == userId);

            if (order == null)
            {
                return NotFound(new { error = "Order not found." });
            }

            var orderDto = new
            {
                order.OrderId,
                order.OrderNumber,
                order.OrderTotalPrice,
                order.OrderStatus,
                order.OrderDateOfOrder,
                OrderProducts = order.OrderProducts.Select(op => new
                {
                    op.ProductId,
                    op.OrderProductQuantity,
                    ProductName = op.Products.ProductName,
                    ProductPrice = op.Products.ProductPrice,
                    ProductImagePath = op.Products.ProductImages.FirstOrDefault()?.ProductImagePath
                }).ToList()
            };

            return Ok(orderDto);
        }
    }
}
