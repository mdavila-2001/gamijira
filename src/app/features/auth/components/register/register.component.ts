import { AsyncPipe, CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { RegisterPayload } from '../../../../core/models/auth.model';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { AuthActions } from '../../state/auth.actions';
import { selectError, selectIsLoading } from '../../state/auth.feature';

export const passwordMatchValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  if (password && confirmPassword && password !== confirmPassword) {
    return { passwordMismatch: true };
  }
  return null;
};

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    AsyncPipe,
    AlertComponent,
    ButtonComponent,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly isLoading$ = this.store.select(selectIsLoading);
  readonly error$ = this.store.select(selectError);

  readonly registerForm: FormGroup = this.fb.group(
    {
      firstName: ['', [Validators.required, Validators.maxLength(100)]],
      middleName: ['', [Validators.maxLength(100)]],
      paternalSurname: ['', [Validators.required, Validators.maxLength(100)]],
      maternalSurname: ['', [Validators.maxLength(100)]],
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: [passwordMatchValidator] }
  );

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const raw = this.registerForm.getRawValue();

    const payload: RegisterPayload = {
      email: raw.email.trim(),
      username: raw.username.trim(),
      password: raw.password,
      firstName: raw.firstName.trim(),
      middleName: raw.middleName?.trim() ? raw.middleName.trim() : null,
      paternalSurname: raw.paternalSurname.trim(),
      maternalSurname: raw.maternalSurname?.trim() ? raw.maternalSurname.trim() : null,
    };

    this.store.dispatch(AuthActions.register({ payload }));
  }
}
