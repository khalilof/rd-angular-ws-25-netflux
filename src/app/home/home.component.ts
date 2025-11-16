import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, map, startWith, switchMap, tap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { signal } from '@angular/core';
import { of } from 'rxjs';

import { MovieSummary } from '../models/movie';
import { TmdbService } from '../services/tmdb.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly movies = signal<MovieSummary[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly placeholderCards = Array.from({ length: 8 }, (_, index) => index);

  constructor(private readonly tmdb: TmdbService) {
    this.searchControl.valueChanges
      .pipe(
        startWith(this.searchControl.value),
        debounceTime(350),
        map(value => value.trim()),
        distinctUntilChanged(),
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap(query =>
          (query ? this.tmdb.searchMovies(query) : this.tmdb.getTrendingMovies()).pipe(
            catchError(() => {
              this.error.set(query ? 'Unable to load movies right now.' : 'Unable to load trending movies.');
              return of<MovieSummary[]>([]);
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe(movies => {
        this.movies.set(movies);
        this.loading.set(false);
      });
  }

  onSubmit(): void {
    // `ngSubmit` cancels default navigation. All searching is handled reactively.
  }

  trackByMovieId(_: number, movie: MovieSummary): number {
    return movie.id;
  }

  posterUrl(movie: MovieSummary): string {
    return this.tmdb.buildPosterUrl(movie.posterPath, 'w342');
  }
}
