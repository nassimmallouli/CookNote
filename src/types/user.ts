
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

/**
 * Private local account data.
 * Never expose this object directly to UI components.
 */
export interface StoredAccount extends User {
  passwordHash: string;
  passwordSalt: string;
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
