import { Request } from "express";

export interface AuthRequest extends Request {
  userId?: string;
}

export interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  sport: string;
  bio: string;
  city: string;
  created_at: string;
}

export interface PostRow {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string | null;
}

export interface ConnectionRow {
  id: string;
  requester_id: string;
  target_id: string;
  status: "pending" | "accepted";
  created_at: string;
}
