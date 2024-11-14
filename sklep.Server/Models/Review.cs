using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class Review
    {
        [Key]
        public string? ReviewId { get; set; } = Guid.NewGuid().ToString();

        [Required]
        public string ReviewTitle { get; set; } = null!;

        [Required]
        public string ReviewContent { get; set; } = null!;

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        public string? UserId { get; set; } = null!;

        [Required]
        public string ProductId { get; set; } = null!;

        [Range(1, 5, ErrorMessage = "Rate must be between 1 and 5.")]
        public int ReviewRate { get; set; }

        [JsonIgnore]
        public User? Users { get; set; } // Remove [Required] attribute

        [JsonIgnore]
        public Product? Product { get; set; } // Remove [Required] attribute
    }
}
