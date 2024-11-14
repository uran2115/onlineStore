using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class CartProduct
    {
        [Key]
        [JsonIgnore]
        public string? CartProductId { get; set; }
        [JsonIgnore]
        public string? ProductId { get; set; }
        [JsonIgnore]
        public string? CartId { get; set; }

        public int CartProductQuantity { get; set; }

        public double CartProductPrice { get; set; }

        [JsonIgnore]
        public Product? Products { get; set; }

        [JsonIgnore]
        public Cart? Carts { get; set; }
    }
}
