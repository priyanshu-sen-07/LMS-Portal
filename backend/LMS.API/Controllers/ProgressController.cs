using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LMS.Infrastructure;
using LMS.Core.Entities;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace LMS.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProgressController : ControllerBase
    {
        private readonly AppDbContext _context;
        public ProgressController(AppDbContext context) => _context = context;

        [HttpGet("{courseId}")]
        public async Task<IActionResult> GetProgress(Guid courseId)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var completedLectures = await _context.UserProgresses
                .Where(p => p.UserId == userId && p.IsCompleted)
                .Select(p => p.LectureId)
                .ToListAsync();
            return Ok(completedLectures);
        }

        [HttpPost("complete")]
        public async Task<IActionResult> CompleteVideo([FromBody] ProgressUpdateDto dto)
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var progress = await _context.UserProgresses
                .FirstOrDefaultAsync(p => p.UserId == userId && p.LectureId == dto.LectureId);

            if (progress == null)
            {
                progress = new UserProgress { UserId = userId, LectureId = dto.LectureId, IsCompleted = true };
                _context.UserProgresses.Add(progress);
            }
            else
            {
                progress.IsCompleted = dto.MarkComplete;
            }

            await _context.SaveChangesAsync();
            return Ok(new { success = true });
        }
    }

    public class ProgressUpdateDto { public Guid LectureId { get; set; } public bool MarkComplete { get; set; } }
}