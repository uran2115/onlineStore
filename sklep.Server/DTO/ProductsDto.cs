namespace sklep.Server.DTO
{
    public class ManufacturerDto
    {
        public string ManufacturerId { get; set; }
        public string ManufacturerName { get; set; }
    }

    public class CategoryDto
    {
        public string CategoryId { get; set; }
        public string CategoryName { get; set; }
    }

    public class SpecDto
    {
        public string SpecName { get; set; }
        public List<string> SpecValue { get; set; }
    }

    public class ProductSpecDto
    {
        public string ProductSpecId { get; set; }
        public string ProductId { get; set; }
        public string SpecId { get; set; }
        public SpecDto Specs { get; set; }
    }

    public class ProductImageDto
    {
        public string ProductImageId { get; set; }
        public string ProductImageDescription { get; set; }
        public string ProductImagePath { get; set; }
    }

    public class ProductDto
    {
        public string ProductId { get; set; }
        public string ProductName { get; set; }
        public string ProductDescription { get; set; }
        public double ProductPrice { get; set; }
        public int ProductQuantity { get; set; }
        public ManufacturerDto Manufacturers { get; set; }
        public CategoryDto Categories { get; set; }
        public List<ProductSpecDto> ProductSpecs { get; set; }
        public List<ProductImageDto> ProductImages { get; set; }

        public Dictionary<string, int>? SpecOrderMap { get; set; }

        public double AverageRating { get; set; }  // Średnia ocena
        public int ReviewCount { get; set; }       // Liczba recenzji
    }
}
