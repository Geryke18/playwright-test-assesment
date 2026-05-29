import rawUserData from '../data/userData.json';

export interface UserData {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export interface UserDataFile {
  validUser: UserData;
  missingFirstName: UserData;
  missingLastName: UserData;
  missingPostalCode: UserData;
}

export const userData = rawUserData as UserDataFile;