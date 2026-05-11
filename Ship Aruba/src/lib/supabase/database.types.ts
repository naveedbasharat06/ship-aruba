export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string
          company_name: string
          contact_name: string
          email: string
          account_number: string
          suite_number: string
          created_at: string
        }
        Insert: {
          id: string
          company_name: string
          contact_name: string
          email: string
          account_number: string
          suite_number: string
          created_at?: string
        }
        Update: {
          id?: string
          company_name?: string
          contact_name?: string
          email?: string
          account_number?: string
          suite_number?: string
          created_at?: string
        }
        Relationships: []
      }
      packages: {
        Row: {
          id: string
          client_id: string
          tracking_number: string
          description: string
          contents: string
          width: number
          height: number
          length: number
          weight: number
          weight_unit: string
          current_location: string
          status: string
          ship_request_id: string | null
          received_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          client_id: string
          tracking_number: string
          description: string
          contents: string
          width: number
          height: number
          length: number
          weight: number
          weight_unit: string
          current_location: string
          status: string
          ship_request_id?: string | null
          received_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          tracking_number?: string
          description?: string
          contents?: string
          width?: number
          height?: number
          length?: number
          weight?: number
          weight_unit?: string
          current_location?: string
          status?: string
          ship_request_id?: string | null
          received_at?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      invoices: {
        Row: {
          id: string
          package_id: string
          file_name: string | null
          file_path: string | null
          uploaded_at: string | null
          review_status: string
          admin_notes: string | null
          reviewed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          package_id: string
          file_name?: string | null
          file_path?: string | null
          uploaded_at?: string | null
          review_status: string
          admin_notes?: string | null
          reviewed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          package_id?: string
          file_name?: string | null
          file_path?: string | null
          uploaded_at?: string | null
          review_status?: string
          admin_notes?: string | null
          reviewed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      ship_requests: {
        Row: {
          id: string
          client_id: string
          processing_status: string
          submitted_at: string
          processed_at: string | null
          shipped_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          client_id: string
          processing_status: string
          submitted_at?: string
          processed_at?: string | null
          shipped_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          client_id?: string
          processing_status?: string
          submitted_at?: string
          processed_at?: string | null
          shipped_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      ship_request_packages: {
        Row: {
          ship_request_id: string
          package_id: string
          created_at: string
        }
        Insert: {
          ship_request_id: string
          package_id: string
          created_at?: string
        }
        Update: {
          ship_request_id?: string
          package_id?: string
          created_at?: string
        }
        Relationships: []
      }
      package_status_history: {
        Row: {
          id: string
          package_id: string
          old_status: string | null
          new_status: string
          changed_by_role: string
          note: string | null
          created_at: string
        }
        Insert: {
          id: string
          package_id: string
          old_status?: string | null
          new_status: string
          changed_by_role: string
          note?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          package_id?: string
          old_status?: string | null
          new_status?: string
          changed_by_role?: string
          note?: string | null
          created_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          id: string
          full_name: string
          email: string
          company: string | null
          message: string
          created_at: string
        }
        Insert: {
          id?: string
          full_name: string
          email: string
          company?: string | null
          message: string
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          email?: string
          company?: string | null
          message?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
