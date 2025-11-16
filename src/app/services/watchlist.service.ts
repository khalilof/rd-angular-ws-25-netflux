import { computed, Injectable, signal } from '@angular/core';

import { MovieSummary } from '../models/movie';

@Injectable({
  providedIn: 'root'
})
export class WatchlistService {
  private readonly storageKey = 'netflux-watchlist';
  private readonly state = signal<MovieSummary[]>(this.loadInitial());

  readonly movies = computed(() => this.state());

  add(movie: MovieSummary): void {
    const exists = this.state().some(item => item.id === movie.id);
    if (exists) {
      return;
    }
    const updated = [...this.state(), movie];
    this.state.set(updated);
    this.#persist(updated);
  }

  remove(movieId: number): void {
    const updated = this.state().filter(movie => movie.id !== movieId);
    this.state.set(updated);
    this.#persist(updated);
  }

  isSaved(movieId: number): boolean {
    return this.state().some(movie => movie.id === movieId);
  }

  private loadInitial(): MovieSummary[] {
    if (typeof window === 'undefined') {
      return [];
    }
    try {
      const stored = window.localStorage.getItem(this.storageKey);
      if (!stored) {
        return [];
      }
      const parsed = JSON.parse(stored) as MovieSummary[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  #persist(movies: MovieSummary[]): void {
    if (typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(movies));
    } catch {
      // Ignore storage errors (e.g., private mode)
    }
  }
}
