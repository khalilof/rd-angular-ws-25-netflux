import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { computed, signal } from '@angular/core';

import { MovieDetail } from '../models/movie';
import { TmdbService } from '../services/tmdb.service';
import { WatchlistService } from '../services/watchlist.service';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './movie-detail.component.html',
  styleUrl: './movie-detail.component.scss'
})
export class MovieDetailComponent {
  readonly movie = signal<MovieDetail | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly inWatchlist = computed(() => {
    const current = this.movie();
    if (!current) {
      return false;
    }
    return this.watchlist.movies().some(movie => movie.id === current.id);
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly tmdb: TmdbService,
    private readonly watchlist: WatchlistService
  ) {
    this.route.paramMap
      .pipe(
        takeUntilDestroyed(),
        switchMap(params => {
          const id = Number(params.get('id'));
          if (!id) {
            throw new Error('Movie id required');
          }
          this.loading.set(true);
          this.error.set(null);
          return this.tmdb.getMovieDetails(id);
        })
      )
      .subscribe({
        next: movie => {
          this.movie.set(movie);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('We could not load that movie.');
          this.loading.set(false);
        }
      });
  }

  posterUrl(movie: MovieDetail): string {
    return this.tmdb.buildPosterUrl(movie.posterPath, 'w500');
  }

  backdropUrl(movie: MovieDetail): string {
    return this.tmdb.buildPosterUrl(movie.backdropPath, 'original');
  }

  toggleWatchlist(): void {
    const movie = this.movie();
    if (!movie) {
      return;
    }

    if (this.inWatchlist()) {
      this.watchlist.remove(movie.id);
    } else {
      this.watchlist.add(movie);
    }
  }
}

