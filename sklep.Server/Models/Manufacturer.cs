using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class Manufacturer
    {
        [Key]
        public string? ManufacturerId { get; set; }
        public string ManufacturerName { get; set; } = null!;

        [JsonIgnore]
        public ICollection<Product>? Products { get; set; }
    }
}
