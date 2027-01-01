"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { inteiroEntre, MAX_MIN_DIA } from "@/lib/formato";
import type { UserSettings } from "@/lib/types";
import { Folha } from "./Folha";
import { Passo } from "./Passo";

function camposDoPomodoro(s: UserSettings) {
  return {
    pomodoro_foco_min: s.pomodoro_foco_min,
    pausa_curta_min: s.pausa_curta_min,
    pausa_longa_min: s.pausa_longa_min,
    ciclos_ate_pausa_longa: s.ciclos_ate_pausa_longa,
  };
}

// Folha "Tempos do pomodoro" (abre pela engrenagem do card Pomodoro). Só
// lê e grava os campos do pomodoro: os da constância moram na mesma linha de
// user_settings, mas são da outra folha. (Gravar a linha inteira fazia uma
// folha desfazer, com valores velhos, o que a outra tinha acabado de salvar.)
export function FolhaPomodoro({
  aberto,
  onFechar,
  settings,
  userId,
}: {
  aberto: boolean;
  onFechar: () => void;
  settings: UserSettings;
  userId: string;
}) {
  const router = useRouter();
  const id = useId();
  const [form, setForm] = useState(() => camposDoPomodoro(settings));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // a folha fica sempre montada: ao ABRIR, recomeça do que está salvo (sem
  // isto, sobravam os valores de quando a página carregou)
  const [estavaAberto, setEstavaAberto] = useState(aberto);
  if (aberto !== estavaAberto) {
    setEstavaAberto(aberto);
    if (aberto) {
      setForm(camposDoPomodoro(settings));
      setErro(null);
    }
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);

    const supabase = createClient();
    // só as colunas desta folha: o upsert não toca nas que não vão aqui
    const { error } = await supabase
      .from("user_settings")
      .upsert({ ...form, user_id: userId });

    setSalvando(false);
    if (error) {
      // texto amigável: o error.message do Supabase vem em inglês
      setErro("Não deu para salvar. Confira a conexão e tente de novo.");
      return;
    }
    router.refresh();
    onFechar();
  }

  // os quatro campos: [chave em user_settings, rótulo, unidade, máximo].
  // Os máximos são os mesmos CHECKs do banco (migration 0014)
  const campos = [
    ["pomodoro_foco_min", "Foco padrão", "min", MAX_MIN_DIA],
    ["pausa_curta_min", "Pausa curta", "min", MAX_MIN_DIA],
    ["pausa_longa_min", "Pausa longa", "min", MAX_MIN_DIA],
    ["ciclos_ate_pausa_longa", "Ciclos até a longa", "", 50],
  ] as const;

  return (
    <Folha
      aberto={aberto}
      onFechar={onFechar}
      titulo="Tempos do pomodoro"
      rotuloEnviar="Salvar"
      enviando={salvando}
      onEnviar={salvar}
      erro={erro}
    >
      <p className="form-nota">
        Os tempos de foco e pausa também mudam na hora, pelos botões do timer.
        Aqui fica o padrão e a regra da pausa longa.
      </p>
      <div className="form-grupo">
        {campos.map(([chave, rotulo, unidade, max]) => (
          <div className="form-linha" key={chave}>
            <label htmlFor={`${id}-${chave}`}>{rotulo}</label>
            <Passo
              id={`${id}-${chave}`}
              valor={form[chave]}
              onMudar={(t) => setForm({ ...form, [chave]: inteiroEntre(t, 1, max) })}
              min={1}
              max={max}
              unidade={unidade}
            />
          </div>
        ))}
      </div>
    </Folha>
  );
}
