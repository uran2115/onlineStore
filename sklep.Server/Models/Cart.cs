using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class Cart
    {
        [Key]
        [JsonIgnore]
        public string? CartId { get; set; }
        [JsonIgnore]
        public string? UserId { get; set; }



        [JsonIgnore]
        public User? Users { get; set; }

        [JsonIgnore]
        public ICollection<CartProduct>? CartProducts { get; set; }
    }
}
