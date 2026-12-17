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
      applied_conditions: {
        Row: {
          applied_by: string
          applied_round: number | null
          campaign_id: string
          character_id: string | null
          combatant_id: string | null
          condition_key: string
          created_at: string
          duration_rounds: number | null
          id: string
          note: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          applied_by?: string
          applied_round?: number | null
          campaign_id: string
          character_id?: string | null
          combatant_id?: string | null
          condition_key: string
          created_at?: string
          duration_rounds?: number | null
          id?: string
          note?: string
          snapshot: NonNullable<Json>
        }
        Update: {
          applied_by?: string
          applied_round?: number | null
          campaign_id?: string
          character_id?: string | null
          combatant_id?: string | null
          condition_key?: string
          created_at?: string
          duration_rounds?: number | null
          id?: string
          note?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "applied_conditions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applied_conditions_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applied_conditions_combatant_id_fkey"
            columns: ["combatant_id"]
            isOneToOne: false
            referencedRelation: "combatants"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_members: {
        Row: {
          campaign_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          role?: string
          user_id: string
        }
        Update: {
          campaign_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_members_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          created_at: string
          description: string
          id: string
          invite_code: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          invite_code?: string
          name: string
          owner_id?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          invite_code?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      characters: {
        Row: {
          campaign_id: string | null
          created_at: string
          id: string
          name: string
          owner_id: string
          sheet: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          sheet?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          sheet?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "characters_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      combatants: {
        Row: {
          character_id: string | null
          combat_id: string
          created_at: string
          creature_id: string | null
          data: NonNullable<Json>
          id: string
          initiative: number
          kind: string
          life_current: number
          life_max: number
          name: string
          position: number
        }
        ComputedFields: never
        Insert: {
          character_id?: string | null
          combat_id: string
          created_at?: string
          creature_id?: string | null
          data?: NonNullable<Json>
          id?: string
          initiative?: number
          kind: string
          life_current?: number
          life_max?: number
          name: string
          position?: number
        }
        Update: {
          character_id?: string | null
          combat_id?: string
          created_at?: string
          creature_id?: string | null
          data?: NonNullable<Json>
          id?: string
          initiative?: number
          kind?: string
          life_current?: number
          life_max?: number
          name?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "combatants_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combatants_combat_id_fkey"
            columns: ["combat_id"]
            isOneToOne: false
            referencedRelation: "combats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combatants_creature_id_fkey"
            columns: ["creature_id"]
            isOneToOne: false
            referencedRelation: "creatures"
            referencedColumns: ["id"]
          },
        ]
      }
      combats: {
        Row: {
          active: boolean
          campaign_id: string
          created_at: string
          id: string
          round: number
          turn_index: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          campaign_id: string
          created_at?: string
          id?: string
          round?: number
          turn_index?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          campaign_id?: string
          created_at?: string
          id?: string
          round?: number
          turn_index?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "combats_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      conditions: {
        Row: {
          created_at: string
          description: string
          effects: NonNullable<Json>
          id: string
          name: string
          owner_id: string
          source_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          effects?: NonNullable<Json>
          id?: string
          name: string
          owner_id?: string
          source_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          effects?: NonNullable<Json>
          id?: string
          name?: string
          owner_id?: string
          source_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      creatures: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          image: string
          name: string
          owner_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          image?: string
          name: string
          owner_id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          image?: string
          name?: string
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      item_uses: {
        Row: {
          campaign_id: string | null
          character_id: string
          character_name: string
          costs: NonNullable<Json>
          created_at: string
          id: string
          item_id: string
          item_kind: string
          item_name: string
          owner_id: string
          quantity_used: number
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          character_id: string
          character_name: string
          costs: NonNullable<Json>
          created_at?: string
          id?: string
          item_id: string
          item_kind: string
          item_name: string
          owner_id: string
          quantity_used?: number
        }
        Update: {
          campaign_id?: string | null
          character_id?: string
          character_name?: string
          costs?: NonNullable<Json>
          created_at?: string
          id?: string
          item_id?: string
          item_kind?: string
          item_name?: string
          owner_id?: string
          quantity_used?: number
        }
        Relationships: [
          {
            foreignKeyName: "item_uses_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "item_uses_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      rolls: {
        Row: {
          audience: string
          campaign_id: string | null
          character_id: string | null
          character_name: string
          created_at: string
          expression: string
          id: string
          label: string
          owner_id: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          audience: string
          campaign_id?: string | null
          character_id?: string | null
          character_name: string
          created_at?: string
          expression: string
          id?: string
          label: string
          owner_id: string
          result: NonNullable<Json>
        }
        Update: {
          audience?: string
          campaign_id?: string | null
          character_id?: string | null
          character_name?: string
          created_at?: string
          expression?: string
          id?: string
          label?: string
          owner_id?: string
          result?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "rolls_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rolls_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      join_campaign: { Args: { code: string }; Returns: string }
      my_campaigns: { Args: Record<PropertyKey, never>; Returns: string[] }
      update_character_resources: {
        Args: { actor_id: string; new_resources: Json; target_id: string }
        Returns: {
          campaign_id: string | null
          created_at: string
          id: string
          name: string
          owner_id: string
          sheet: NonNullable<Json>
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "characters"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      use_character_item: {
        Args: { actor_id: string; requested_item_id: string; target_id: string }
        Returns: {
          campaign_id: string | null
          created_at: string
          id: string
          name: string
          owner_id: string
          sheet: NonNullable<Json>
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "characters"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
