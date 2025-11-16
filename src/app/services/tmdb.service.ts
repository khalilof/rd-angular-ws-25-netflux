import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { forkJoin } from 'rxjs';

import { environment } from '../../environments';
import { CastMember, MovieDetail, MovieSummary } from '../models/movie';

type TmdbMovieResponse = {
  results: Array<{
    id: number;
    title?: string;
    name?: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    release_date?: string;
    first_air_date?: string;
    vote_average?: number;
  }>;
};

type TmdbMovieDetailResponse = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  runtime?: number;
  tagline?: string | null;
  homepage?: string | null;
  genres: { id: number; name: string }[];
  vote_average?: number;
};

type TmdbCreditsResponse = {
  cast: Array<{
    id: number;
    name: string;
    character: string | null;
    profile_path: string | null;
    order: number;
  }>;
  crew: Array<{
    id: number;
    name: string;
    job: string;
  }>;
};

@Injectable({
  providedIn: 'root'
})
export class TmdbService {
  private readonly http = inject(HttpClient);

  private readonly baseUrl = 'https://api.themoviedb.org/3';
  private readonly apiKey = environment.tmdbApiKey;
  private readonly imageBase = 'https://image.tmdb.org/t/p';

  searchMovies(query: string): Observable<MovieSummary[]> {
    const params = this.createParams({ query });
    return this.http
      .get<TmdbMovieResponse>(`${this.baseUrl}/search/movie`, { params })
      .pipe(map(res => res.results.map(movieFromDto)));
  }

  getTrendingMovies(): Observable<MovieSummary[]> {
    const params = this.createParams({ sort_by: 'popularity.desc' });
    return this.http
      .get<TmdbMovieResponse>(`${this.baseUrl}/discover/movie`, { params })
      .pipe(map(res => res.results.map(movieFromDto)));
  }

  getMovieDetails(id: number): Observable<MovieDetail> {
    const params = this.createParams();
    const detail$ = this.http.get<TmdbMovieDetailResponse>(`${this.baseUrl}/movie/${id}`, { params });
    const credits$ = this.http.get<TmdbCreditsResponse>(`${this.baseUrl}/movie/${id}/credits`, { params });

    return forkJoin({ detail: detail$, credits: credits$ }).pipe(
      map(({ detail, credits }) => {
        const summary = movieFromDto(detail);
        const cast = (credits.cast ?? [])
          .sort((a, b) => a.order - b.order)
          .slice(0, 10)
          .map<CastMember>(actor => ({
            id: actor.id,
            name: actor.name,
            character: actor.character,
            profilePath: actor.profile_path
          }));

        const director = credits.crew.find(member => member.job === 'Director')?.name ?? null;

        const movieDetail: MovieDetail = {
          ...summary,
          genres: detail.genres ?? [],
          runtime: detail.runtime,
          tagline: detail.tagline,
          homepage: detail.homepage,
          cast,
          director
        };

        return movieDetail;
      })
    );
  }

  buildPosterUrl(path: string | null, size: 'w185' | 'w342' | 'w500' | 'original' = 'w342'): string {
    if (!path) {
      return 'https://via.placeholder.com/400x600?text=No+Poster';
    }
    return `${this.imageBase}/${size}${path}`;
  }

  private createParams(extra: Record<string, string | number | boolean> = {}): HttpParams {
    const paramsObject: Record<string, string> = {
      api_key: this.apiKey,
      include_adult: 'false',
      language: 'en-US',
      ...Object.fromEntries(Object.entries(extra).map(([key, value]) => [key, String(value)]))
    };
    return new HttpParams({ fromObject: paramsObject });
  }
}

function movieFromDto(dto: {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
}): MovieSummary {
  return {
    id: dto.id,
    title: dto.title ?? dto.name ?? 'Untitled',
    overview: dto.overview,
    posterPath: dto.poster_path,
    backdropPath: dto.backdrop_path,
    releaseDate: dto.release_date ?? dto.first_air_date,
    voteAverage: dto.vote_average
  };
}

