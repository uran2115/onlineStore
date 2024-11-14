using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class Category
    {
        [Key]
        public string? CategoryId { get; set; }

        [Required]
        public string CategoryName { get; set; } = null!;

        [JsonIgnore]
        public ICollection<Product>? Products { get; set; }
    }
}
