
export interface Account {
    mail: string;
    password: string;
    token: string;
    firstName: string;
    lastName: string;
    role: 'user' | 'admin';
};

export type AccountProfile = Pick<Account, 'mail' | 'firstName' | 'lastName' | 'role'>;
