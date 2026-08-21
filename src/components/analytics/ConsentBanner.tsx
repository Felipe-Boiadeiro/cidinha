"use client";

import Script from "next/script";
import { Button } from "@/components/ui/Button";
import {
  GA_MEASUREMENT_ID,
  META_PIXEL_ID,
  TEM_RASTREAMENTO,
} from "@/lib/analytics";
import {
  useConsentimento,
  registrarConsentimento,
} from "@/lib/consentimento-store";

/**
 * Consentimento de rastreamento e injeção dos scripts.
 *
 * A ORDEM importa e é o ponto inteiro deste componente: o script só entra
 * DEPOIS do aceite. Carregar primeiro e "respeitar" a escolha depois já teria
 * enviado a primeira visualização — que é exatamente o dado que a pessoa
 * recusou.
 *
 * Sem rastreamento configurado, este componente não renderiza nada. Pedir
 * consentimento para rastreamento inexistente é ruído, e treina a visitante a
 * clicar em "aceitar" sem ler.
 *
 * RECUSAR É TÃO FÁCIL QUANTO ACEITAR: dois botões do mesmo tamanho, lado a
 * lado, sem que o "aceitar" tenha destaque de cor ou posição. Banner que
 * esconde a recusa atrás de "gerenciar preferências" não coleta consentimento
 * livre — e a LGPD exige que ele seja livre.
 */
export function ConsentBanner() {
  const escolha = useConsentimento();

  if (!TEM_RASTREAMENTO) return null;

  return (
    <>
      {escolha === "aceito" && (
        <>
          {GA_MEASUREMENT_ID && (
            <>
              <Script
                src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
                strategy="afterInteractive"
              />
              <Script id="ga-init" strategy="afterInteractive">
                {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}',{anonymize_ip:true});`}
              </Script>
            </>
          )}
          {META_PIXEL_ID && (
            <Script id="meta-pixel" strategy="afterInteractive">
              {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
            </Script>
          )}
        </>
      )}

      {escolha === "pendente" && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="consentimento-titulo"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface-raised shadow-card"
        >
          <div className="container-brand flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="max-w-2xl">
              <p
                id="consentimento-titulo"
                className="text-sm font-semibold text-ink"
              >
                Podemos usar cookies de análise?
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Servem para entender quais produtos as pessoas procuram e
                melhorar a loja. Recusar não muda nada no seu acesso — o
                carrinho e os favoritos seguem funcionando.
              </p>
            </div>

            <div className="flex shrink-0 gap-3">
              <Button
                variant="secondary"
                size="md"
                onClick={() => registrarConsentimento("recusado")}
              >
                Recusar
              </Button>
              <Button size="md" onClick={() => registrarConsentimento("aceito")}>
                Aceitar
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
