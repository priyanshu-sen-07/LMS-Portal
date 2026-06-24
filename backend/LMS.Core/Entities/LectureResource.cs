using System;

namespace LMS.Core.Entities
{
    public class LectureResource
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Title { get; set; } = string.Empty; // e.g., "01 Starting Project.zip"
        public string Url { get; set; } = string.Empty;   // Target download or web path
        public Guid LectureId { get; set; }
    }
}