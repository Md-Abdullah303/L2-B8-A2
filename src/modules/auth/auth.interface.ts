export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}
export interface LoginPayload {
  email: string;
  password: string;
}
