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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      absence_requests: {
        Row: {
          class_id: string | null
          created_at: string | null
          id: string
          makeup_session_id: string | null
          reason: string | null
          session_date: string
          status: string | null
          student_id: string
          updated_at: string | null
        }
        Insert: {
          class_id?: string | null
          created_at?: string | null
          id?: string
          makeup_session_id?: string | null
          reason?: string | null
          session_date: string
          status?: string | null
          student_id: string
          updated_at?: string | null
        }
        Update: {
          class_id?: string | null
          created_at?: string | null
          id?: string
          makeup_session_id?: string | null
          reason?: string | null
          session_date?: string
          status?: string | null
          student_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "absence_requests_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "absence_requests_makeup_session_id_fkey"
            columns: ["makeup_session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          booking_id: string | null
          check_in_time: string | null
          class_id: string | null
          created_at: string
          id: string
          marked_by: string | null
          notes: string | null
          session_date: string
          session_id: string | null
          status: string
          student_id: string
          updated_at: string
        }
        Insert: {
          booking_id?: string | null
          check_in_time?: string | null
          class_id?: string | null
          created_at?: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          session_date: string
          session_id?: string | null
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          check_in_time?: string | null
          class_id?: string | null
          created_at?: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          session_date?: string
          session_id?: string | null
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      badges: {
        Row: {
          badge_type: string
          bonus_xp: number
          code: string
          created_at: string | null
          description: string | null
          description_vi: string | null
          icon_url: string | null
          id: string
          is_active: boolean
          req_type: string
          req_value: number
          target_role: string
          title: string
          title_vi: string
          updated_at: string | null
        }
        Insert: {
          badge_type?: string
          bonus_xp?: number
          code: string
          created_at?: string | null
          description?: string | null
          description_vi?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean
          req_type?: string
          req_value?: number
          target_role?: string
          title: string
          title_vi: string
          updated_at?: string | null
        }
        Update: {
          badge_type?: string
          bonus_xp?: number
          code?: string
          created_at?: string | null
          description?: string | null
          description_vi?: string | null
          icon_url?: string | null
          id?: string
          is_active?: boolean
          req_type?: string
          req_value?: number
          target_role?: string
          title?: string
          title_vi?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      blog_categories: {
        Row: {
          created_at: string
          id: string
          label: string
          value: string
        }
        Insert: {
          created_at?: string
          id?: string
          label: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          value?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_id: string | null
          category: string | null
          content: string | null
          content_vi: string | null
          created_at: string
          excerpt: string | null
          excerpt_vi: string | null
          id: string
          is_published: boolean | null
          published_at: string | null
          slug: string
          tags: Json | null
          thumbnail_url: string | null
          title: string
          title_vi: string
          updated_at: string
          view_count: number | null
        }
        Insert: {
          author_id?: string | null
          category?: string | null
          content?: string | null
          content_vi?: string | null
          created_at?: string
          excerpt?: string | null
          excerpt_vi?: string | null
          id?: string
          is_published?: boolean | null
          published_at?: string | null
          slug: string
          tags?: Json | null
          thumbnail_url?: string | null
          title: string
          title_vi: string
          updated_at?: string
          view_count?: number | null
        }
        Update: {
          author_id?: string | null
          category?: string | null
          content?: string | null
          content_vi?: string | null
          created_at?: string
          excerpt?: string | null
          excerpt_vi?: string | null
          id?: string
          is_published?: boolean | null
          published_at?: string | null
          slug?: string
          tags?: Json | null
          thumbnail_url?: string | null
          title?: string
          title_vi?: string
          updated_at?: string
          view_count?: number | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          booking_date: string
          booking_time: string
          created_at: string
          duration_minutes: number
          id: string
          notes: string | null
          status: string
          teacher_id: string | null
          teacher_name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          booking_date: string
          booking_time: string
          created_at?: string
          duration_minutes?: number
          id?: string
          notes?: string | null
          status?: string
          teacher_id?: string | null
          teacher_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          booking_date?: string
          booking_time?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          notes?: string | null
          status?: string
          teacher_id?: string | null
          teacher_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bug_reports: {
        Row: {
          admin_notes: string | null
          category: string
          created_at: string
          description: string
          id: string
          priority: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          category?: string
          created_at?: string
          description: string
          id?: string
          priority?: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          category?: string
          created_at?: string
          description?: string
          id?: string
          priority?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          all_day: boolean | null
          color: string | null
          created_at: string
          description: string | null
          end_time: string
          event_type: string
          id: string
          meet_link: string | null
          reference_id: string | null
          reference_type: string | null
          start_time: string
          title: string
          user_id: string
        }
        Insert: {
          all_day?: boolean | null
          color?: string | null
          created_at?: string
          description?: string | null
          end_time: string
          event_type: string
          id?: string
          meet_link?: string | null
          reference_id?: string | null
          reference_type?: string | null
          start_time: string
          title: string
          user_id: string
        }
        Update: {
          all_day?: boolean | null
          color?: string | null
          created_at?: string
          description?: string | null
          end_time?: string
          event_type?: string
          id?: string
          meet_link?: string | null
          reference_id?: string | null
          reference_type?: string | null
          start_time?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      class_assignment_submissions: {
        Row: {
          assignment_id: string
          attachments: Json | null
          content: string | null
          feedback: string | null
          file_url: string | null
          graded_at: string | null
          graded_by: string | null
          id: string
          link_url: string | null
          returned_at: string | null
          rubric_scores: Json | null
          score: number | null
          status: string
          student_id: string
          submitted_at: string
          updated_at: string
        }
        Insert: {
          assignment_id: string
          attachments?: Json | null
          content?: string | null
          feedback?: string | null
          file_url?: string | null
          graded_at?: string | null
          graded_by?: string | null
          id?: string
          link_url?: string | null
          returned_at?: string | null
          rubric_scores?: Json | null
          score?: number | null
          status?: string
          student_id: string
          submitted_at?: string
          updated_at?: string
        }
        Update: {
          assignment_id?: string
          attachments?: Json | null
          content?: string | null
          feedback?: string | null
          file_url?: string | null
          graded_at?: string | null
          graded_by?: string | null
          id?: string
          link_url?: string | null
          returned_at?: string | null
          rubric_scores?: Json | null
          score?: number | null
          status?: string
          student_id?: string
          submitted_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      class_assignments: {
        Row: {
          assigned_to: Json | null
          attachments: Json | null
          class_id: string
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          exercise_id: string | null
          file_url: string | null
          id: string
          instructions: string | null
          kind: string | null
          lesson_id: string | null
          link_url: string | null
          max_attempts: number | null
          order_index: number | null
          points: number | null
          rubric: Json | null
          start_at: string | null
          title: string
          topic_id: string | null
          updated_at: string
        }
        Insert: {
          assigned_to?: Json | null
          attachments?: Json | null
          class_id: string
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          exercise_id?: string | null
          file_url?: string | null
          id?: string
          instructions?: string | null
          kind?: string | null
          lesson_id?: string | null
          link_url?: string | null
          max_attempts?: number | null
          order_index?: number | null
          points?: number | null
          rubric?: Json | null
          start_at?: string | null
          title: string
          topic_id?: string | null
          updated_at?: string
        }
        Update: {
          assigned_to?: Json | null
          attachments?: Json | null
          class_id?: string
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          exercise_id?: string | null
          file_url?: string | null
          id?: string
          instructions?: string | null
          kind?: string | null
          lesson_id?: string | null
          link_url?: string | null
          max_attempts?: number | null
          order_index?: number | null
          points?: number | null
          rubric?: Json | null
          start_at?: string | null
          title?: string
          topic_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_assignments_topic_fk"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "class_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      class_email_settings: {
        Row: {
          class_id: string
          created_at: string | null
          email_body_template: string | null
          email_subject_template: string | null
          enable_student_emails: boolean | null
          enable_teacher_emails: boolean | null
          id: string
          lead_time_hours: number | null
          updated_at: string | null
        }
        Insert: {
          class_id: string
          created_at?: string | null
          email_body_template?: string | null
          email_subject_template?: string | null
          enable_student_emails?: boolean | null
          enable_teacher_emails?: boolean | null
          id?: string
          lead_time_hours?: number | null
          updated_at?: string | null
        }
        Update: {
          class_id?: string
          created_at?: string | null
          email_body_template?: string | null
          email_subject_template?: string | null
          enable_student_emails?: boolean | null
          enable_teacher_emails?: boolean | null
          id?: string
          lead_time_hours?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "class_email_settings_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: true
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_materials: {
        Row: {
          attachments: Json
          class_id: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          order_index: number
          title: string
          topic_id: string | null
          updated_at: string
        }
        Insert: {
          attachments?: Json
          class_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          order_index?: number
          title: string
          topic_id?: string | null
          updated_at?: string
        }
        Update: {
          attachments?: Json
          class_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          order_index?: number
          title?: string
          topic_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_materials_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_materials_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "class_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      class_messages: {
        Row: {
          attachments: Json | null
          class_id: string
          created_at: string | null
          id: string
          is_deleted: boolean
          is_edited: boolean
          message_text: string
          reactions: Json | null
          reply_to_id: string | null
          sender_id: string
          updated_at: string | null
        }
        Insert: {
          attachments?: Json | null
          class_id: string
          created_at?: string | null
          id?: string
          is_deleted?: boolean
          is_edited?: boolean
          message_text: string
          reactions?: Json | null
          reply_to_id?: string | null
          sender_id: string
          updated_at?: string | null
        }
        Update: {
          attachments?: Json | null
          class_id?: string
          created_at?: string | null
          id?: string
          is_deleted?: boolean
          is_edited?: boolean
          message_text?: string
          reactions?: Json | null
          reply_to_id?: string | null
          sender_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "class_messages_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "class_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      class_sessions: {
        Row: {
          class_id: string
          created_at: string
          created_by: string | null
          end_time: string | null
          id: string
          is_makeup: boolean | null
          location: string | null
          meet_link: string | null
          notes: string | null
          order_index: number | null
          record_url: string | null
          session_date: string
          start_time: string
          status: string
          topic: string | null
          topic_group: string | null
          updated_at: string
          week_number: number | null
          xp_reward: number | null
        }
        Insert: {
          class_id: string
          created_at?: string
          created_by?: string | null
          end_time?: string | null
          id?: string
          is_makeup?: boolean | null
          location?: string | null
          meet_link?: string | null
          notes?: string | null
          order_index?: number | null
          record_url?: string | null
          session_date: string
          start_time: string
          status?: string
          topic?: string | null
          topic_group?: string | null
          updated_at?: string
          week_number?: number | null
          xp_reward?: number | null
        }
        Update: {
          class_id?: string
          created_at?: string
          created_by?: string | null
          end_time?: string | null
          id?: string
          is_makeup?: boolean | null
          location?: string | null
          meet_link?: string | null
          notes?: string | null
          order_index?: number | null
          record_url?: string | null
          session_date?: string
          start_time?: string
          status?: string
          topic?: string | null
          topic_group?: string | null
          updated_at?: string
          week_number?: number | null
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "class_sessions_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_stream_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          parent_id: string | null
          post_id: string
          updated_at: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          parent_id?: string | null
          post_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          parent_id?: string | null
          post_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_stream_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "class_stream_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_stream_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "class_stream_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      class_stream_posts: {
        Row: {
          assignment_id: string | null
          attachments: Json
          author_id: string
          body: string | null
          class_id: string
          created_at: string
          id: string
          kind: string
          material_id: string | null
          pinned: boolean
          title: string | null
          updated_at: string
        }
        Insert: {
          assignment_id?: string | null
          attachments?: Json
          author_id: string
          body?: string | null
          class_id: string
          created_at?: string
          id?: string
          kind?: string
          material_id?: string | null
          pinned?: boolean
          title?: string | null
          updated_at?: string
        }
        Update: {
          assignment_id?: string | null
          attachments?: Json
          author_id?: string
          body?: string | null
          class_id?: string
          created_at?: string
          id?: string
          kind?: string
          material_id?: string | null
          pinned?: boolean
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_stream_posts_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "class_assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_stream_posts_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_stream_posts_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "class_materials"
            referencedColumns: ["id"]
          },
        ]
      }
      class_stream_reactions: {
        Row: {
          comment_id: string | null
          created_at: string
          emoji: string
          id: string
          post_id: string | null
          user_id: string
        }
        Insert: {
          comment_id?: string | null
          created_at?: string
          emoji?: string
          id?: string
          post_id?: string | null
          user_id: string
        }
        Update: {
          comment_id?: string | null
          created_at?: string
          emoji?: string
          id?: string
          post_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_stream_reactions_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "class_stream_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "class_stream_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "class_stream_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      class_students: {
        Row: {
          class_id: string
          enrolled_at: string
          evaluated_at: string | null
          evaluated_by: string | null
          evaluation_comment: string | null
          evaluation_grade: string | null
          evaluation_result: string | null
          id: string
          status: string
          student_id: string
        }
        Insert: {
          class_id: string
          enrolled_at?: string
          evaluated_at?: string | null
          evaluated_by?: string | null
          evaluation_comment?: string | null
          evaluation_grade?: string | null
          evaluation_result?: string | null
          id?: string
          status?: string
          student_id: string
        }
        Update: {
          class_id?: string
          enrolled_at?: string
          evaluated_at?: string | null
          evaluated_by?: string | null
          evaluation_comment?: string | null
          evaluation_grade?: string | null
          evaluation_result?: string | null
          id?: string
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_teachers: {
        Row: {
          class_id: string
          created_at: string | null
          id: string
          teacher_id: string
        }
        Insert: {
          class_id: string
          created_at?: string | null
          id?: string
          teacher_id: string
        }
        Update: {
          class_id?: string
          created_at?: string | null
          id?: string
          teacher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_teachers_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_topics: {
        Row: {
          class_id: string
          created_at: string
          id: string
          name: string
          order_index: number
          updated_at: string
        }
        Insert: {
          class_id: string
          created_at?: string
          id?: string
          name: string
          order_index?: number
          updated_at?: string
        }
        Update: {
          class_id?: string
          created_at?: string
          id?: string
          name?: string
          order_index?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_topics_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          banner_url: string | null
          color: string | null
          course_id: string | null
          cover_image_url: string | null
          created_at: string
          custom_fields: Json
          description: string | null
          description_vi: string | null
          end_date: string | null
          id: string
          is_active: boolean | null
          join_code: string | null
          max_students: number | null
          name: string
          name_vi: string
          rejection_reason: string | null
          schedule: Json | null
          slug: string | null
          start_date: string | null
          teacher_id: string
          total_sessions: number | null
          updated_at: string
        }
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          banner_url?: string | null
          color?: string | null
          course_id?: string | null
          cover_image_url?: string | null
          created_at?: string
          custom_fields?: Json
          description?: string | null
          description_vi?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          join_code?: string | null
          max_students?: number | null
          name: string
          name_vi: string
          rejection_reason?: string | null
          schedule?: Json | null
          slug?: string | null
          start_date?: string | null
          teacher_id: string
          total_sessions?: number | null
          updated_at?: string
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          banner_url?: string | null
          color?: string | null
          course_id?: string | null
          cover_image_url?: string | null
          created_at?: string
          custom_fields?: Json
          description?: string | null
          description_vi?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          join_code?: string | null
          max_students?: number | null
          name?: string
          name_vi?: string
          rejection_reason?: string | null
          schedule?: Json | null
          slug?: string | null
          start_date?: string | null
          teacher_id?: string
          total_sessions?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "classes_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      completed_lessons: {
        Row: {
          completed_at: string | null
          id: string
          lesson_id: string
          score: number | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          id?: string
          lesson_id: string
          score?: number | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          lesson_id?: string
          score?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "completed_lessons_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_form_fields: {
        Row: {
          created_at: string
          field_type: string
          id: string
          is_active: boolean | null
          is_required: boolean | null
          label: string
          label_vi: string
          options: Json | null
          order_index: number | null
          placeholder: string | null
          placeholder_vi: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          field_type?: string
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          label: string
          label_vi: string
          options?: Json | null
          order_index?: number | null
          placeholder?: string | null
          placeholder_vi?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          field_type?: string
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          label?: string
          label_vi?: string
          options?: Json | null
          order_index?: number | null
          placeholder?: string | null
          placeholder_vi?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          admin_notes: string | null
          created_at: string
          data: Json
          id: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          data?: Json
          id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          data?: Json
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      course_levels: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          description_vi: string | null
          id: string
          is_active: boolean
          label: string
          label_vi: string
          order_index: number
          updated_at: string
          value: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          description_vi?: string | null
          id?: string
          is_active?: boolean
          label: string
          label_vi: string
          order_index?: number
          updated_at?: string
          value: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          description_vi?: string | null
          id?: string
          is_active?: boolean
          label?: string
          label_vi?: string
          order_index?: number
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      course_teachers: {
        Row: {
          course_id: string
          created_at: string
          id: string
          order_index: number | null
          role: string | null
          role_vi: string | null
          teacher_id: string
        }
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          order_index?: number | null
          role?: string | null
          role_vi?: string | null
          teacher_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          order_index?: number | null
          role?: string | null
          role_vi?: string | null
          teacher_id?: string
        }
        Relationships: []
      }
      courses: {
        Row: {
          certificate_image_url: string | null
          created_at: string
          custom_fields: Json
          description: string | null
          description_vi: string | null
          duration_weeks: number | null
          enrolled_count: number
          enrollment_capacity: number | null
          enrollment_status: string
          faq: Json
          features: Json | null
          gallery_urls: Json
          highlights: Json
          homepage_order: number
          id: string
          intro_video_url: string | null
          is_featured: boolean
          is_published: boolean | null
          language: string
          level: string
          location: string | null
          location_vi: string | null
          long_description: string | null
          long_description_vi: string | null
          original_price: number | null
          outcomes: Json
          price: number
          requirements: Json
          schedule_text: string | null
          schedule_text_vi: string | null
          section_visibility: Json
          show_on_homepage: boolean
          slug: string | null
          start_date: string | null
          subtitle: string | null
          subtitle_vi: string | null
          testimonials: Json
          thumbnail_url: string | null
          timeline: Json
          title: string
          title_vi: string
          updated_at: string
        }
        Insert: {
          certificate_image_url?: string | null
          created_at?: string
          custom_fields?: Json
          description?: string | null
          description_vi?: string | null
          duration_weeks?: number | null
          enrolled_count?: number
          enrollment_capacity?: number | null
          enrollment_status?: string
          faq?: Json
          features?: Json | null
          gallery_urls?: Json
          highlights?: Json
          homepage_order?: number
          id?: string
          intro_video_url?: string | null
          is_featured?: boolean
          is_published?: boolean | null
          language?: string
          level?: string
          location?: string | null
          location_vi?: string | null
          long_description?: string | null
          long_description_vi?: string | null
          original_price?: number | null
          outcomes?: Json
          price?: number
          requirements?: Json
          schedule_text?: string | null
          schedule_text_vi?: string | null
          section_visibility?: Json
          show_on_homepage?: boolean
          slug?: string | null
          start_date?: string | null
          subtitle?: string | null
          subtitle_vi?: string | null
          testimonials?: Json
          thumbnail_url?: string | null
          timeline?: Json
          title: string
          title_vi: string
          updated_at?: string
        }
        Update: {
          certificate_image_url?: string | null
          created_at?: string
          custom_fields?: Json
          description?: string | null
          description_vi?: string | null
          duration_weeks?: number | null
          enrolled_count?: number
          enrollment_capacity?: number | null
          enrollment_status?: string
          faq?: Json
          features?: Json | null
          gallery_urls?: Json
          highlights?: Json
          homepage_order?: number
          id?: string
          intro_video_url?: string | null
          is_featured?: boolean
          is_published?: boolean | null
          language?: string
          level?: string
          location?: string | null
          location_vi?: string | null
          long_description?: string | null
          long_description_vi?: string | null
          original_price?: number | null
          outcomes?: Json
          price?: number
          requirements?: Json
          schedule_text?: string | null
          schedule_text_vi?: string | null
          section_visibility?: Json
          show_on_homepage?: boolean
          slug?: string | null
          start_date?: string | null
          subtitle?: string | null
          subtitle_vi?: string | null
          testimonials?: Json
          thumbnail_url?: string | null
          timeline?: Json
          title?: string
          title_vi?: string
          updated_at?: string
        }
        Relationships: []
      }
      daily_checkins: {
        Row: {
          checkin_date: string | null
          created_at: string | null
          id: string
          streak: number | null
          user_id: string
          xp_earned: number | null
        }
        Insert: {
          checkin_date?: string | null
          created_at?: string | null
          id?: string
          streak?: number | null
          user_id: string
          xp_earned?: number | null
        }
        Update: {
          checkin_date?: string | null
          created_at?: string | null
          id?: string
          streak?: number | null
          user_id?: string
          xp_earned?: number | null
        }
        Relationships: []
      }
      edu_game_accounts: {
        Row: {
          created_at: string
          device_id: string | null
          game_progress_reset_at: string | null
          game_username: string
          id: string
          link_code: string
          linked_at: string | null
          plan: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          device_id?: string | null
          game_progress_reset_at?: string | null
          game_username: string
          id?: string
          link_code?: string
          linked_at?: string | null
          plan?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_id?: string | null
          game_progress_reset_at?: string | null
          game_username?: string
          id?: string
          link_code?: string
          linked_at?: string | null
          plan?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      event_form_fields: {
        Row: {
          created_at: string
          event_id: string
          field_type: string
          id: string
          is_active: boolean | null
          is_required: boolean | null
          label: string
          label_vi: string
          options: Json | null
          order_index: number | null
          placeholder: string | null
          placeholder_vi: string | null
        }
        Insert: {
          created_at?: string
          event_id: string
          field_type?: string
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          label: string
          label_vi: string
          options?: Json | null
          order_index?: number | null
          placeholder?: string | null
          placeholder_vi?: string | null
        }
        Update: {
          created_at?: string
          event_id?: string
          field_type?: string
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          label?: string
          label_vi?: string
          options?: Json | null
          order_index?: number | null
          placeholder?: string | null
          placeholder_vi?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_form_fields_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          created_at: string
          data: Json
          event_id: string
          id: string
          notes: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          data?: Json
          event_id: string
          id?: string
          notes?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          data?: Json
          event_id?: string
          id?: string
          notes?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          agenda: Json
          content_html: string | null
          content_html_vi: string | null
          created_at: string
          created_by: string | null
          description: string | null
          description_vi: string | null
          end_time: string | null
          event_date: string
          faq: Json
          gallery_urls: Json | null
          highlights: Json
          id: string
          is_online: boolean | null
          is_published: boolean | null
          layout_style: string | null
          location: string | null
          location_vi: string | null
          max_participants: number | null
          meet_link: string | null
          order_index: number
          price: number | null
          price_note: string | null
          register_button_label: string | null
          section_visibility: Json
          slug: string | null
          speakers: Json
          sponsors: Json
          start_time: string
          thumbnail_url: string | null
          title: string
          title_vi: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          agenda?: Json
          content_html?: string | null
          content_html_vi?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          description_vi?: string | null
          end_time?: string | null
          event_date: string
          faq?: Json
          gallery_urls?: Json | null
          highlights?: Json
          id?: string
          is_online?: boolean | null
          is_published?: boolean | null
          layout_style?: string | null
          location?: string | null
          location_vi?: string | null
          max_participants?: number | null
          meet_link?: string | null
          order_index?: number
          price?: number | null
          price_note?: string | null
          register_button_label?: string | null
          section_visibility?: Json
          slug?: string | null
          speakers?: Json
          sponsors?: Json
          start_time: string
          thumbnail_url?: string | null
          title: string
          title_vi: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          agenda?: Json
          content_html?: string | null
          content_html_vi?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          description_vi?: string | null
          end_time?: string | null
          event_date?: string
          faq?: Json
          gallery_urls?: Json | null
          highlights?: Json
          id?: string
          is_online?: boolean | null
          is_published?: boolean | null
          layout_style?: string | null
          location?: string | null
          location_vi?: string | null
          max_participants?: number | null
          meet_link?: string | null
          order_index?: number
          price?: number | null
          price_note?: string | null
          register_button_label?: string | null
          section_visibility?: Json
          slug?: string | null
          speakers?: Json
          sponsors?: Json
          start_time?: string
          thumbnail_url?: string | null
          title?: string
          title_vi?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      exam_attempts: {
        Row: {
          answers: Json
          attachment_name: string | null
          attachment_url: string | null
          created_at: string
          exam_id: string
          graded_at: string | null
          id: string
          metadata: Json | null
          proctoring_logs: Json | null
          raw_score: number | null
          raw_total: number | null
          review_status: string
          reviewed_at: string | null
          score: number | null
          speaking_recordings: Json | null
          started_at: string
          status: string
          student_comment: string | null
          student_id: string
          submitted_at: string | null
          teacher_feedback: string | null
          time_spent_seconds: number
          total: number | null
          updated_at: string
          video_url: string | null
          violations: number
        }
        Insert: {
          answers?: Json
          attachment_name?: string | null
          attachment_url?: string | null
          created_at?: string
          exam_id: string
          graded_at?: string | null
          id?: string
          metadata?: Json | null
          proctoring_logs?: Json | null
          raw_score?: number | null
          raw_total?: number | null
          review_status?: string
          reviewed_at?: string | null
          score?: number | null
          speaking_recordings?: Json | null
          started_at?: string
          status?: string
          student_comment?: string | null
          student_id: string
          submitted_at?: string | null
          teacher_feedback?: string | null
          time_spent_seconds?: number
          total?: number | null
          updated_at?: string
          video_url?: string | null
          violations?: number
        }
        Update: {
          answers?: Json
          attachment_name?: string | null
          attachment_url?: string | null
          created_at?: string
          exam_id?: string
          graded_at?: string | null
          id?: string
          metadata?: Json | null
          proctoring_logs?: Json | null
          raw_score?: number | null
          raw_total?: number | null
          review_status?: string
          reviewed_at?: string | null
          score?: number | null
          speaking_recordings?: Json | null
          started_at?: string
          status?: string
          student_comment?: string | null
          student_id?: string
          submitted_at?: string | null
          teacher_feedback?: string | null
          time_spent_seconds?: number
          total?: number | null
          updated_at?: string
          video_url?: string | null
          violations?: number
        }
        Relationships: [
          {
            foreignKeyName: "exam_attempts_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_registrations: {
        Row: {
          created_at: string
          exam_id: string
          id: string
          score: number | null
          status: string
          student_id: string
        }
        Insert: {
          created_at?: string
          exam_id: string
          id?: string
          score?: number | null
          status?: string
          student_id: string
        }
        Update: {
          created_at?: string
          exam_id?: string
          id?: string
          score?: number | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_registrations_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
        ]
      }
      exams: {
        Row: {
          ai_proctoring: boolean
          allowed_class_ids: string[] | null
          anti_cheat: boolean
          anti_cheat_deduct_per_violation: number
          anti_cheat_max_violations: number
          anti_cheat_penalty: string
          class_id: string | null
          created_at: string
          description: string | null
          description_vi: string | null
          duration_minutes: number | null
          end_time: string | null
          ends_at: string | null
          exam_category: string
          exam_date: string
          exam_type: string
          id: string
          instructions: string | null
          is_public: boolean | null
          is_published: boolean | null
          level: string | null
          location: string | null
          lock_after_end: boolean
          max_attempts: number
          max_score: number | null
          meet_link: string | null
          passing_score: number | null
          proctoring_config: Json | null
          questions: Json
          score_mode: string | null
          score_rounding: string | null
          show_answers_after: boolean
          shuffle_questions: boolean
          start_time: string
          starts_at: string | null
          teacher_id: string
          thumbnail_url: string | null
          timer_mode: string
          title: string
          title_vi: string
          updated_at: string
          video_url: string | null
          xp_reward: number | null
        }
        Insert: {
          ai_proctoring?: boolean
          allowed_class_ids?: string[] | null
          anti_cheat?: boolean
          anti_cheat_deduct_per_violation?: number
          anti_cheat_max_violations?: number
          anti_cheat_penalty?: string
          class_id?: string | null
          created_at?: string
          description?: string | null
          description_vi?: string | null
          duration_minutes?: number | null
          end_time?: string | null
          ends_at?: string | null
          exam_category?: string
          exam_date: string
          exam_type?: string
          id?: string
          instructions?: string | null
          is_public?: boolean | null
          is_published?: boolean | null
          level?: string | null
          location?: string | null
          lock_after_end?: boolean
          max_attempts?: number
          max_score?: number | null
          meet_link?: string | null
          passing_score?: number | null
          proctoring_config?: Json | null
          questions?: Json
          score_mode?: string | null
          score_rounding?: string | null
          show_answers_after?: boolean
          shuffle_questions?: boolean
          start_time: string
          starts_at?: string | null
          teacher_id: string
          thumbnail_url?: string | null
          timer_mode?: string
          title: string
          title_vi: string
          updated_at?: string
          video_url?: string | null
          xp_reward?: number | null
        }
        Update: {
          ai_proctoring?: boolean
          allowed_class_ids?: string[] | null
          anti_cheat?: boolean
          anti_cheat_deduct_per_violation?: number
          anti_cheat_max_violations?: number
          anti_cheat_penalty?: string
          class_id?: string | null
          created_at?: string
          description?: string | null
          description_vi?: string | null
          duration_minutes?: number | null
          end_time?: string | null
          ends_at?: string | null
          exam_category?: string
          exam_date?: string
          exam_type?: string
          id?: string
          instructions?: string | null
          is_public?: boolean | null
          is_published?: boolean | null
          level?: string | null
          location?: string | null
          lock_after_end?: boolean
          max_attempts?: number
          max_score?: number | null
          meet_link?: string | null
          passing_score?: number | null
          proctoring_config?: Json | null
          questions?: Json
          score_mode?: string | null
          score_rounding?: string | null
          show_answers_after?: boolean
          shuffle_questions?: boolean
          start_time?: string
          starts_at?: string | null
          teacher_id?: string
          thumbnail_url?: string | null
          timer_mode?: string
          title?: string
          title_vi?: string
          updated_at?: string
          video_url?: string | null
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "exams_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          audio_url: string | null
          content: Json | null
          correct_answers: Json | null
          created_at: string | null
          exercise_type: string
          explanation: Json | null
          id: string
          instructions: string | null
          instructions_vi: string | null
          lesson_id: string
          order_index: number | null
          requires_grading: boolean | null
          title: string
          title_vi: string
          updated_at: string | null
          xp_reward: number | null
        }
        Insert: {
          audio_url?: string | null
          content?: Json | null
          correct_answers?: Json | null
          created_at?: string | null
          exercise_type: string
          explanation?: Json | null
          id?: string
          instructions?: string | null
          instructions_vi?: string | null
          lesson_id: string
          order_index?: number | null
          requires_grading?: boolean | null
          title: string
          title_vi: string
          updated_at?: string | null
          xp_reward?: number | null
        }
        Update: {
          audio_url?: string | null
          content?: Json | null
          correct_answers?: Json | null
          created_at?: string | null
          exercise_type?: string
          explanation?: Json | null
          id?: string
          instructions?: string | null
          instructions_vi?: string | null
          lesson_id?: string
          order_index?: number | null
          requires_grading?: boolean | null
          title?: string
          title_vi?: string
          updated_at?: string | null
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "exercises_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          is_active: boolean | null
          order_index: number | null
          question: string
          updated_at: string
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          order_index?: number | null
          question: string
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          order_index?: number | null
          question?: string
          updated_at?: string
        }
        Relationships: []
      }
      leave_requests: {
        Row: {
          created_at: string
          end_date: string
          id: string
          reason: string
          request_type: string
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_notes: string | null
          start_date: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          reason: string
          request_type?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          start_date: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          reason?: string
          request_type?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          start_date?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lesson_materials: {
        Row: {
          class_id: string | null
          created_at: string
          description: string | null
          file_size: number | null
          file_type: string
          file_url: string
          id: string
          is_published: boolean
          lesson_id: string | null
          order_index: number
          session_id: string | null
          teacher_id: string
          title: string
          updated_at: string
          week_number: number | null
        }
        Insert: {
          class_id?: string | null
          created_at?: string
          description?: string | null
          file_size?: number | null
          file_type?: string
          file_url: string
          id?: string
          is_published?: boolean
          lesson_id?: string | null
          order_index?: number
          session_id?: string | null
          teacher_id: string
          title: string
          updated_at?: string
          week_number?: number | null
        }
        Update: {
          class_id?: string | null
          created_at?: string
          description?: string | null
          file_size?: number | null
          file_type?: string
          file_url?: string
          id?: string
          is_published?: boolean
          lesson_id?: string | null
          order_index?: number
          session_id?: string | null
          teacher_id?: string
          title?: string
          updated_at?: string
          week_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lesson_materials_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_materials_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_materials_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          category: string | null
          class_id: string | null
          content: Json | null
          content_html: string | null
          course_id: string | null
          created_at: string | null
          description: string | null
          description_vi: string | null
          difficulty: string | null
          document_url: string | null
          duration_minutes: number | null
          end_at: string | null
          estimated_minutes: number | null
          id: string
          is_published: boolean | null
          language: string | null
          level: string | null
          objectives: string | null
          order_index: number | null
          prerequisites: string | null
          session_id: string | null
          session_number: number | null
          skill: string | null
          slide_url: string | null
          start_at: string | null
          tags: string[] | null
          teacher_id: string | null
          thumbnail_url: string | null
          title: string
          title_vi: string
          topic_group: string | null
          updated_at: string | null
          video_url: string | null
          week_number: number | null
          xp_reward: number | null
        }
        Insert: {
          category?: string | null
          class_id?: string | null
          content?: Json | null
          content_html?: string | null
          course_id?: string | null
          created_at?: string | null
          description?: string | null
          description_vi?: string | null
          difficulty?: string | null
          document_url?: string | null
          duration_minutes?: number | null
          end_at?: string | null
          estimated_minutes?: number | null
          id?: string
          is_published?: boolean | null
          language?: string | null
          level?: string | null
          objectives?: string | null
          order_index?: number | null
          prerequisites?: string | null
          session_id?: string | null
          session_number?: number | null
          skill?: string | null
          slide_url?: string | null
          start_at?: string | null
          tags?: string[] | null
          teacher_id?: string | null
          thumbnail_url?: string | null
          title: string
          title_vi: string
          topic_group?: string | null
          updated_at?: string | null
          video_url?: string | null
          week_number?: number | null
          xp_reward?: number | null
        }
        Update: {
          category?: string | null
          class_id?: string | null
          content?: Json | null
          content_html?: string | null
          course_id?: string | null
          created_at?: string | null
          description?: string | null
          description_vi?: string | null
          difficulty?: string | null
          document_url?: string | null
          duration_minutes?: number | null
          end_at?: string | null
          estimated_minutes?: number | null
          id?: string
          is_published?: boolean | null
          language?: string | null
          level?: string | null
          objectives?: string | null
          order_index?: number | null
          prerequisites?: string | null
          session_id?: string | null
          session_number?: number | null
          skill?: string | null
          slide_url?: string | null
          start_at?: string | null
          tags?: string[] | null
          teacher_id?: string | null
          thumbnail_url?: string | null
          title?: string
          title_vi?: string
          topic_group?: string | null
          updated_at?: string | null
          video_url?: string | null
          week_number?: number | null
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "class_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_popups: {
        Row: {
          badge_text: string | null
          button_text: string | null
          created_at: string | null
          description: string | null
          display_frequency: string | null
          end_at: string | null
          event_id: string | null
          id: string
          image_url: string
          is_active: boolean | null
          mobile_height_px: number | null
          mobile_width_px: number | null
          order_index: number | null
          pc_height_px: number | null
          pc_width_px: number | null
          start_at: string | null
          target_link: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          badge_text?: string | null
          button_text?: string | null
          created_at?: string | null
          description?: string | null
          display_frequency?: string | null
          end_at?: string | null
          event_id?: string | null
          id?: string
          image_url: string
          is_active?: boolean | null
          mobile_height_px?: number | null
          mobile_width_px?: number | null
          order_index?: number | null
          pc_height_px?: number | null
          pc_width_px?: number | null
          start_at?: string | null
          target_link?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          badge_text?: string | null
          button_text?: string | null
          created_at?: string | null
          description?: string | null
          display_frequency?: string | null
          end_at?: string | null
          event_id?: string | null
          id?: string
          image_url?: string
          is_active?: boolean | null
          mobile_height_px?: number | null
          mobile_width_px?: number | null
          order_index?: number | null
          pc_height_px?: number | null
          pc_width_px?: number | null
          start_at?: string | null
          target_link?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "marketing_popups_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      meetings: {
        Row: {
          booking_id: string | null
          calendar_event_id: string | null
          created_at: string
          end_time: string
          id: string
          meet_link: string
          start_time: string
        }
        Insert: {
          booking_id?: string | null
          calendar_event_id?: string | null
          created_at?: string
          end_time: string
          id?: string
          meet_link: string
          start_time: string
        }
        Update: {
          booking_id?: string | null
          calendar_event_id?: string | null
          created_at?: string
          end_time?: string
          id?: string
          meet_link?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "meetings_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      music_tracks: {
        Row: {
          artist: string | null
          associated_item_code: string | null
          audio_url: string
          cover_image: string | null
          created_at: string | null
          duration_seconds: number | null
          id: string
          is_active: boolean
          is_free: boolean
          order_index: number | null
          price_xp: number | null
          title: string
        }
        Insert: {
          artist?: string | null
          associated_item_code?: string | null
          audio_url: string
          cover_image?: string | null
          created_at?: string | null
          duration_seconds?: number | null
          id?: string
          is_active?: boolean
          is_free?: boolean
          order_index?: number | null
          price_xp?: number | null
          title: string
        }
        Update: {
          artist?: string | null
          associated_item_code?: string | null
          audio_url?: string
          cover_image?: string | null
          created_at?: string | null
          duration_seconds?: number | null
          id?: string
          is_active?: boolean
          is_free?: boolean
          order_index?: number | null
          price_xp?: number | null
          title?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean | null
          link: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          link?: string | null
          message: string
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          link?: string | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount: number
          bank_transfer_proof: string | null
          course_id: string
          created_at: string
          id: string
          notes: string | null
          payment_method: string
          payment_status: string
          transaction_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          bank_transfer_proof?: string | null
          course_id: string
          created_at?: string
          id?: string
          notes?: string | null
          payment_method?: string
          payment_status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          bank_transfer_proof?: string | null
          course_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          payment_method?: string
          payment_status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      page_settings: {
        Row: {
          created_at: string
          display_name: string
          display_name_vi: string
          hero_badge_vi: string | null
          hero_cta_primary_label: string | null
          hero_cta_primary_url: string | null
          hero_cta_secondary_label: string | null
          hero_cta_secondary_url: string | null
          hero_image_url: string | null
          hero_overlay: number | null
          hero_subtitle: string | null
          hero_subtitle_vi: string | null
          hero_title: string | null
          hero_title_vi: string | null
          id: string
          is_active: boolean | null
          nav_label: string | null
          nav_label_vi: string | null
          order_index: number | null
          page_key: string
          route_path: string
          show_in_nav: boolean | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name: string
          display_name_vi: string
          hero_badge_vi?: string | null
          hero_cta_primary_label?: string | null
          hero_cta_primary_url?: string | null
          hero_cta_secondary_label?: string | null
          hero_cta_secondary_url?: string | null
          hero_image_url?: string | null
          hero_overlay?: number | null
          hero_subtitle?: string | null
          hero_subtitle_vi?: string | null
          hero_title?: string | null
          hero_title_vi?: string | null
          id?: string
          is_active?: boolean | null
          nav_label?: string | null
          nav_label_vi?: string | null
          order_index?: number | null
          page_key: string
          route_path: string
          show_in_nav?: boolean | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          display_name_vi?: string
          hero_badge_vi?: string | null
          hero_cta_primary_label?: string | null
          hero_cta_primary_url?: string | null
          hero_cta_secondary_label?: string | null
          hero_cta_secondary_url?: string | null
          hero_image_url?: string | null
          hero_overlay?: number | null
          hero_subtitle?: string | null
          hero_subtitle_vi?: string | null
          hero_title?: string | null
          hero_title_vi?: string | null
          id?: string
          is_active?: boolean | null
          nav_label?: string | null
          nav_label_vi?: string | null
          order_index?: number | null
          page_key?: string
          route_path?: string
          show_in_nav?: boolean | null
          updated_at?: string
        }
        Relationships: []
      }
      pdf_presenter_state: {
        Row: {
          file_url: string
          page: number
          updated_at: string
          user_id: string
          zoom: number
        }
        Insert: {
          file_url: string
          page?: number
          updated_at?: string
          user_id: string
          zoom?: number
        }
        Update: {
          file_url?: string
          page?: number
          updated_at?: string
          user_id?: string
          zoom?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          current_language: string | null
          equipped_frame_code: string | null
          full_name: string | null
          id: string
          theme_color: string | null
          theme_font: string | null
          theme_mode: string | null
          theme_scale: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          current_language?: string | null
          equipped_frame_code?: string | null
          full_name?: string | null
          id?: string
          theme_color?: string | null
          theme_font?: string | null
          theme_mode?: string | null
          theme_scale?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          current_language?: string | null
          equipped_frame_code?: string | null
          full_name?: string | null
          id?: string
          theme_color?: string | null
          theme_font?: string | null
          theme_mode?: string | null
          theme_scale?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      store_items: {
        Row: {
          audio_url: string | null
          category: string
          code: string
          content_data: Json | null
          cover_image: string | null
          created_at: string | null
          description_vi: string | null
          id: string
          is_active: boolean
          is_featured: boolean
          order_index: number
          price_jpy: number
          price_vnd: number
          price_xp: number
          req_streak: number
          title_vi: string
          updated_at: string | null
        }
        Insert: {
          audio_url?: string | null
          category?: string
          code: string
          content_data?: Json | null
          cover_image?: string | null
          created_at?: string | null
          description_vi?: string | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          order_index?: number
          price_jpy?: number
          price_vnd?: number
          price_xp?: number
          req_streak?: number
          title_vi: string
          updated_at?: string | null
        }
        Update: {
          audio_url?: string | null
          category?: string
          code?: string
          content_data?: Json | null
          cover_image?: string | null
          created_at?: string | null
          description_vi?: string | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          order_index?: number
          price_jpy?: number
          price_vnd?: number
          price_xp?: number
          req_streak?: number
          title_vi?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      student_submissions: {
        Row: {
          content: string
          exercise_id: string
          feedback: string | null
          graded_at: string | null
          graded_by: string | null
          id: string
          score: number | null
          status: string
          submitted_at: string | null
          user_id: string
        }
        Insert: {
          content: string
          exercise_id: string
          feedback?: string | null
          graded_at?: string | null
          graded_by?: string | null
          id?: string
          score?: number | null
          status?: string
          submitted_at?: string | null
          user_id: string
        }
        Update: {
          content?: string
          exercise_id?: string
          feedback?: string | null
          graded_at?: string | null
          graded_by?: string | null
          id?: string
          score?: number | null
          status?: string
          submitted_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_submissions_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_events: {
        Row: {
          created_at: string | null
          description: string | null
          event_date: string | null
          id: string
          image_url: string | null
          location: string | null
          max_participants: number | null
          teacher_id: string | null
          title: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          event_date?: string | null
          id?: string
          image_url?: string | null
          location?: string | null
          max_participants?: number | null
          teacher_id?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          event_date?: string | null
          id?: string
          image_url?: string | null
          location?: string | null
          max_participants?: number | null
          teacher_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_events_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teacher_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_events_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teacher_public_view"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_pinned_classes: {
        Row: {
          class_id: string
          created_at: string
          user_id: string
        }
        Insert: {
          class_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          class_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_pinned_classes_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_portfolios: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          media_url: string | null
          teacher_id: string | null
          title: string | null
          type: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          media_url?: string | null
          teacher_id?: string | null
          title?: string | null
          type?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          media_url?: string | null
          teacher_id?: string | null
          title?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teacher_portfolios_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teacher_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_portfolios_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teacher_public_view"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_profiles: {
        Row: {
          achievements: Json
          bio: string | null
          bio_vi: string | null
          certifications: Json | null
          cover_image_url: string | null
          created_at: string
          custom_sections: Json
          display_name: string | null
          experience_years: number | null
          extra_data: Json | null
          gallery_urls: Json
          headline: string | null
          hourly_rate: number | null
          id: string
          image_url: string | null
          intro_video_url: string | null
          is_available: boolean | null
          is_featured: boolean | null
          languages: Json | null
          location: string | null
          order_index: number | null
          per_session_rate: number | null
          rating: number | null
          section_visibility: Json
          slug: string | null
          social_links: Json | null
          specializations: Json | null
          subtitle: string | null
          total_hours: number | null
          total_lessons: number | null
          total_reviews: number | null
          total_students: number | null
          updated_at: string
          user_id: string | null
          videos: Json
        }
        Insert: {
          achievements?: Json
          bio?: string | null
          bio_vi?: string | null
          certifications?: Json | null
          cover_image_url?: string | null
          created_at?: string
          custom_sections?: Json
          display_name?: string | null
          experience_years?: number | null
          extra_data?: Json | null
          gallery_urls?: Json
          headline?: string | null
          hourly_rate?: number | null
          id?: string
          image_url?: string | null
          intro_video_url?: string | null
          is_available?: boolean | null
          is_featured?: boolean | null
          languages?: Json | null
          location?: string | null
          order_index?: number | null
          per_session_rate?: number | null
          rating?: number | null
          section_visibility?: Json
          slug?: string | null
          social_links?: Json | null
          specializations?: Json | null
          subtitle?: string | null
          total_hours?: number | null
          total_lessons?: number | null
          total_reviews?: number | null
          total_students?: number | null
          updated_at?: string
          user_id?: string | null
          videos?: Json
        }
        Update: {
          achievements?: Json
          bio?: string | null
          bio_vi?: string | null
          certifications?: Json | null
          cover_image_url?: string | null
          created_at?: string
          custom_sections?: Json
          display_name?: string | null
          experience_years?: number | null
          extra_data?: Json | null
          gallery_urls?: Json
          headline?: string | null
          hourly_rate?: number | null
          id?: string
          image_url?: string | null
          intro_video_url?: string | null
          is_available?: boolean | null
          is_featured?: boolean | null
          languages?: Json | null
          location?: string | null
          order_index?: number | null
          per_session_rate?: number | null
          rating?: number | null
          section_visibility?: Json
          slug?: string | null
          social_links?: Json | null
          specializations?: Json | null
          subtitle?: string | null
          total_hours?: number | null
          total_lessons?: number | null
          total_reviews?: number | null
          total_students?: number | null
          updated_at?: string
          user_id?: string | null
          videos?: Json
        }
        Relationships: []
      }
      teacher_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string
          rating: number | null
          student_id: string | null
          teacher_id: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string
          rating?: number | null
          student_id?: string | null
          teacher_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string
          rating?: number | null
          student_id?: string | null
          teacher_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "teacher_reviews_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teacher_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teacher_reviews_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "teacher_public_view"
            referencedColumns: ["id"]
          },
        ]
      }
      teacher_timesheets: {
        Row: {
          approved_at: string | null
          bonus: number | null
          created_at: string
          deduction: number | null
          id: string
          month_year: string
          notes: string | null
          rate_per_session: number | null
          status: string
          submitted_at: string | null
          teacher_id: string
          total_earnings: number | null
          total_hours: number | null
          total_sessions: number | null
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          bonus?: number | null
          created_at?: string
          deduction?: number | null
          id?: string
          month_year: string
          notes?: string | null
          rate_per_session?: number | null
          status?: string
          submitted_at?: string | null
          teacher_id: string
          total_earnings?: number | null
          total_hours?: number | null
          total_sessions?: number | null
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          bonus?: number | null
          created_at?: string
          deduction?: number | null
          id?: string
          month_year?: string
          notes?: string | null
          rate_per_session?: number | null
          status?: string
          submitted_at?: string | null
          teacher_id?: string
          total_earnings?: number | null
          total_hours?: number | null
          total_sessions?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teacher_timesheets_teacher_id_fkey"
            columns: ["teacher_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_badges: {
        Row: {
          badge_id: string
          id: string
          unlocked_at: string | null
          unlocked_by: string | null
          user_id: string
        }
        Insert: {
          badge_id: string
          id?: string
          unlocked_at?: string | null
          unlocked_by?: string | null
          user_id: string
        }
        Update: {
          badge_id?: string
          id?: string
          unlocked_at?: string | null
          unlocked_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_courses: {
        Row: {
          course_id: string
          enrolled_at: string
          expires_at: string | null
          id: string
          order_id: string | null
          user_id: string
        }
        Insert: {
          course_id: string
          enrolled_at?: string
          expires_at?: string | null
          id?: string
          order_id?: string | null
          user_id: string
        }
        Update: {
          course_id?: string
          enrolled_at?: string
          expires_at?: string | null
          id?: string
          order_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_courses_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      user_inventory: {
        Row: {
          amount_paid: number | null
          id: string
          item_code: string
          item_id: string | null
          purchased_at: string | null
          purchased_with: string | null
          user_id: string
        }
        Insert: {
          amount_paid?: number | null
          id?: string
          item_code: string
          item_id?: string | null
          purchased_at?: string | null
          purchased_with?: string | null
          user_id: string
        }
        Update: {
          amount_paid?: number | null
          id?: string
          item_code?: string
          item_id?: string | null
          purchased_at?: string | null
          purchased_with?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_inventory_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "store_items"
            referencedColumns: ["id"]
          },
        ]
      }
      user_progress: {
        Row: {
          created_at: string | null
          daily_goal: number | null
          daily_progress: number | null
          id: string
          last_activity_date: string | null
          lessons_completed: number | null
          streak: number | null
          total_xp: number | null
          updated_at: string | null
          user_id: string
          vocabulary_mastered: number | null
        }
        Insert: {
          created_at?: string | null
          daily_goal?: number | null
          daily_progress?: number | null
          id?: string
          last_activity_date?: string | null
          lessons_completed?: number | null
          streak?: number | null
          total_xp?: number | null
          updated_at?: string | null
          user_id: string
          vocabulary_mastered?: number | null
        }
        Update: {
          created_at?: string | null
          daily_goal?: number | null
          daily_progress?: number | null
          id?: string
          last_activity_date?: string | null
          lessons_completed?: number | null
          streak?: number | null
          total_xp?: number | null
          updated_at?: string | null
          user_id?: string
          vocabulary_mastered?: number | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vocabulary: {
        Row: {
          audio_url: string | null
          category: string | null
          class_id: string | null
          created_at: string | null
          example: string | null
          example_vi: string | null
          id: string
          language: string
          level: string
          meaning_vi: string
          pronunciation: string | null
          word: string
        }
        Insert: {
          audio_url?: string | null
          category?: string | null
          class_id?: string | null
          created_at?: string | null
          example?: string | null
          example_vi?: string | null
          id?: string
          language: string
          level: string
          meaning_vi: string
          pronunciation?: string | null
          word: string
        }
        Update: {
          audio_url?: string | null
          category?: string | null
          class_id?: string | null
          created_at?: string | null
          example?: string | null
          example_vi?: string | null
          id?: string
          language?: string
          level?: string
          meaning_vi?: string
          pronunciation?: string | null
          word?: string
        }
        Relationships: []
      }
      website_content: {
        Row: {
          content: Json | null
          created_at: string
          description: string | null
          description_vi: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          order_index: number | null
          section_key: string
          subtitle: string | null
          subtitle_vi: string | null
          title: string | null
          title_vi: string | null
          updated_at: string
          video_url: string | null
        }
        Insert: {
          content?: Json | null
          created_at?: string
          description?: string | null
          description_vi?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          order_index?: number | null
          section_key: string
          subtitle?: string | null
          subtitle_vi?: string | null
          title?: string | null
          title_vi?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          content?: Json | null
          created_at?: string
          description?: string | null
          description_vi?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          order_index?: number | null
          section_key?: string
          subtitle?: string | null
          subtitle_vi?: string | null
          title?: string | null
          title_vi?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      teacher_public_view: {
        Row: {
          bio: string | null
          cover_image_url: string | null
          experience_years: number | null
          full_name: string | null
          headline: string | null
          id: string | null
          image_url: string | null
          rating: number | null
          slug: string | null
          total_reviews: number | null
          total_students: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      adjust_user_xp_and_streak: {
        Args: {
          p_streak_delta?: number
          p_streak_set?: number
          p_user_id: string
          p_xp_delta?: number
        }
        Returns: Json
      }
      admin_find_user_by_email: {
        Args: { p_email: string }
        Returns: {
          full_name: string
          user_id: string
        }[]
      }
      award_user_xp_and_streak: {
        Args: { p_user_id: string; p_xp_amount?: number }
        Returns: Json
      }
      can_teacher_view_profile: {
        Args: { _target: string; _viewer: string }
        Returns: boolean
      }
      claim_edu_game_account: {
        Args: { p_game_username?: string }
        Returns: {
          created_at: string
          device_id: string | null
          game_progress_reset_at: string | null
          game_username: string
          id: string
          link_code: string
          linked_at: string | null
          plan: string
          status: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "edu_game_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_class_makeup: {
        Args: { p_class_id: string; p_replaced_id?: string; p_session: Json }
        Returns: string
      }
      equip_owned_avatar_frame: { Args: { p_code: string }; Returns: undefined }
      generate_slug: { Args: { input_text: string }; Returns: string }
      get_class_member_emails: {
        Args: { _user_ids: string[] }
        Returns: {
          email: string
          full_name: string
          user_id: string
        }[]
      }
      get_event_registration_counts: {
        Args: never
        Returns: {
          event_id: string
          reg_count: number
        }[]
      }
      get_exercise_answers: {
        Args: { _exercise_id: string }
        Returns: {
          correct_answers: Json
          explanation: Json
        }[]
      }
      get_leaderboard: {
        Args: { _limit?: number }
        Returns: {
          display_name: string
          initial: string
          lessons_completed: number
          rank: number
          streak: number
          total_xp: number
        }[]
      }
      get_lesson_exercises: {
        Args: { _lesson_id: string }
        Returns: {
          audio_url: string
          content: Json
          created_at: string
          exercise_type: string
          id: string
          instructions: string
          instructions_vi: string
          lesson_id: string
          order_index: number
          requires_grading: boolean
          title: string
          title_vi: string
          updated_at: string
        }[]
      }
      grade_exercise: {
        Args: { _answers: Json; _exercise_id: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_class_student: {
        Args: { _class_id: string; _user_id: string }
        Returns: boolean
      }
      is_class_teacher: {
        Args: { _class_id: string; _user_id: string }
        Returns: boolean
      }
      is_senior_teacher: { Args: { user_uuid: string }; Returns: boolean }
      is_teacher: { Args: { user_uuid: string }; Returns: boolean }
      join_class_by_code: { Args: { p_code: string }; Returns: string }
      purchase_store_item_xp: {
        Args: { p_equip?: boolean; p_item_id: string }
        Returns: Json
      }
      redeem_edu_link_code: {
        Args: { p_code: string; p_device_id: string }
        Returns: {
          created_at: string
          device_id: string | null
          game_progress_reset_at: string | null
          game_username: string
          id: string
          link_code: string
          linked_at: string | null
          plan: string
          status: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "edu_game_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reset_my_edu_game_progress: { Args: never; Returns: string }
      send_class_announcement: {
        Args: { p_class_id: string; p_message: string; p_title: string }
        Returns: number
      }
      shift_class_sessions: {
        Args: { p_class_id: string; p_updates: Json }
        Returns: undefined
      }
      teacher_has_student: {
        Args: { _student_id: string; _teacher_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "user"
        | "teacher"
        | "senior_teacher"
        | "super_admin"
      exam_type: "quiz" | "midterm" | "final" | "placement"
      leave_status: "pending" | "approved" | "rejected"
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
      app_role: [
        "admin",
        "moderator",
        "user",
        "teacher",
        "senior_teacher",
        "super_admin",
      ],
      exam_type: ["quiz", "midterm", "final", "placement"],
      leave_status: ["pending", "approved", "rejected"],
    },
  },
} as const
