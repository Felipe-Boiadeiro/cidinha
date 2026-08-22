import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon } from "@/components/ui/Icon";
import { ProdutoForm } from "@/components/admin/ProdutoForm";
import { carregarContexto, valoresEmBranco } from "@/components/admin/carregar-produto";

export const metadata = { title: "Novo produto" };

export default async function AdminProdutoNovo() {
  const contexto = await carregarContexto();

  return (
    <AdminShell
      title="Novo produto"
      description="O produto nasce como rascunho: so aparece na loja quando voce mudar a situacao para publicado."
    >
      <Link
        href="/admin/produtos"
        className="mb-6 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
      >
        <Icon name="arrow-right" size={14} className="rotate-180" />
        Voltar para produtos
      </Link>

      <ProdutoForm
        valores={valoresEmBranco()}
        categorias={contexto.categorias}
        marcas={contexto.marcas}
        podeEscrever={contexto.podeEscrever}
        motivoDeBloqueio={contexto.motivoDeBloqueio}
      />
    </AdminShell>
  );
}
