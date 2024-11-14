using Microsoft.EntityFrameworkCore.Storage.ValueConversion.Internal;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class ProductSpec
    {
        [Key]
        public string? ProductSpecId { get; set; }

        public string? ProductId { get; set; }

        public string? SpecId { get; set; }

        [JsonIgnore]
        public Product? Products { get; set; }

        [JsonIgnore]
        public Spec? Specs { get; set; }
        

    }
}
