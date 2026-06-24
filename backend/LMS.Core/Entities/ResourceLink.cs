namespace LMS.Core.Entities
{
    public class ResourceLink
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Label { get; set; } = string.Empty;
        public string Url { get; set; } = string.Empty;
        public Guid SectionId { get; set; }
    }
}