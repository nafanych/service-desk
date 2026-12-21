
export type AccountRole = 'user' | 'executor' | 'admin';

export interface Account {
    mail: string;
    password: string;
    token: string;
    firstName: string;
    lastName: string;
    role: AccountRole;
};

export type AccountProfile = Pick<Account, 'mail' | 'firstName' | 'lastName' | 'role'>;
