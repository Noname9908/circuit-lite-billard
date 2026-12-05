export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      match_results: {
        Row: {
          after1: Json | null
          after2: Json | null
          applied_at: string
          before1: NonNullable<Json>
          before2: NonNullable<Json>
          bracket_before: Json | null
          match_id: string
          reversed: boolean
          rewards_before: Json | null
        }
        ComputedFields: never
        Insert: {
          after1?: Json | null
          after2?: Json | null
          applied_at?: string
          before1: NonNullable<Json>
          before2: NonNullable<Json>
          bracket_before?: Json | null
          match_id: string
          reversed?: boolean
          rewards_before?: Json | null
        }
        Update: {
          after1?: Json | null
          after2?: Json | null
          applied_at?: string
          before1?: NonNullable<Json>
          before2?: NonNullable<Json>
          bracket_before?: Json | null
          match_id?: string
          reversed?: boolean
          rewards_before?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "match_results_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: true
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          bracket_match_id: number | null
          completed_at: string | null
          created_at: string
          id: string
          is_final: boolean
          player1_class_at_match: string
          player1_id: string
          player1_rating_change: number
          player1_score: number
          player1_target: number | null
          player2_class_at_match: string
          player2_id: string
          player2_rating_change: number
          player2_score: number
          player2_target: number | null
          race_target: number
          round_name: string
          status: string
          table_number: number | null
          tournament_id: string | null
        }
        ComputedFields: never
        Insert: {
          bracket_match_id?: number | null
          completed_at?: string | null
          created_at?: string
          id?: string
          is_final?: boolean
          player1_class_at_match: string
          player1_id: string
          player1_rating_change?: number
          player1_score?: number
          player1_target?: number | null
          player2_class_at_match: string
          player2_id: string
          player2_rating_change?: number
          player2_score?: number
          player2_target?: number | null
          race_target?: number
          round_name: string
          status?: string
          table_number?: number | null
          tournament_id?: string | null
        }
        Update: {
          bracket_match_id?: number | null
          completed_at?: string | null
          created_at?: string
          id?: string
          is_final?: boolean
          player1_class_at_match?: string
          player1_id?: string
          player1_rating_change?: number
          player1_score?: number
          player1_target?: number | null
          player2_class_at_match?: string
          player2_id?: string
          player2_rating_change?: number
          player2_score?: number
          player2_target?: number | null
          race_target?: number
          round_name?: string
          status?: string
          table_number?: number | null
          tournament_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_player1_id_fkey"
            columns: ["player1_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_player2_id_fkey"
            columns: ["player2_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          badges: NonNullable<Json>
          best_win_streak: number
          city: string
          created_at: string
          full_name: string
          games_lost: number
          games_played: number
          games_won: number
          grade: string
          highest_class: string
          id: string
          is_manual_calibrated: boolean
          matches_lost: number
          matches_won: number
          player_number: number
          podiums_count: number
          rating: number
          season_tournaments_won: number
          shutouts_count: number
          tournaments_played_season: number
          tournaments_won: number
          win_streak: number
        }
        ComputedFields: never
        Insert: {
          badges?: NonNullable<Json>
          best_win_streak?: number
          city?: string
          created_at?: string
          full_name: string
          games_lost?: number
          games_played?: number
          games_won?: number
          grade?: string
          highest_class?: string
          id?: string
          is_manual_calibrated?: boolean
          matches_lost?: number
          matches_won?: number
          player_number?: number
          podiums_count?: number
          rating?: number
          season_tournaments_won?: number
          shutouts_count?: number
          tournaments_played_season?: number
          tournaments_won?: number
          win_streak?: number
        }
        Update: {
          badges?: NonNullable<Json>
          best_win_streak?: number
          city?: string
          created_at?: string
          full_name?: string
          games_lost?: number
          games_played?: number
          games_won?: number
          grade?: string
          highest_class?: string
          id?: string
          is_manual_calibrated?: boolean
          matches_lost?: number
          matches_won?: number
          player_number?: number
          podiums_count?: number
          rating?: number
          season_tournaments_won?: number
          shutouts_count?: number
          tournaments_played_season?: number
          tournaments_won?: number
          win_streak?: number
        }
        Relationships: []
      }
      score_events: {
        Row: {
          created_at: string
          id: string
          match_id: string
          score1: number
          score2: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          match_id: string
          score1: number
          score2: number
        }
        Update: {
          created_at?: string
          id?: string
          match_id?: string
          score1?: number
          score2?: number
        }
        Relationships: [
          {
            foreignKeyName: "score_events_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      scoring_access: {
        Row: {
          expires_at: string
          match_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          expires_at?: string
          match_id: string
          token?: string
        }
        Update: {
          expires_at?: string
          match_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "scoring_access_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      tournament_registrations: {
        Row: {
          created_at: string
          id: string
          is_paid_cash: boolean
          is_waitlist: boolean
          player_id: string
          tournament_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_paid_cash?: boolean
          is_waitlist?: boolean
          player_id: string
          tournament_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_paid_cash?: boolean
          is_waitlist?: boolean
          player_id?: string
          tournament_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tournament_registrations_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tournament_registrations_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      tournaments: {
        Row: {
          bracket_state: Json | null
          bracket_version: number
          created_at: string
          date: string
          entry_fee: number
          id: string
          is_grand_final: boolean
          max_players: number
          min_tournaments_required: number
          mode: string
          name: string
          payout_distribution: NonNullable<Json>
          race_to: number
          status: string
          target_grade: string | null
        }
        ComputedFields: never
        Insert: {
          bracket_state?: Json | null
          bracket_version?: number
          created_at?: string
          date: string
          entry_fee?: number
          id?: string
          is_grand_final?: boolean
          max_players?: number
          min_tournaments_required?: number
          mode: string
          name: string
          payout_distribution?: NonNullable<Json>
          race_to?: number
          status?: string
          target_grade?: string | null
        }
        Update: {
          bracket_state?: Json | null
          bracket_version?: number
          created_at?: string
          date?: string
          entry_fee?: number
          id?: string
          is_grand_final?: boolean
          max_players?: number
          min_tournaments_required?: number
          mode?: string
          name?: string
          payout_distribution?: NonNullable<Json>
          race_to?: number
          status?: string
          target_grade?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      award_badges: {
        Args: { extra?: string[]; p_id: string }
        Returns: undefined
      }
      finish_match_atomic: {
        Args: {
          _match: string
          _ready: Json
          _score1: number
          _score2: number
          _standings?: Json
          _state: Json
          _token: string
          _version: number
        }
        Returns: Json
      }
      grade_index: { Args: { g: string }; Returns: number }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      insert_ready_matches: {
        Args: { _ready: Json; _tournament: string }
        Returns: undefined
      }
      launch_bracket: {
        Args: {
          _players: string[]
          _ready: Json
          _state: Json
          _tournament: string
        }
        Returns: undefined
      }
      mmr_k: { Args: { r: number }; Returns: number }
      mmr_multiplier: { Args: { n: number }; Returns: number }
      point_match: {
        Args: { _delta: number; _match: string; _side: number; _token: string }
        Returns: Json
      }
      promote_registration: {
        Args: { _registration: string }
        Returns: undefined
      }
      promoted_grade: { Args: { n: number; r: number }; Returns: string }
      register_player: {
        Args: { _number: number; _tournament: string }
        Returns: Json
      }
      restore_player_stats: { Args: { _before: Json }; Returns: undefined }
      tournament_public_totals: { Args: { _tournament: string }; Returns: Json }
      undo_match: { Args: { _match: string }; Returns: undefined }
      unlock_match: {
        Args: { _match: string; _number: number }
        Returns: string
      }
      valid_scoring_access: {
        Args: { _match: string; _token: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
