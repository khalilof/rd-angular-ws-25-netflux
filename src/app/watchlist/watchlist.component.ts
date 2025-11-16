import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {RouterLink, RouterOutlet} from '@angular/router';

import { TmdbService } from '../services/tmdb.service';
import { WatchlistService } from '../services/watchlist.service';
import { MovieSummary } from '../models/movie';

@Component({
  selector: 'app-watchlist',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  templateUrl: './watchlist.component.html',
  styleUrl: './watchlist.component.scss'
})
export class WatchlistComponent {
  constructor(
    private readonly watchlist: WatchlistService,
    private readonly tmdb: TmdbService
  ) {}

  movies(): MovieSummary[] {
    return this.watchlist.movies();
  }

  trackByMovieId(_: number, movie: MovieSummary): number {
    return movie.id;
  }

  posterUrl(movie: MovieSummary): string {
    return this.tmdb.buildPosterUrl(movie.posterPath, 'w342');
  }

  remove(movie: MovieSummary): void {
    this.watchlist.remove(movie.id);
  }
}

