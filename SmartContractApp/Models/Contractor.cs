namespace SmartContractApp.Models
{
    public class Contractor
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Person { get; set; } = string.Empty;
        public string TaxId { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
    }
}