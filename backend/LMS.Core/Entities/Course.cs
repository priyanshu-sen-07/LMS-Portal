namespace LMS.Core.Entities
{
    public class Course
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty; // e.g., OOPs, AI/ML, DevOps
        
        // Added to support dynamic course cover thumbnails from the Admin Panel
        public string ImageUrl { get; set; } = string.Empty; 
        
        public List<Section> Sections { get; set; } = new();
        public double AverageRating { get; set; } = 5.0;
        public int TotalReviewsCount { get; set; } = 1;
    }
}