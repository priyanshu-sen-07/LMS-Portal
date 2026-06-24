namespace LMS.Core.Entities
{
    public class Lecture
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Title { get; set; } = string.Empty;
        public string VideoUrl { get; set; } = string.Empty;
        public int DurationInMinutes { get; set; }
        public int Order { get; set; }
        public Guid SectionId { get; set; }

        // ADD THIS
        public List<LectureResource> Resources { get; set; } = new();
    }
}


