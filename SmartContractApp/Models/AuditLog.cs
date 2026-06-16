namespace SmartContractApp.Models
{
    public class AuditLog
    {
        public int Id { get; set; }
        public string Timestamp { get; set; } = string.Empty;
        public string User { get; set; } = "Олексій Мельник"; // Поточний користувач за замовчуванням
        public string Action { get; set; } = string.Empty;
    }
}