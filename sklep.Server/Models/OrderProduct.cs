using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class OrderProduct
    {
        [Key]
        [JsonIgnore]
        public string? OrderProductId { get; set; }
        [JsonIgnore]
        public string? OrderId { get; set; }
        [JsonIgnore]
        public string? ProductId { get; set; }

        public int OrderProductQuantity { get; set; }

        [JsonIgnore]
        public Order? Orders { get; set; }

        [JsonIgnore]
        public Product? Products { get; set; }
    }
}
