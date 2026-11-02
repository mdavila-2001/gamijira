import { User } from './user.model';

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  username: string;
  password: string;
  firstName: string;
  middleName?: string | null;
  paternalSurname: string;
  maternalSurname?: string | null;
}

