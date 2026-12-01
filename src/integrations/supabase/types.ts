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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      candidatos: {
        Row: {
          analise: Json | null
          arquivo_nome: string
          arquivo_path: string | null
          cliente_id: string
          criado_em: string
          email: string
          id: string
          nome: string
          notas: NonNullable<Json>
          parecer: string
          status: string
          telefone: string
          vaga_id: string | null
        }
        ComputedFields: never
        Insert: {
          analise?: Json | null
          arquivo_nome?: string
          arquivo_path?: string | null
          cliente_id: string
          criado_em?: string
          email?: string
          id?: string
          nome?: string
          notas?: NonNullable<Json>
          parecer?: string
          status?: string
          telefone?: string
          vaga_id?: string | null
        }
        Update: {
          analise?: Json | null
          arquivo_nome?: string
          arquivo_path?: string | null
          cliente_id?: string
          criado_em?: string
          email?: string
          id?: string
          nome?: string
          notas?: NonNullable<Json>
          parecer?: string
          status?: string
          telefone?: string
          vaga_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "candidatos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "candidatos_vaga_id_fkey"
            columns: ["vaga_id"]
            isOneToOne: false
            referencedRelation: "vagas"
            referencedColumns: ["id"]
          },
        ]
      }
      cargos: {
        Row: {
          cargo: string | null
          cliente_id: string
          familia: string | null
          id: string
          nivel: number | null
          ordem: number | null
          requisitos: string | null
          salario_base: number | null
          tempo_minimo_meses: number | null
          trilha: string | null
        }
        ComputedFields: never
        Insert: {
          cargo?: string | null
          cliente_id: string
          familia?: string | null
          id?: string
          nivel?: number | null
          ordem?: number | null
          requisitos?: string | null
          salario_base?: number | null
          tempo_minimo_meses?: number | null
          trilha?: string | null
        }
        Update: {
          cargo?: string | null
          cliente_id?: string
          familia?: string | null
          id?: string
          nivel?: number | null
          ordem?: number | null
          requisitos?: string | null
          salario_base?: number | null
          tempo_minimo_meses?: number | null
          trilha?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cargos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          aprovado_por: string | null
          canal_denuncias: string | null
          cidade_uf: string | null
          cnpj: string | null
          criado_em: string | null
          dia_fim: string | null
          dia_inicio: string | null
          escala_config: NonNullable<Json>
          hora_entrada: string | null
          hora_saida: string | null
          id: string
          incluir_notas_consultor: boolean
          intervalo: string | null
          jornada_semanal: number | null
          mensagem_lideranca: string | null
          nome: string
          prazo_apuracao_dias: number | null
          responsavel_apuracao: string | null
          sistema_ponto: string | null
          user_id: string
          valor_max_brindes: number | null
          vigencia: string | null
        }
        ComputedFields: never
        Insert: {
          aprovado_por?: string | null
          canal_denuncias?: string | null
          cidade_uf?: string | null
          cnpj?: string | null
          criado_em?: string | null
          dia_fim?: string | null
          dia_inicio?: string | null
          escala_config?: NonNullable<Json>
          hora_entrada?: string | null
          hora_saida?: string | null
          id?: string
          incluir_notas_consultor?: boolean
          intervalo?: string | null
          jornada_semanal?: number | null
          mensagem_lideranca?: string | null
          nome: string
          prazo_apuracao_dias?: number | null
          responsavel_apuracao?: string | null
          sistema_ponto?: string | null
          user_id?: string
          valor_max_brindes?: number | null
          vigencia?: string | null
        }
        Update: {
          aprovado_por?: string | null
          canal_denuncias?: string | null
          cidade_uf?: string | null
          cnpj?: string | null
          criado_em?: string | null
          dia_fim?: string | null
          dia_inicio?: string | null
          escala_config?: NonNullable<Json>
          hora_entrada?: string | null
          hora_saida?: string | null
          id?: string
          incluir_notas_consultor?: boolean
          intervalo?: string | null
          jornada_semanal?: number | null
          mensagem_lideranca?: string | null
          nome?: string
          prazo_apuracao_dias?: number | null
          responsavel_apuracao?: string | null
          sistema_ponto?: string | null
          user_id?: string
          valor_max_brindes?: number | null
          vigencia?: string | null
        }
        Relationships: []
      }
      colaboradores: {
        Row: {
          admissao: string | null
          cargo: string | null
          cliente_id: string
          departamento: string | null
          dom_entrada: string | null
          dom_modo: string
          dom_saida: string | null
          entrada: string | null
          horas_semanais: number | null
          id: string
          jornada_atual: string | null
          matricula: string | null
          nome: string | null
          nova_jornada: string
          posto: string | null
          sab_entrada: string | null
          sab_modo: string
          sab_saida: string | null
          saida: string | null
          salario: number | null
          setor: string | null
          sexo: string | null
        }
        ComputedFields: never
        Insert: {
          admissao?: string | null
          cargo?: string | null
          cliente_id: string
          departamento?: string | null
          dom_entrada?: string | null
          dom_modo?: string
          dom_saida?: string | null
          entrada?: string | null
          horas_semanais?: number | null
          id?: string
          jornada_atual?: string | null
          matricula?: string | null
          nome?: string | null
          nova_jornada?: string
          posto?: string | null
          sab_entrada?: string | null
          sab_modo?: string
          sab_saida?: string | null
          saida?: string | null
          salario?: number | null
          setor?: string | null
          sexo?: string | null
        }
        Update: {
          admissao?: string | null
          cargo?: string | null
          cliente_id?: string
          departamento?: string | null
          dom_entrada?: string | null
          dom_modo?: string
          dom_saida?: string | null
          entrada?: string | null
          horas_semanais?: number | null
          id?: string
          jornada_atual?: string | null
          matricula?: string | null
          nome?: string | null
          nova_jornada?: string
          posto?: string | null
          sab_entrada?: string | null
          sab_modo?: string
          sab_saida?: string | null
          saida?: string | null
          salario?: number | null
          setor?: string | null
          sexo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "colaboradores_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      config_cargos: {
        Row: {
          cliente_id: string
          pct_entre_steps: number | null
          steps: number | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          pct_entre_steps?: number | null
          steps?: number | null
        }
        Update: {
          cliente_id?: string
          pct_entre_steps?: number | null
          steps?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "config_cargos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: true
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      escalas: {
        Row: {
          atualizado_em: string
          cliente_id: string
          criado_em: string
          dados: NonNullable<Json>
          id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          cliente_id: string
          criado_em?: string
          dados?: NonNullable<Json>
          id: string
        }
        Update: {
          atualizado_em?: string
          cliente_id?: string
          criado_em?: string
          dados?: NonNullable<Json>
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "escalas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      ferias: {
        Row: {
          cliente_id: string
          colaborador_id: string
          fim: string
          id: string
          inicio: string
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          colaborador_id: string
          fim: string
          id?: string
          inicio: string
        }
        Update: {
          cliente_id?: string
          colaborador_id?: string
          fim?: string
          id?: string
          inicio?: string
        }
        Relationships: [
          {
            foreignKeyName: "ferias_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ferias_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
        ]
      }
      indicadores_mensais: {
        Row: {
          cliente_id: string
          criado_em: string
          dados: NonNullable<Json>
          id: string
          mes: string
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          criado_em?: string
          dados?: NonNullable<Json>
          id?: string
          mes: string
        }
        Update: {
          cliente_id?: string
          criado_em?: string
          dados?: NonNullable<Json>
          id?: string
          mes?: string
        }
        Relationships: [
          {
            foreignKeyName: "indicadores_mensais_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      indicadores_metas: {
        Row: {
          atualizado_em: string
          cliente_id: string
          metas: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          cliente_id: string
          metas?: NonNullable<Json>
        }
        Update: {
          atualizado_em?: string
          cliente_id?: string
          metas?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "indicadores_metas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: true
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      postos: {
        Row: {
          cliente_id: string
          escala: string | null
          id: string
          operacao: string | null
          pessoas_por_dia: number | null
          posto: string | null
          turno_id: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          escala?: string | null
          id?: string
          operacao?: string | null
          pessoas_por_dia?: number | null
          posto?: string | null
          turno_id?: string | null
        }
        Update: {
          cliente_id?: string
          escala?: string | null
          id?: string
          operacao?: string | null
          pessoas_por_dia?: number | null
          posto?: string | null
          turno_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "postos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "postos_turno_id_cliente_id_fkey"
            columns: ["turno_id", "cliente_id"]
            isOneToOne: false
            referencedRelation: "turnos"
            referencedColumns: ["id", "cliente_id"]
          },
        ]
      }
      sancoes: {
        Row: {
          cliente_id: string
          id: string
          medida: string | null
          ordem: number | null
          recorrencia: string | null
          situacao: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          id?: string
          medida?: string | null
          ordem?: number | null
          recorrencia?: string | null
          situacao?: string | null
        }
        Update: {
          cliente_id?: string
          id?: string
          medida?: string | null
          ordem?: number | null
          recorrencia?: string | null
          situacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sancoes_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      turnos: {
        Row: {
          cliente_id: string
          fim: string | null
          id: string
          inicio: string | null
          intervalo_min: number | null
          nome: string | null
          sigla: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          fim?: string | null
          id?: string
          inicio?: string | null
          intervalo_min?: number | null
          nome?: string | null
          sigla?: string | null
        }
        Update: {
          cliente_id?: string
          fim?: string | null
          id?: string
          inicio?: string | null
          intervalo_min?: number | null
          nome?: string | null
          sigla?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "turnos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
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
      vagas: {
        Row: {
          cliente_id: string
          criado_em: string
          criterios: NonNullable<Json>
          descricao: string
          id: string
          requisitos: string
          status: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          criado_em?: string
          criterios?: NonNullable<Json>
          descricao?: string
          id?: string
          requisitos?: string
          status?: string
          titulo?: string
        }
        Update: {
          cliente_id?: string
          criado_em?: string
          criterios?: NonNullable<Json>
          descricao?: string
          id?: string
          requisitos?: string
          status?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "vagas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      duplicate_cliente: { Args: { p_cliente: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      import_cliente: {
        Args: { p_bundle: Json; p_cliente: string; p_modo?: string }
        Returns: undefined
      }
      is_office_member: { Args: Record<PropertyKey, never>; Returns: boolean }
      unaccent_name: { Args: { v: string }; Returns: string }
    }
    Enums: {
      app_role: "admin" | "office"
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
      app_role: ["admin", "office"],
    },
  },
} as const
