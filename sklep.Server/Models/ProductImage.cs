using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class ProductImage
    {
        [Key]
        public string ProductImageId { get; set; }

        public string ProductImageDescription { get; set; } = null!;

        public string ProductImagePath { get; set; } = null!;

        public string ProductId { get; set; }

        [JsonIgnore]
        public Product? Products { get; set; }
    }
}
