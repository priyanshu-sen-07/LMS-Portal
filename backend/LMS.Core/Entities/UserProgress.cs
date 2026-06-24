namespace LMS.Core.Entities
{
    public class UserProgress
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid UserId { get; set; }
        public Guid LectureId { get; set; }
        public bool IsCompleted { get; set; } = false;
        public DateTime WatchedAt { get; set; } = DateTime.UtcNow;
    }
}