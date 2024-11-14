using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class Product
    {
        [Key]
        public string? ProductId { get; set; }

        public string? ManufacturerId { get; set; }

        public string? CategoryId { get; set; }

        public double ProductPrice { get; set; }

        public int ProductQuantity { get; set; }

        public string ProductDescription { get; set; } = null!;

        public string ProductName { get; set; } = null!;

        [ForeignKey("ManufacturerId")]
        public Manufacturer? Manufacturers { get; set; }

        [ForeignKey("CategoryId")]
        public Category? Categories { get; set; }

        [JsonIgnore]
        public ICollection<OrderProduct>? OrderProducts { get; set; }

        [JsonIgnore]
        public ICollection<CartProduct>? CartProducts { get; set; }

        public ICollection<ProductSpec>? ProductSpecs { get; set; }

        public ICollection<ProductImage>? ProductImages { get; set; }

        public ICollection<Review>? Reviews { get; set; }

    }
}
