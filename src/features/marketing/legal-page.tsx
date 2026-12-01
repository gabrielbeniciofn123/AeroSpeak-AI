"use client";
import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { LanguageToggle } from "@/components/shared/preferences";

export function LegalPage({ type }: { type: "privacy" | "terms" }) {
  const { t } = useApp();
  return (
    <main className="legal-page" id="main-content">
      <div className="flex items-center justify-between">
        <Logo />
        <LanguageToggle />
      </div>
      <h1>
        {type === "privacy"
          ? t("Privacidade na demonstração", "Privacy in this demonstration")
          : t("Termos da demonstração", "Demonstration terms")}
      </h1>
      <p>
        {t("Versão de interface · 1 de dezembro de 2026", "Interface version · December 1, 2026")}
      </p>
      <h2>{t("Sobre esta versão", "About this version")}</h2>
      <p>
        {t(
          "AeroSpeak AI é um protótipo de interface de treinamento de inglês aeronáutico. Não há IA, autenticação de servidor, cobrança ou certificação conectada. Todos os resultados, nomes da examinadora, transcrições e preços são demonstrativos.",
          "AeroSpeak AI is an aviation English training interface prototype. No AI, server authentication, billing or certification is connected. All results, examiner names, transcripts and prices are demonstrative.",
        )}
      </p>
      {type === "privacy" ? (
        <>
          <h2>{t("Dados armazenados no navegador", "Data stored in the browser")}</h2>
          <p>
            {t(
              "O perfil que você preencher, as preferências de idioma e tema, as atividades, os favoritos e o histórico demonstrativo são armazenados no localStorage deste navegador. Use dados fictícios. Nenhuma senha é armazenada. Você pode apagar os dados em Configurações ou pelas opções do navegador.",
              "The profile you enter, language and theme preferences, activities, saved questions and demonstration history are stored in this browser's localStorage. Use fictional information. No password is stored. You can delete data in Settings or through your browser options.",
            )}
          </p>
          <h2>{t("Microfone e câmera", "Microphone and camera")}</h2>
          <p>
            {t(
              "O acesso ao microfone e à câmera só é solicitado quando você aciona os respectivos controles. O teste usa os recursos locais do navegador. O áudio e o vídeo não são gravados, armazenados ou enviados. A prática de listening usa a síntese de voz disponível no seu navegador ou sistema.",
              "Microphone and camera access is requested only when you activate their controls. The test uses local browser capabilities. Audio and video are not recorded, stored or uploaded. Listening practice uses speech synthesis available in your browser or operating system.",
            )}
          </p>
          <h2>{t("Serviços e integrações", "Services and integrations")}</h2>
          <p>
            {t(
              "Esta aplicação não inclui ferramentas de análise, cookies publicitários ou SDKs de serviços externos. Imagens e fontes são servidas junto com a aplicação. O ambiente de hospedagem pode processar informações técnicas necessárias à entrega das páginas, segundo suas próprias políticas.",
              "This application includes no analytics tools, advertising cookies or external-service SDKs. Images and fonts are served with the application. The hosting environment may process technical information necessary to deliver pages under its own policies.",
            )}
          </p>
        </>
      ) : (
        <>
          <h2>{t("Finalidade de treinamento", "Training purpose")}</h2>
          <p>
            {t(
              "As informações servem para explorar a interface. As avaliações são estimativas ilustrativas e não constituem certificação oficial da ANAC ou ICAO. Os exemplos de comunicação não substituem manuais, instrução, regulamentação ou procedimentos operacionais aplicáveis.",
              "The information is intended for exploring the interface. Assessments are illustrative estimates and do not constitute official ANAC or ICAO certification. Communication examples do not replace applicable manuals, instruction, regulations or operating procedures.",
            )}
          </p>
          <h2>{t("Planos e acesso", "Plans and access")}</h2>
          <p>
            {t(
              "Os planos são uma apresentação comercial ilustrativa. Escolher um plano não gera contrato, cobrança ou renovação. O cadastro é simulado, aceita dados fictícios e não protege informações como um serviço de autenticação real.",
              "Plans are an illustrative commercial presentation. Selecting a plan creates no contract, charge or renewal. Registration is simulated, accepts fictional data and does not protect information as a real authentication service would.",
            )}
          </p>
          <h2>{t("Limitações", "Limitations")}</h2>
          <p>
            {t(
              "Os dados ficam disponíveis apenas neste navegador e podem ser perdidos ao limpar o armazenamento local. A personagem Sarah Mitchell é fictícia; a fotografia é ilustrativa e não representa uma examinadora real associada à plataforma.",
              "Data is available only in this browser and may be lost when local storage is cleared. Sarah Mitchell is a fictional character; the photo is illustrative and does not represent a real examiner associated with the platform.",
            )}
          </p>
        </>
      )}
      <Button asChild className="mt-6">
        <Link href="/">{t("Voltar ao início", "Back to home")}</Link>
      </Button>
    </main>
  );
}
