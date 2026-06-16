namespace SmartContractApp.Models
{
    public class Contract
    {
        public int Id { get; set; }
        public string Number { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public int ContractorId { get; set; }
        public decimal Amount { get; set; }
        public string StartDate { get; set; } = string.Empty;
        public string EndDate { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Files { get; set; } = string.Empty; // Нове поле для прикріплених файлів
    }
}