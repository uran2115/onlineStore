using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class UserData
    {
        [Key]
        [JsonIgnore]
        public string? UserDataId { get; set; }
        [Required]
        public string UserFirstName { get; set; } = null!;
        [Required]
        public string UserSurname { get; set; } = null!;
        [Required]
        public string UserCountry { get; set; } = null!;
        [Required]
        public string UserTown { get; set; } = null!;
        [JsonIgnore]
        public string? UserId { get; set; }
        public string UserStreet { get; set; } = null!;
        public string UserHomeNumber { get; set; } = null!;
        public string UserPostalCode { get; set; } = null!;
        public int? UserFlatNumber { get; set; }
        [JsonIgnore]
        public virtual User? Users { get; set; } = null!;

    }
}
