export interface MovieSummary {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate?: string;
  voteAverage?: number;
}

export interface CastMember {
  id: number;
  name: string;
  character: string | null;
  profilePath: string | null;
  job?: string;
}

export interface MovieDetail extends MovieSummary {
  genres: { id: number; name: string }[];
  runtime?: number;
  tagline?: string | null;
  homepage?: string | null;
  cast: CastMember[];
  director: string | null;
}

