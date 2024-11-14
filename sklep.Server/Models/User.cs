using Microsoft.AspNetCore.Identity;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class User:IdentityUser
    {
        [JsonIgnore]
        public virtual UserData? UserDatas { get; set; }

        [JsonIgnore]
        public virtual ICollection<Cart>? Carts { get; set; }

        [JsonIgnore]
        public virtual ICollection<Review>? Reviews { get; set; }

        [JsonIgnore]
        public virtual ICollection<Order>? Orders { get; set; }

    }
}
