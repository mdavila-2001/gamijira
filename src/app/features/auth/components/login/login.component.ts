import { AsyncPipe, CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { CompanionAvatarComponent } from '../../../../shared/components/atoms/companion-avatar/companion-avatar.component';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { AuthActions } from '../../state/auth.actions';
import { selectError, selectIsLoading } from '../../state/auth.feature';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    AsyncPipe,
    AlertComponent,
    ButtonComponent,
    CompanionAvatarComponent,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);

  readonly isLoading$ = this.store.select(selectIsLoading);
  readonly error$ = this.store.select(selectError);
  readonly justRegistered =
    this.route.snapshot.queryParamMap.get('registered') === 'true';

  readonly loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.getRawValue();
    this.store.dispatch(
      AuthActions.login({
        payload: {
          email: email.trim(),
          password,
        },
      })
    );
  }
}
