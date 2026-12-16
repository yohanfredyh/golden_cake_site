
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "admin_users": {
                  Row: {
                    "created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"gallery_items": {
                  Row: {
                    "category": string | null,"created_at": string,"height": number,"id": string,"image_path": string,"occasion": string | null,"published": boolean,"sort_order": number,"title": string,"updated_at": string,"width": number
                  }
                  ComputedFields: never
                  Insert: {
                    "category"?: string | null,"created_at"?: string,"height": number,"id"?: string,"image_path": string,"occasion"?: string | null,"published"?: boolean,"sort_order"?: number,"title": string,"updated_at"?: string,"width": number
                  }
                  Update: {
                    "category"?: string | null,"created_at"?: string,"height"?: number,"id"?: string,"image_path"?: string,"occasion"?: string | null,"published"?: boolean,"sort_order"?: number,"title"?: string,"updated_at"?: string,"width"?: number
                  }
                  Relationships: [
                    
                  ]
                },"option_prices": {
                  Row: {
                    "choice_value": string,"option_id": string,"price_delta": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "choice_value": string,"option_id": string,"price_delta": number,"updated_at"?: string
                  }
                  Update: {
                    "choice_value"?: string,"option_id"?: string,"price_delta"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"order_items": {
                  Row: {
                    "category": string,"id": string,"image_info": Json | null,"image_path": string | null,"image_uploaded": boolean,"options_text": NonNullable<Json>,"order_id": string,"position": number,"product_id": string | null,"product_name": string,"quantity": number,"selections": NonNullable<Json>,"unit_price": number
                  }
                  ComputedFields: never
                  Insert: {
                    "category": string,"id"?: string,"image_info"?: Json | null,"image_path"?: string | null,"image_uploaded"?: boolean,"options_text"?: NonNullable<Json>,"order_id": string,"position": number,"product_id"?: string | null,"product_name": string,"quantity": number,"selections"?: NonNullable<Json>,"unit_price": number
                  }
                  Update: {
                    "category"?: string,"id"?: string,"image_info"?: Json | null,"image_path"?: string | null,"image_uploaded"?: boolean,"options_text"?: NonNullable<Json>,"order_id"?: string,"position"?: number,"product_id"?: string | null,"product_name"?: string,"quantity"?: number,"selections"?: NonNullable<Json>,"unit_price"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "address": string | null,"admin_note": string | null,"city": string | null,"created_at": string,"customer_email": string | null,"customer_name": string,"customer_phone": string,"delivery": string,"desired_date": string,"id": string,"notes": string | null,"paid_at": string | null,"payment_method": string,"payment_reference": string | null,"payment_status": string,"price_is_provisional": boolean,"reference": string,"status": string,"total": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"admin_note"?: string | null,"city"?: string | null,"created_at"?: string,"customer_email"?: string | null,"customer_name": string,"customer_phone": string,"delivery": string,"desired_date": string,"id"?: string,"notes"?: string | null,"paid_at"?: string | null,"payment_method": string,"payment_reference"?: string | null,"payment_status"?: string,"price_is_provisional"?: boolean,"reference": string,"status"?: string,"total": number,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string | null,"admin_note"?: string | null,"city"?: string | null,"created_at"?: string,"customer_email"?: string | null,"customer_name"?: string,"customer_phone"?: string,"delivery"?: string,"desired_date"?: string,"id"?: string,"notes"?: string | null,"paid_at"?: string | null,"payment_method"?: string,"payment_reference"?: string | null,"payment_status"?: string,"price_is_provisional"?: boolean,"reference"?: string,"status"?: string,"total"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"products": {
                  Row: {
                    "available": boolean,"base_price": number,"category": string,"created_at": string,"description": string,"details": (string)[],"featured": boolean,"fields": (string)[],"id": string,"illustration": string,"name": string,"occasions": (string)[],"photo_path": string | null,"price_is_provisional": boolean,"published": boolean,"short_description": string,"slug": string,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "available"?: boolean,"base_price": number,"category": string,"created_at"?: string,"description"?: string,"details"?: (string)[],"featured"?: boolean,"fields"?: (string)[],"id"?: string,"illustration"?: string,"name": string,"occasions"?: (string)[],"photo_path"?: string | null,"price_is_provisional"?: boolean,"published"?: boolean,"short_description"?: string,"slug": string,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "available"?: boolean,"base_price"?: number,"category"?: string,"created_at"?: string,"description"?: string,"details"?: (string)[],"featured"?: boolean,"fields"?: (string)[],"id"?: string,"illustration"?: string,"name"?: string,"occasions"?: (string)[],"photo_path"?: string | null,"price_is_provisional"?: boolean,"published"?: boolean,"short_description"?: string,"slug"?: string,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"rate_limit_hits": {
                  Row: {
                    "bucket": string,"created_at": string,"id": number,"key_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bucket": string,"created_at"?: string,"id"?: never,"key_hash": string
                  }
                  Update: {
                    "bucket"?: string,"created_at"?: string,"id"?: never,"key_hash"?: string
                  }
                  Relationships: [
                    
                  ]
                },"site_settings": {
                  Row: {
                    "address": string | null,"city": string | null,"contact_email": string | null,"contact_phone": string | null,"facebook_url": string | null,"id": number,"instagram_url": string | null,"opening_hours": string | null,"tiktok_url": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"city"?: string | null,"contact_email"?: string | null,"contact_phone"?: string | null,"facebook_url"?: string | null,"id"?: number,"instagram_url"?: string | null,"opening_hours"?: string | null,"tiktok_url"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string | null,"city"?: string | null,"contact_email"?: string | null,"contact_phone"?: string | null,"facebook_url"?: string | null,"id"?: number,"instagram_url"?: string | null,"opening_hours"?: string | null,"tiktok_url"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"testimonials": {
                  Row: {
                    "author": string,"created_at": string,"id": string,"occasion": string | null,"published": boolean,"quote": string,"rating": number | null,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author": string,"created_at"?: string,"id"?: string,"occasion"?: string | null,"published"?: boolean,"quote": string,"rating"?: number | null,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "author"?: string,"created_at"?: string,"id"?: string,"occasion"?: string | null,"published"?: boolean,"quote"?: string,"rating"?: number | null,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "consume_rate_limit":
{ Args: { "p_bucket": string,"p_key_hash": string,"p_max": number,"p_window_seconds": number }; Returns: boolean
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"place_order":
{ Args: { "p_items": Json,"p_order": Json }; Returns: string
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
