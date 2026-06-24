using Microsoft.EntityFrameworkCore;
using LMS.Core.Entities;

namespace LMS.Infrastructure
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Course> Courses { get; set; }
        public DbSet<Section> Sections { get; set; }
        public DbSet<Lecture> Lectures { get; set; }
        public DbSet<UserProgress> UserProgresses { get; set; }
        public DbSet<LectureResource> LectureResources { get; set; }
        public DbSet<ResourceLink> ResourceLinks { get; set; }

        // RESTORED: Re-links the authentication framework table to clear AuthController errors
        public DbSet<User> Users { get; set; } 

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
        }
    }
}