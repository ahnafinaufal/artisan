import type { UserRole } from "../bank-ide/types";

export interface AppProfile {
  id: string;
  name: string;
  role: UserRole;
  auth_user_id: string;
}
