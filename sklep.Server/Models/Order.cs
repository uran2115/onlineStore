using System.ComponentModel.DataAnnotations;
using System.Numerics;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class Order
    {
        [Key]
        [JsonIgnore]
        public string? OrderId { get; set; }
        [JsonIgnore]
        public string? UserId { get; set; }

        public int OrderQuantity { get; set; } 

        public int OrderNumber { get; set; }

        public double OrderTotalPrice { get; set; }

        public DateOnly OrderDateOfOrder { get; set; }

        public string OrderStatus { get; set; } = null!;

        [JsonIgnore]
        public User? Users { get; set; }
       
        [JsonIgnore]
        public ICollection<OrderProduct>? OrderProducts { get; set; }
        
    }
}
