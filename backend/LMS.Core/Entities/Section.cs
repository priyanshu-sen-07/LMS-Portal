namespace LMS.Core.Entities
{
    public class Section
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Title { get; set; } = string.Empty;
        public int Order { get; set; }
        public Guid CourseId { get; set; }
        public List<Lecture> Lectures { get; set; } = new();
        public List<ResourceLink> ResourceLinks { get; set; } = new();
    }
}