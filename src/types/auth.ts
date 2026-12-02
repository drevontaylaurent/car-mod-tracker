export interface AuthFormState {
  success: boolean;
  error?: string;
  message?: string;
}

export interface QuickAccessState extends AuthFormState {
  pendingEmail?: string;
}

export interface PasswordRecoveryFormState extends AuthFormState {
  recoverySessionInvalid?: boolean;
  signOutFailed?: boolean;
}
