import { Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { MovieDetailComponent } from './movie-detail/movie-detail.component';
import { WatchlistComponent } from './watchlist/watchlist.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent
  },
  {
    path: 'movie/:id',
    loadComponent: () => import('./movie-detail/movie-detail.component').then(m => m.MovieDetailComponent),
  },
  {
    path: 'my-watch-list',
    component: WatchlistComponent,

  },
  {
    path: '**',
    redirectTo: ''
  }
];
