export function CategoryStats({ movies }) {
  if (!Array.isArray(movies) || movies.length === 0) {
    return <p className="quiet">Genre counts show up here after the shows load.</p>;
  }

  const counts = {};
  for (const movie of movies) {
    const genres = Array.isArray(movie?.genres) ? movie.genres : [];
    for (const genre of genres) {
      if (genre) {
        counts[genre] = (counts[genre] || 0) + 1;
      }
    }
  }

  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    return <p className="quiet">No genres found for the loaded shows.</p>;
  }

  return (
    <div className="sorts" aria-label="Genre counts">
      {entries.map(([genre, count]) => (
        <span key={genre} className="chip">
          {genre} {count}
        </span>
      ))}
    </div>
  );
}