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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          department: Database["public"]["Enums"]["department_code"]
          description: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          department: Database["public"]["Enums"]["department_code"]
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          department?: Database["public"]["Enums"]["department_code"]
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      customers: {
        Row: {
          address_line: string | null
          city: string | null
          country: string
          created_at: string
          department_region: string | null
          email: string
          full_name: string
          id: string
          phone: string
          postal_code: string | null
        }
        ComputedFields: never
        Insert: {
          address_line?: string | null
          city?: string | null
          country?: string
          created_at?: string
          department_region?: string | null
          email: string
          full_name: string
          id?: string
          phone: string
          postal_code?: string | null
        }
        Update: {
          address_line?: string | null
          city?: string | null
          country?: string
          created_at?: string
          department_region?: string | null
          email?: string
          full_name?: string
          id?: string
          phone?: string
          postal_code?: string | null
        }
        Relationships: []
      }
      departments: {
        Row: {
          accent_color: string
          code: Database["public"]["Enums"]["department_code"]
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          accent_color: string
          code: Database["public"]["Enums"]["department_code"]
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          accent_color?: string
          code?: Database["public"]["Enums"]["department_code"]
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      inventory_movements: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          order_id: string | null
          product_id: string
          quantity_delta: number
          reason: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          order_id?: string | null
          product_id: string
          quantity_delta: number
          reason: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          order_id?: string | null
          product_id?: string
          quantity_delta?: number
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_movements_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          department: Database["public"]["Enums"]["department_code"]
          id: string
          line_total: number
          order_id: string
          product_id: string | null
          product_name_snapshot: string
          quantity: number
          sku_snapshot: string | null
          unit_price: number
          currency: Database["public"]["Enums"]["currency_code"]
        }
        ComputedFields: never
        Insert: {
          department: Database["public"]["Enums"]["department_code"]
          id?: string
          line_total: number
          order_id: string
          product_id?: string | null
          product_name_snapshot: string
          quantity: number
          sku_snapshot?: string | null
          unit_price: number
          currency?: Database["public"]["Enums"]["currency_code"]
        }
        Update: {
          department?: Database["public"]["Enums"]["department_code"]
          id?: string
          line_total?: number
          order_id?: string
          product_id?: string | null
          product_name_snapshot?: string
          quantity?: number
          sku_snapshot?: string | null
          unit_price?: number
          currency?: Database["public"]["Enums"]["currency_code"]
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          admin_note: string | null
          created_at: string
          currency: Database["public"]["Enums"]["currency_code"]
          customer_id: string
          customer_note: string | null
          id: string
          order_number: number
          shipping_amount: number
          subtotal_uyu: number
          subtotal_usd: number
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          created_at?: string
          currency: Database["public"]["Enums"]["currency_code"]
          customer_id: string
          customer_note?: string | null
          id?: string
          order_number?: never
          shipping_amount?: number
          subtotal_uyu?: number
          subtotal_usd?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal: number
          total: number
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          currency?: Database["public"]["Enums"]["currency_code"]
          customer_id?: string
          customer_note?: string | null
          id?: string
          order_number?: never
          shipping_amount?: number
          subtotal_uyu?: number
          subtotal_usd?: number
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          code: string
          description: string
        }
        ComputedFields: never
        Insert: {
          code: string
          description: string
        }
        Update: {
          code?: string
          description?: string
        }
        Relationships: []
      }
      product_images: {
        Row: {
          alt_text: string | null
          created_at: string
          id: string
          is_primary: boolean
          product_id: string
          sort_order: number
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean
          product_id: string
          sort_order?: number
          storage_path: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean
          product_id?: string
          sort_order?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          catalog_image_x: number
          catalog_image_y: number
          catalog_image_zoom: number
          category_id: string | null
          created_at: string
          created_by: string | null
          department: Database["public"]["Enums"]["department_code"]
          description: string | null
          id: string
          is_featured: boolean
          is_published: boolean
          name: string
          price_usd: number | null
          price_uyu: number | null
          short_description: string | null
          sku: string | null
          slug: string
          sort_order: number
          stock_quantity: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          catalog_image_x?: number
          catalog_image_y?: number
          catalog_image_zoom?: number
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          department: Database["public"]["Enums"]["department_code"]
          description?: string | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          name: string
          price_usd?: number | null
          price_uyu?: number | null
          short_description?: string | null
          sku?: string | null
          slug: string
          sort_order?: number
          stock_quantity?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          catalog_image_x?: number
          catalog_image_y?: number
          catalog_image_zoom?: number
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          department?: Database["public"]["Enums"]["department_code"]
          description?: string | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          name?: string
          price_usd?: number | null
          price_uyu?: number | null
          short_description?: string | null
          sku?: string | null
          slug?: string
          sort_order?: number
          stock_quantity?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          is_active: boolean
          role: Database["public"]["Enums"]["staff_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["staff_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          is_active?: boolean
          role?: Database["public"]["Enums"]["staff_role"]
          updated_at?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          body: string | null
          content_key: string
          id: string
          image_path: string | null
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          content_key: string
          id?: string
          image_path?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          body?: string | null
          content_key?: string
          id?: string
          image_path?: string | null
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_content_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permissions: {
        Row: {
          created_at: string
          department: Database["public"]["Enums"]["department_code"]
          permission_code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department: Database["public"]["Enums"]["department_code"]
          permission_code: string
          user_id: string
        }
        Update: {
          created_at?: string
          department?: Database["public"]["Enums"]["department_code"]
          permission_code?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_permissions_permission_code_fkey"
            columns: ["permission_code"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "user_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage_commercial_fields: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      can_view_orders: { Args: Record<PropertyKey, never>; Returns: boolean }
      create_public_order: {
        Args: {
          p_address_line?: string
          p_city?: string
          p_currency: Database["public"]["Enums"]["currency_code"]
          p_customer_note?: string
          p_email: string
          p_full_name: string
          p_items: Json
          p_phone: string
          p_postal_code?: string
          p_region?: string
        }
        Returns: {
          order_id: string
          order_number: number
          total: number
        }[]
      }
      create_public_orders: {
        Args: {
          p_address_line?: string
          p_city?: string
          p_customer_note?: string
          p_email: string
          p_full_name: string
          p_items: Json
          p_phone: string
          p_postal_code?: string
          p_region?: string
        }
        Returns: {
          order_id: string
          order_number: number
          total: number
          currency: Database["public"]["Enums"]["currency_code"]
          subtotal_uyu: number
          subtotal_usd: number
        }[]
      }
      lookup_public_order: {
        Args: { p_email: string; p_order_number: number; p_phone: string }
        Returns: {
          order_number: number
          tracking_code: string
          status: Database["public"]["Enums"]["order_status"]
          total: number
          currency: Database["public"]["Enums"]["currency_code"]
          created_at: string
          items: Json
          subtotal_uyu: number
          subtotal_usd: number
        }[]
      }
      current_staff_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["staff_role"]
      }
      is_administrator: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      currency_code: "UYU" | "USD" | "MIXED"
      department_code: "paranormal" | "ufologico" | "holistico"
      order_status:
        | "pending"
        | "confirmed"
        | "preparing"
        | "shipped"
        | "delivered"
        | "cancelled"
      staff_role: "administrator" | "commercial_management" | "seller" | "customer"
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
      currency_code: ["UYU", "USD", "MIXED"],
      department_code: ["paranormal", "ufologico", "holistico"],
      order_status: [
        "pending",
        "confirmed",
        "preparing",
        "shipped",
        "delivered",
        "cancelled",
      ],
      staff_role: ["administrator", "commercial_management", "seller", "customer"],
    },
  },
} as const
