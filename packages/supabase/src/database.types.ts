/**
 * Elle yazılmış Supabase Database tipi. Üretimde `supabase gen types
 * typescript --project-id <id> > database.types.ts` komutu ile migration
 * dosyalarından otomatik üretilip bu dosyanın yerine konabilir. Şema,
 * supabase/migrations altındaki SQL dosyalarıyla senkron tutulmalıdır.
 */
export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_path: string | null;
          role: "user" | "admin";
          timezone: string;
          locale: string;
          default_currency: string;
          default_warranty_months: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & { id: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          icon: string | null;
          is_system: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["categories"]["Row"]> & { name: string; slug: string };
        Update: Partial<Database["public"]["Tables"]["categories"]["Row"]>;
        Relationships: [];
      };
      documents: {
        Row: {
          id: string;
          user_id: string;
          document_type: string;
          storage_bucket: string;
          storage_path: string;
          optimized_storage_path: string | null;
          thumbnail_storage_path: string | null;
          original_filename: string;
          mime_type: string;
          file_size: number;
          file_hash: string;
          width: number | null;
          height: number | null;
          page_count: number;
          merchant_name: string | null;
          invoice_number: string | null;
          document_date: string | null;
          purchase_date: string | null;
          total_amount: number | null;
          currency: string | null;
          raw_ocr_text: string | null;
          ocr_provider: string | null;
          ocr_status: string;
          ocr_attempt_count: number;
          ocr_error: string | null;
          line_items: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["documents"]["Row"]> & {
          user_id: string;
          document_type: string;
          storage_bucket: string;
          storage_path: string;
          original_filename: string;
          mime_type: string;
          file_size: number;
          file_hash: string;
        };
        Update: Partial<Database["public"]["Tables"]["documents"]["Row"]>;
        Relationships: [];
      };
      document_pages: {
        Row: {
          id: string;
          document_id: string;
          page_number: number;
          storage_path: string;
          width: number | null;
          height: number | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["document_pages"]["Row"]> & {
          document_id: string;
          page_number: number;
          storage_path: string;
        };
        Update: Partial<Database["public"]["Tables"]["document_pages"]["Row"]>;
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          user_id: string;
          product_name: string;
          brand: string | null;
          model: string | null;
          category_id: string | null;
          description: string | null;
          serial_number: string | null;
          imei: string | null;
          merchant_name: string | null;
          invoice_number: string | null;
          purchase_price: number | null;
          currency: string | null;
          purchase_date: string | null;
          warranty_start_date: string | null;
          warranty_end_date: string | null;
          warranty_months: number | null;
          warranty_type: string;
          status: string;
          notes: string | null;
          notifications_enabled: boolean;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["products"]["Row"]> & {
          user_id: string;
          product_name: string;
        };
        Update: Partial<Database["public"]["Tables"]["products"]["Row"]>;
        Relationships: [];
      };
      product_documents: {
        Row: {
          id: string;
          product_id: string;
          document_id: string;
          relationship_type: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["product_documents"]["Row"]> & {
          product_id: string;
          document_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["product_documents"]["Row"]>;
        Relationships: [];
      };
      ocr_extractions: {
        Row: {
          id: string;
          document_id: string;
          field_name: string;
          raw_value: string | null;
          normalized_value: string | null;
          confidence: number | null;
          source_page: number | null;
          source_coordinates: Json | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["ocr_extractions"]["Row"]> & {
          document_id: string;
          field_name: string;
        };
        Update: Partial<Database["public"]["Tables"]["ocr_extractions"]["Row"]>;
        Relationships: [];
      };
      reminders: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          reminder_type: string;
          scheduled_for: string;
          channel: string;
          status: string;
          sent_at: string | null;
          attempt_count: number;
          error_message: string | null;
          idempotency_key: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["reminders"]["Row"]> & {
          user_id: string;
          product_id: string;
          reminder_type: string;
          scheduled_for: string;
          channel: string;
          idempotency_key: string;
        };
        Update: Partial<Database["public"]["Tables"]["reminders"]["Row"]>;
        Relationships: [];
      };
      notification_preferences: {
        Row: {
          id: string;
          user_id: string;
          email_enabled: boolean;
          web_push_enabled: boolean;
          mobile_push_enabled: boolean;
          reminder_days: number[];
          timezone: string;
          quiet_hours_start: string | null;
          quiet_hours_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["notification_preferences"]["Row"]> & {
          user_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["notification_preferences"]["Row"]>;
        Relationships: [];
      };
      device_tokens: {
        Row: {
          id: string;
          user_id: string;
          device_id: string;
          platform: string;
          push_provider: string;
          push_token: string;
          app_version: string | null;
          is_active: boolean;
          last_seen_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["device_tokens"]["Row"]> & {
          user_id: string;
          device_id: string;
          platform: string;
          push_provider: string;
          push_token: string;
        };
        Update: Partial<Database["public"]["Tables"]["device_tokens"]["Row"]>;
        Relationships: [];
      };
      service_records: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          service_name: string;
          service_date: string;
          description: string | null;
          cost: number | null;
          currency: string | null;
          status: string;
          document_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["service_records"]["Row"]> & {
          user_id: string;
          product_id: string;
          service_name: string;
          service_date: string;
        };
        Update: Partial<Database["public"]["Tables"]["service_records"]["Row"]>;
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          user_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          metadata: Json | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["audit_logs"]["Row"]> & {
          action: string;
          entity_type: string;
        };
        Update: Partial<Database["public"]["Tables"]["audit_logs"]["Row"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_dashboard_summary: {
        Args: Record<string, never>;
        Returns: Json;
      };
      get_admin_stats: {
        Args: Record<string, never>;
        Returns: Json;
      };
    };
    Enums: Record<string, never>;
  };
}
