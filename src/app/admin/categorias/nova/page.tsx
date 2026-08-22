import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon } from "@/components/ui/Icon";
import { CategoriaForm } from "@/components/admin/CategoriaForm";
import { carregarContexto } from "@/components/admin/carregar-produto";

export const metadata = { title: "Nova categoria" };

export default async function AdminCategoriaNova() {
  const contexto = await carregarContexto();

  return (
    <AdminShell
      title="Nova categoria"
      description="A categoria passa a aparecer no menu da loja assim que tiver ao menos um produto."
    >
      <Link
        href="/admin/categorias"
        className="mb-6 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
      >
        <Icon name="arrow-right" size={14} className="rotate-180" />
        Voltar para categorias
      </Link>

      <CategoriaForm
        valores={{ nome: "", slug: "", iconKey: "" }}
        podeEscrever={contexto.podeEscrever}
        motivoDeBloqueio={contexto.motivoDeBloqueio}
      />
    </AdminShell>
  );
}
