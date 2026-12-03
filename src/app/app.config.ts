import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  isDevMode,
  provideAppInitializer,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore, Store } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { GamificationEffects } from './core/state/gamification/gamification.effects';
import { gamificationFeature } from './core/state/gamification/gamification.feature';
import { UiActions } from './core/state/ui/ui.actions';
import { UiEffects } from './core/state/ui/ui.effects';
import { uiFeature } from './core/state/ui/ui.feature';
import { AdminEffects } from './features/admin/state/admin.effects';
import { adminFeature } from './features/admin/state/admin.feature';
import { ActivitiesEffects } from './features/activities/state/activities.effects';
import { activitiesFeature } from './features/activities/state/activities.feature';
import { AuthActions } from './features/auth/state/auth.actions';
import { AuthEffects } from './features/auth/state/auth.effects';
import { authFeature } from './features/auth/state/auth.feature';
import { EconomyEffects } from './features/economy/state/economy.effects';
import { economyFeature } from './features/economy/state/economy.feature';
import { AvatarEffects } from './features/avatar/state/avatar.effects';
import { avatarFeature } from './features/avatar/state/avatar.feature';
import { CompanionEffects } from './features/companion/state/companion.effects';
import { companionFeature } from './features/companion/state/companion.feature';
import { FocusEffects } from './features/focus/state/focus.effects';
import { focusFeature } from './features/focus/state/focus.feature';
import { ProfileEffects } from './features/profile/state/profile.effects';
import { profileFeature } from './features/profile/state/profile.feature';
import { ShopEffects } from './features/shop/state/shop.effects';
import { shopFeature } from './features/shop/state/shop.feature';
import { RewardsEffects } from './features/economy/state/rewards.effects';
import { rewardsFeature } from './features/economy/state/rewards.feature';
import { MembersEffects } from './features/projects/state/members.effects';
import { membersFeature } from './features/projects/state/members.feature';
import { ProjectsEffects } from './features/projects/state/projects.effects';
import { projectsFeature } from './features/projects/state/projects.feature';
import { ReportsEffects } from './features/reports/state/reports.effects';
import { reportsFeature } from './features/reports/state/reports.feature';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideStore({
      auth: authFeature.reducer,
      projects: projectsFeature.reducer,
      projectMembers: membersFeature.reducer,
      activities: activitiesFeature.reducer,
      reports: reportsFeature.reducer,
      admin: adminFeature.reducer,
      gamification: gamificationFeature.reducer,
      economy: economyFeature.reducer,
      rewards: rewardsFeature.reducer,
      shop: shopFeature.reducer,
      companion: companionFeature.reducer,
      profile: profileFeature.reducer,
      avatar: avatarFeature.reducer,
      focus: focusFeature.reducer,
      ui: uiFeature.reducer,
    }),
    provideEffects([
      AuthEffects,
      ProjectsEffects,
      MembersEffects,
      ActivitiesEffects,
      ReportsEffects,
      AdminEffects,
      GamificationEffects,
      EconomyEffects,
      RewardsEffects,
      ShopEffects,
      CompanionEffects,
      ProfileEffects,
      AvatarEffects,
      FocusEffects,
      UiEffects,
    ]),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
    provideAppInitializer(() => {
      const store = inject(Store);
      store.dispatch(AuthActions.initSession());
      store.dispatch(UiActions.initPreferences());
    }),
  ],
};
