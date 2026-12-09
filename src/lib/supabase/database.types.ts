/**
 * Generated from the Supabase project (public schema) after migration
 * 20261207181301_init_aura. Regenerate after every schema change
 * (`supabase gen types typescript --project-id cthvdppeuwwbxkhmxcvb`). Do not edit by hand.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '17.1';
  };
  public: {
    Tables: {
      fabric_profiles: {
        Row: { allergies: string[]; body_flags: string[]; preferences: string[]; updated_at: string; user_id: string };
        Insert: { allergies?: string[]; body_flags?: string[]; preferences?: string[]; updated_at?: string; user_id: string };
        Update: { allergies?: string[]; body_flags?: string[]; preferences?: string[]; updated_at?: string; user_id?: string };
        Relationships: [];
      };
      outfits: {
        Row: { created_at: string; hair: string | null; id: string; item_ids: string[]; makeup: string | null; occasion: string; reason: string | null; user_id: string; worn: boolean };
        Insert: { created_at?: string; hair?: string | null; id?: string; item_ids?: string[]; makeup?: string | null; occasion: string; reason?: string | null; user_id?: string; worn?: boolean };
        Update: { created_at?: string; hair?: string | null; id?: string; item_ids?: string[]; makeup?: string | null; occasion?: string; reason?: string | null; user_id?: string; worn?: boolean };
        Relationships: [];
      };
      profile_photos: {
        Row: { created_at: string; id: string; kind: string; storage_path: string; user_id: string };
        Insert: { created_at?: string; id?: string; kind: string; storage_path: string; user_id?: string };
        Update: { created_at?: string; id?: string; kind?: string; storage_path?: string; user_id?: string };
        Relationships: [];
      };
      profiles: {
        Row: {
          body_shape: string | null;
          color_season: string | null;
          created_at: string;
          display_name: string | null;
          face_shape: string | null;
          height_cm: number | null;
          id: string;
          locale: string;
          onboarded_at: string | null;
          size: string | null;
          style_dna: NonNullable<Json>;
          undertone: string | null;
          updated_at: string;
        };
        Insert: {
          body_shape?: string | null;
          color_season?: string | null;
          created_at?: string;
          display_name?: string | null;
          face_shape?: string | null;
          height_cm?: number | null;
          id: string;
          locale?: string;
          onboarded_at?: string | null;
          size?: string | null;
          style_dna?: NonNullable<Json>;
          undertone?: string | null;
          updated_at?: string;
        };
        Update: {
          body_shape?: string | null;
          color_season?: string | null;
          created_at?: string;
          display_name?: string | null;
          face_shape?: string | null;
          height_cm?: number | null;
          id?: string;
          locale?: string;
          onboarded_at?: string | null;
          size?: string | null;
          style_dna?: NonNullable<Json>;
          undertone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      scans: {
        Row: { created_at: string; id: string; mode: string; product_name: string | null; raw_text: string; reasons: NonNullable<Json>; score: number; user_id: string; verdict: string };
        Insert: { created_at?: string; id?: string; mode: string; product_name?: string | null; raw_text: string; reasons?: NonNullable<Json>; score: number; user_id?: string; verdict: string };
        Update: { created_at?: string; id?: string; mode?: string; product_name?: string | null; raw_text?: string; reasons?: NonNullable<Json>; score?: number; user_id?: string; verdict?: string };
        Relationships: [];
      };
      skin_profiles: {
        Row: { allergies: string[]; preferences: string[]; skin_types: string[]; updated_at: string; user_id: string };
        Insert: { allergies?: string[]; preferences?: string[]; skin_types?: string[]; updated_at?: string; user_id: string };
        Update: { allergies?: string[]; preferences?: string[]; skin_types?: string[]; updated_at?: string; user_id?: string };
        Relationships: [];
      };
      tryons: {
        Row: { created_at: string; decision: string | null; fit_score: number | null; id: string; preview_image_path: string | null; reasons: NonNullable<Json>; source_image_path: string | null; user_id: string };
        Insert: { created_at?: string; decision?: string | null; fit_score?: number | null; id?: string; preview_image_path?: string | null; reasons?: NonNullable<Json>; source_image_path?: string | null; user_id?: string };
        Update: { created_at?: string; decision?: string | null; fit_score?: number | null; id?: string; preview_image_path?: string | null; reasons?: NonNullable<Json>; source_image_path?: string | null; user_id?: string };
        Relationships: [];
      };
      wardrobe_items: {
        Row: { category: string; colors: string[]; created_at: string; cut: string | null; id: string; image_path: string | null; last_worn_at: string | null; material: NonNullable<Json>; name: string; updated_at: string; user_id: string; wear_count: number };
        Insert: { category: string; colors?: string[]; created_at?: string; cut?: string | null; id?: string; image_path?: string | null; last_worn_at?: string | null; material?: NonNullable<Json>; name: string; updated_at?: string; user_id?: string; wear_count?: number };
        Update: { category?: string; colors?: string[]; created_at?: string; cut?: string | null; id?: string; image_path?: string | null; last_worn_at?: string | null; material?: NonNullable<Json>; name?: string; updated_at?: string; user_id?: string; wear_count?: number };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicTables = Database['public']['Tables'];
export type Tables<T extends keyof PublicTables> = PublicTables[T]['Row'];
export type TablesInsert<T extends keyof PublicTables> = PublicTables[T]['Insert'];
export type TablesUpdate<T extends keyof PublicTables> = PublicTables[T]['Update'];
