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
      matches: {
        Row: {
          created_at: string
          id: string
          is_final: boolean
          player1_class_at_match: string
          player1_id: string
          player1_rating_change: number
          player1_score: number
          player2_class_at_match: string
          player2_id: string
          player2_rating_change: number
          player2_score: number
          race_target: number
          round_name: string
          status: string
          table_number: number | null
          tournament_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_final?: boolean
          player1_class_at_match: string
          player1_id: string
          player1_rating_change?: number
          player1_score?: number
          player2_class_at_match: string
          player2_id: string
          player2_rating_change?: number
          player2_score?: number
          race_target?: number
          round_name: string
          status?: string
          table_number?: number | null
          tournament_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_final?: boolean
          player1_class_at_match?: string
          player1_id?: string
          player1_rating_change?: number
          player1_score?: number
          player2_class_at_match?: string
          player2_id?: string
          player2_rating_change?: number
          player2_score?: number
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
          shutouts_count: number
          tournaments_played_season: number
          tournaments_won: number
          win_streak: number
        }
        ComputedFields: never
        Insert: {
          badges?: NonNullable<Json>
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
          shutouts_count?: number
          tournaments_played_season?: number
          tournaments_won?: number
          win_streak?: number
        }
        Update: {
          badges?: NonNullable<Json>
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
          shutouts_count?: number
          tournaments_played_season?: number
          tournaments_won?: number
          win_streak?: number
        }
        Relationships: []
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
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
