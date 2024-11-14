using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace sklep.Server.Models
{
    public class Spec
    {
        [Key]
        public string? SpecId { get; set; }

        public string? ProductId { get; set; }
        public string SpecName { get; set; } = null!;

        public string SpecValue { get; set; } = null!;
       
        [JsonIgnore]
        public ICollection<ProductSpec>? ProductSpecs { get; set; }

    }
}
